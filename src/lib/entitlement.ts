import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { isNativeRequest } from "@/lib/native-request";
import { getBillingSettings, isBillingOn } from "@/lib/settings";

// Single source of truth for "is this account allowed to use the paid app?".
// Everything funnels through here so the gating POLICY is a one-place change.
//
// Policy (decided with the product owner):
//   • Billing off            → everyone is entitled (the app is free).
//   • iPhone and iPad app    → always free, whatever the account's plan is. It
//                              shows no prices, and Apple allows no other
//                              payment than its own there.
//   • Early families         → accounts made before charging started stay free
//                              (app_settings.free_before).
//   • Free codes             → free with no end date, until the operator expires
//                              the code. That ends it for everyone who used it.
//   • Free trial             → a STRIPE trial with a card on file, started in
//                              Checkout. There is no card-free trial.
//   • Otherwise              → entitled while the Stripe plan is active or trialing.
//   • What's gated           → kids' practice, lessons and books (server-side),
//                              plus a paywall over /home, and over /parent once a
//                              plan has lapsed. A new account without a plan yet
//                              ("needs_subscription") gets the start-your-trial
//                              step on /parent instead.

export type EntitlementReason =
  | "billing_off"
  | "app" // inside the iPhone and iPad app, which is free
  | "grandfathered"
  | "coupon" // an active "free" coupon comps this account (up to its kid cap)
  | "subscribed"
  | "trialing"
  | "needs_subscription" // billing on, never subscribed yet — must start a trial
  | "locked"; // had a subscription/trial that has since lapsed

export type Entitlement = {
  entitled: boolean;
  billingEnabled: boolean;
  reason: EntitlementReason;
  status: string; // raw subscription status or a sentinel
  seats: number; // kids covered by the subscription
  kids: number; // kids currently on the account
  trialEndsAt: string | null; // ISO end of the active trial/period, if any
  codeKids: number | null; // with a free code: how many kids it covers (null = any)
  codeEnded: boolean; // a free code used to cover this account and no longer does
};

async function kidCount(parentId: string): Promise<number> {
  const admin = createAdminClient();
  const { count } = await admin
    .from("parent_child")
    .select("*", { count: "exact", head: true })
    .eq("parent_id", parentId);
  return count ?? 0;
}

/** Stripe renews on the minute but its news can lag; don't lock a paying family out meanwhile. */
const RENEWAL_GRACE_MS = 3 * 86_400_000;

/**
 * What this parent's free codes do now: how many kids the best working one
 * covers (Infinity = any number, null = no working code), and whether they ever
 * used one.
 */
async function freeCodeFor(parentId: string): Promise<{ cap: number | null; used: boolean }> {
  const { data } = await createAdminClient()
    .from("coupon_redemptions")
    .select("coupons!inner(kind, max_kids, active, expires_at)")
    .eq("parent_id", parentId)
    .eq("coupons.kind", "free");

  let cap: number | null = null;
  for (const row of data ?? []) {
    // The embedded to-one relation may type as object or array; handle both.
    const code = (Array.isArray(row.coupons) ? row.coupons[0] : row.coupons) as
      | { max_kids: number | null; active: boolean; expires_at: string | null }
      | null;
    if (!code?.active || (code.expires_at && new Date(code.expires_at).getTime() < Date.now())) continue;
    cap = Math.max(cap ?? 0, code.max_kids ?? Number.POSITIVE_INFINITY);
  }
  return { cap, used: !!data?.length };
}

/** Entitlement for a PARENT account. */
export async function getParentEntitlement(parentId: string): Promise<Entitlement> {
  const kids = await kidCount(parentId);
  const free = { entitled: true, billingEnabled: true, seats: kids, kids, trialEndsAt: null, codeKids: null, codeEnded: false };

  const { billingOn, freeBefore } = await getBillingSettings();
  if (!billingOn) return { ...free, billingEnabled: false, reason: "billing_off", status: "free" };
  if (await isNativeRequest()) return { ...free, reason: "app", status: "free" };

  const admin = createAdminClient();
  if (freeBefore) {
    const { data: prof } = await admin.from("profiles").select("created_at").eq("id", parentId).single();
    if (prof?.created_at && new Date(prof.created_at).getTime() < new Date(freeBefore).getTime())
      return { ...free, reason: "grandfathered", status: "grandfathered" };
  }

  // A working free code beats a lapsed plan, while the kids are within its limit.
  const code = await freeCodeFor(parentId);
  if (code.cap != null && kids <= code.cap)
    return { ...free, reason: "coupon", status: "coupon", codeKids: Number.isFinite(code.cap) ? code.cap : null };

  const { data: sub } = await admin
    .from("subscriptions")
    .select("status, seats, current_period_end, stripe_subscription_id")
    .eq("parent_id", parentId)
    .maybeSingle();

  const status = sub?.status ?? "free";
  const running = status === "active" || status === "trialing";
  const inTime = !sub?.current_period_end || new Date(sub.current_period_end).getTime() + RENEWAL_GRACE_MS > Date.now();
  const entitled = running && inTime;

  return {
    entitled,
    billingEnabled: true,
    reason: entitled
      ? status === "trialing" ? "trialing" : "subscribed"
      : sub?.stripe_subscription_id ? "locked" : "needs_subscription",
    status,
    seats: sub?.seats ?? 0,
    kids,
    trialEndsAt: entitled && sub?.current_period_end ? new Date(sub.current_period_end).toISOString() : null,
    codeKids: null,
    codeEnded: code.used,
  };
}

/** Entitlement for a STUDENT — entitled if ANY linked parent is entitled. */
export async function getStudentEntitlement(studentId: string): Promise<Entitlement> {
  const none = { seats: 0, kids: 0, trialEndsAt: null, codeKids: null, codeEnded: false };
  if (!(await isBillingOn())) return { ...none, entitled: true, billingEnabled: false, reason: "billing_off", status: "free" };
  if (await isNativeRequest()) return { ...none, entitled: true, billingEnabled: true, reason: "app", status: "free" };

  const { data: links } = await createAdminClient().from("parent_child").select("parent_id").eq("child_id", studentId);
  for (const link of links ?? []) {
    const e = await getParentEntitlement(link.parent_id as string);
    if (e.entitled) return e;
  }
  return { ...none, entitled: false, billingEnabled: true, reason: "locked", status: "locked" };
}
