"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isNativeRequest } from "@/lib/native-request";
import { getStripe } from "@/lib/stripe";
import { setSubscriptionCancel } from "@/lib/billing-info";
import { TRIAL_DAYS, MAX_KIDS } from "@/lib/billing";

/** Paying with Stripe or a code is for the website. Apple does not allow it inside the app. */
const WEB_ONLY = { error: "Plans can't be changed in the app." };

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

const COUPON_ERRORS: Record<string, string> = {
  not_found: "That code isn't valid.",
  inactive: "That code is no longer active.",
  expired: "That code has expired.",
  exhausted: "That code has reached its limit.",
  already_redeemed: "You've already used that code.",
};

/** The trial length (days) to grant at checkout: base, or longer if a redeemed
 *  `trial_days` coupon extends it. */
async function trialDaysFor(parentId: string): Promise<number> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("coupon_redemptions")
    .select("coupons!inner(kind, trial_days, active)")
    .eq("parent_id", parentId)
    .eq("coupons.kind", "trial_days")
    .eq("coupons.active", true);

  let best = TRIAL_DAYS;
  for (const row of data ?? []) {
    const c = Array.isArray(row.coupons) ? row.coupons[0] : row.coupons;
    const td = (c as { trial_days: number | null } | null)?.trial_days;
    if (td && td > best) best = td;
  }
  return best;
}

async function requireParent(): Promise<
  | { parentId: string; email: string; name: string; createdAt: string | null }
  | { error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in again." };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, display_name, created_at")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "parent")
    return { error: "Only a parent account can manage billing." };
  return {
    parentId: user.id,
    email: user.email ?? "",
    name: profile.display_name,
    createdAt: profile.created_at ?? null,
  };
}

/**
 * Ensure a Stripe customer exists for this parent and is persisted on the
 * subscriptions row — so the webhook can always map a subscription back to a
 * parent (via this stored id AND the customer's parent_id metadata).
 */
async function ensureCustomer(
  parentId: string,
  email: string,
  name: string,
): Promise<string | null> {
  const stripe = getStripe();
  if (!stripe) return null;
  const admin = createAdminClient();

  const { data: sub } = await admin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("parent_id", parentId)
    .maybeSingle();
  if (sub?.stripe_customer_id) return sub.stripe_customer_id;

  const customer = await stripe.customers.create({
    email,
    name,
    metadata: { parent_id: parentId },
  });
  await admin.from("subscriptions").upsert(
    {
      parent_id: parentId,
      stripe_customer_id: customer.id,
      status: "free",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "parent_id" },
  );
  return customer.id;
}

/**
 * Start a Stripe Checkout session for the subscription.
 *
 * `seats` is how many kids the parent chose during onboarding — they pick the
 * count BEFORE creating any kid logins, so quantity comes from this arg, not the
 * (still-empty) parent_child table. When omitted (e.g. re-subscribing from the
 * billing page), we fall back to the kids already on the account, min 1.
 */
export async function startCheckout(
  seats?: number,
): Promise<{ error: string } | undefined> {
  if (await isNativeRequest()) return WEB_ONLY;
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const stripe = getStripe();
  const priceId = process.env.STRIPE_PRICE_ID;
  if (!stripe || !priceId) return { error: "Billing isn't set up yet." };

  const admin = createAdminClient();
  const { count } = await admin
    .from("parent_child")
    .select("*", { count: "exact", head: true })
    .eq("parent_id", auth.parentId);
  const kidsOnAccount = count ?? 0;

  const requested = seats ?? Math.max(1, kidsOnAccount);
  const quantity = Math.min(MAX_KIDS, Math.max(1, Math.floor(requested)));

  const customerId = await ensureCustomer(auth.parentId, auth.email, auth.name);
  if (!customerId) return { error: "Billing isn't set up yet." };

  // A fresh TRIAL_DAYS Stripe trial starting now. Checkout collects a card up
  // front (the default for subscription mode), so the plan converts to paid
  // automatically when the trial ends unless the parent cancels. After success
  // we send them to /parent to create their kids' logins.
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity }],
    subscription_data: {
      metadata: { parent_id: auth.parentId },
      trial_period_days: await trialDaysFor(auth.parentId),
    },
    metadata: { parent_id: auth.parentId },
    allow_promotion_codes: true,
    success_url: `${appUrl()}/parent?status=success`,
    cancel_url: `${appUrl()}/parent?status=cancel`,
  });

  if (!session.url) return { error: "Could not start checkout." };
  redirect(session.url);
}

/** Open the Stripe Billing Portal so a parent can manage/cancel their plan. */
export async function openBillingPortal(): Promise<{ error: string } | undefined> {
  if (await isNativeRequest()) return WEB_ONLY;
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const stripe = getStripe();
  if (!stripe) return { error: "Billing isn't set up yet." };

  const admin = createAdminClient();
  const { data: sub } = await admin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("parent_id", auth.parentId)
    .maybeSingle();
  if (!sub?.stripe_customer_id) return { error: "No subscription to manage yet." };

  let url: string;
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: sub.stripe_customer_id,
      return_url: `${appUrl()}/parent/billing`,
    });
    url = session.url;
  } catch (err) {
    // Most often: the Stripe Billing Portal hasn't been configured yet.
    console.error("[billing] could not open portal", err);
    return { error: "Billing portal isn't available right now." };
  }
  redirect(url);
}

/** Parent cancels their own plan — stays active until the period ends. */
export async function cancelSubscription(): Promise<{ error: string } | undefined> {
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const res = await setSubscriptionCancel(auth.parentId, true);
  if (res?.error) return res;
  revalidatePath("/parent/billing");
  return undefined;
}

/** Parent undoes a pending cancellation — the plan keeps renewing. */
export async function resumeSubscription(): Promise<{ error: string } | undefined> {
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const res = await setSubscriptionCancel(auth.parentId, false);
  if (res?.error) return res;
  revalidatePath("/parent/billing");
  return undefined;
}

export type RedeemResult =
  | { ok: true; kind: "free" | "trial_days"; maxKids: number | null; trialDays: number | null }
  | { error: string };

/**
 * Parent redeems a coupon code. The DB function enforces validity, the global
 * cap, and one-use-per-parent atomically. A "free" coupon takes effect
 * immediately via entitlement; a "trial_days" coupon applies at the next
 * checkout (the caller surfaces that distinction).
 */
export async function redeemCoupon(code: string): Promise<RedeemResult> {
  if (await isNativeRequest()) return WEB_ONLY;
  const auth = await requireParent();
  if ("error" in auth) return { error: auth.error };

  const trimmed = code.trim();
  if (!trimmed) return { error: "Enter a code." };

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("redeem_coupon", {
    p_code: trimmed,
    p_parent: auth.parentId,
  });
  if (error) {
    console.error("[coupon] redeem rpc error", error);
    return { error: "Could not redeem that code. Please try again." };
  }

  const res = (data ?? {}) as {
    ok?: boolean;
    error?: string;
    kind?: "free" | "trial_days";
    max_kids?: number | null;
    trial_days?: number | null;
  };
  if (!res.ok) {
    return { error: COUPON_ERRORS[res.error ?? ""] ?? "That code can't be used." };
  }

  revalidatePath("/parent");
  revalidatePath("/parent/billing");
  return {
    ok: true,
    kind: res.kind ?? "free",
    maxKids: res.max_kids ?? null,
    trialDays: res.trial_days ?? null,
  };
}
