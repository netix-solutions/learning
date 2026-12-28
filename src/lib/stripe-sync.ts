import "server-only";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

const LIVE = ["active", "trialing", "past_due"];

/** When the paid (or trial) time runs out. Newer Stripe versions keep it on the item. */
export function periodEndOf(sub: Stripe.Subscription): number | null {
  return sub.items.data[0]?.current_period_end ?? (sub as unknown as { current_period_end?: number }).current_period_end ?? null;
}

/**
 * Copy one Stripe subscription onto its parent's `subscriptions` row. Always
 * reads Stripe again, because events can arrive late or out of order. Returns
 * the parent and plan, or null when it isn't a SunSharp plan (the Stripe
 * account is shared with other businesses). Throws when the save fails, so the
 * webhook answers with an error and Stripe tries again.
 */
export async function syncSubscription(id: string): Promise<{ parentId: string; sub: Stripe.Subscription } | null> {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe isn't configured");
  const sub = await stripe.subscriptions.retrieve(id);
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const admin = createAdminClient();

  let parentId: string | undefined = sub.metadata?.parent_id;
  if (!parentId) {
    const { data, error } = await admin.from("subscriptions").select("parent_id").eq("stripe_customer_id", customerId).maybeSingle();
    if (error) throw error;
    parentId = data?.parent_id;
  }
  if (!parentId) return null;

  const { data: row, error: readError } = await admin
    .from("subscriptions")
    .select("stripe_subscription_id")
    .eq("parent_id", parentId)
    .maybeSingle();
  if (readError) throw readError;
  // Late news about an old plan must not overwrite the one that replaced it.
  if (row?.stripe_subscription_id && row.stripe_subscription_id !== sub.id && !LIVE.includes(sub.status)) return null;

  const iso = (seconds: number | null) => (seconds ? new Date(seconds * 1000).toISOString() : null);
  const { error } = await admin.from("subscriptions").upsert(
    {
      parent_id: parentId,
      status: sub.status,
      stripe_customer_id: customerId,
      stripe_subscription_id: sub.id,
      stripe_price_id: sub.items.data[0]?.price?.id ?? null,
      seats: sub.items.data[0]?.quantity ?? 0,
      current_period_end: iso(periodEndOf(sub)),
      trial_end: iso(sub.trial_end),
      // The Billing Portal schedules an end date instead of setting the flag.
      cancel_at_period_end: sub.cancel_at_period_end || !!sub.cancel_at,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "parent_id" },
  );
  // The parent deleted their account, which also ended the plan.
  if (error?.code === "23503") return null;
  if (error) throw error;
  return { parentId, sub };
}
