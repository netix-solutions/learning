import "server-only";
import { setSubscriptionCancel } from "@/lib/billing-info";
import { createAdminClient } from "@/lib/supabase/admin";

export type CodeResult =
  | { ok: true; kind: "free" | "trial_days"; maxKids: number | null; trialDays: number | null }
  | { error: string };

const ERRORS: Record<string, string> = {
  not_found: "That code isn't valid.",
  inactive: "That code has expired.",
  expired: "That code has expired.",
  exhausted: "That code has been used up.",
  already_redeemed: "You've already used that code.",
};

/** Would this code work right now? Asked before an account is made, so a typo is caught first. */
export async function checkCode(code: string): Promise<string | null> {
  const { data, error } = await createAdminClient()
    .from("coupons")
    .select("active, expires_at, max_redemptions, redeemed_count")
    .eq("code", code.trim().toLowerCase())
    .maybeSingle();
  if (error) return "We couldn't check that code. Please try again.";
  if (!data) return ERRORS.not_found;
  if (!data.active || (data.expires_at && new Date(data.expires_at).getTime() < Date.now())) return ERRORS.expired;
  if (data.max_redemptions != null && data.redeemed_count >= data.max_redemptions) return ERRORS.exhausted;
  return null;
}

/**
 * Use a code for a parent. The database checks it, its limit and one use per
 * family in one step. A free code also stops a running paid plan from renewing.
 */
export async function applyCode(code: string, parentId: string): Promise<CodeResult> {
  const trimmed = code.trim();
  if (!trimmed) return { error: "Enter a code." };
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("redeem_coupon", { p_code: trimmed, p_parent: parentId });
  if (error) {
    console.error("[coupon] redeem rpc error", error);
    return { error: "Could not use that code. Please try again." };
  }
  const res = (data ?? {}) as { ok?: boolean; error?: string; kind?: "free" | "trial_days"; max_kids?: number | null; trial_days?: number | null };
  if (!res.ok) return { error: ERRORS[res.error ?? ""] ?? "That code can't be used." };

  if (res.kind === "free") {
    const { data: sub } = await admin.from("subscriptions").select("status, stripe_subscription_id").eq("parent_id", parentId).maybeSingle();
    if (sub?.stripe_subscription_id && ["active", "trialing", "past_due"].includes(sub.status)) {
      const stopped = await setSubscriptionCancel(parentId, true);
      if (stopped?.error) console.error("[coupon] the paid plan still renews for", parentId, stopped.error);
    }
  }
  return { ok: true, kind: res.kind ?? "free", maxKids: res.max_kids ?? null, trialDays: res.trial_days ?? null };
}
