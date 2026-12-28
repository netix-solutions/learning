import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { periodEndOf } from "@/lib/stripe-sync";

/**
 * Match the plan's quantity to the number of kids after one is added or removed.
 *
 * - During the trial: nothing is charged; the first bill counts the kids there are.
 * - Added in a paid year, with `charge`: the card is charged now for the rest of
 *   the year. If the card is refused, nothing changes and an error comes back.
 * - Removed, or without `charge`: the next yearly bill changes, nothing today.
 *
 * A place already paid for this year isn't charged twice: the plan remembers the
 * most kids it was paid for until the year ends.
 */
export async function syncSubscriptionSeats(parentId: string, { charge }: { charge: boolean }): Promise<{ error: string } | null> {
  const stripe = getStripe();
  if (!stripe) return null;

  const admin = createAdminClient();
  const { data: row } = await admin.from("subscriptions").select("stripe_subscription_id, status").eq("parent_id", parentId).maybeSingle();
  if (!row?.stripe_subscription_id || !["active", "trialing", "past_due"].includes(row.status)) return null;

  const { count, error: countError } = await admin.from("parent_child").select("*", { count: "exact", head: true }).eq("parent_id", parentId);
  if (countError) return { error: "We couldn't update your plan. Please try again." };
  const kids = Math.max(1, count ?? 0);

  try {
    const sub = await stripe.subscriptions.retrieve(row.stripe_subscription_id);
    const item = sub.items.data[0];
    const now = item?.quantity ?? 0;
    if (!item || now === kids) return null;

    const free = (quantity: number) => ({ items: [{ id: item.id, quantity }], proration_behavior: "none" as const });
    if (sub.status !== "active") {
      await stripe.subscriptions.update(sub.id, free(kids));
      return null;
    }

    const year = String(periodEndOf(sub));
    const paid = sub.metadata.paid_until === year ? Math.max(now, Number(sub.metadata.paid_kids) || 0) : now;
    if (kids <= paid || !charge) {
      await stripe.subscriptions.update(sub.id, { ...free(kids), metadata: { paid_kids: String(paid), paid_until: year } });
      return null;
    }
    if (now < paid) await stripe.subscriptions.update(sub.id, free(paid));
    await stripe.subscriptions.update(sub.id, {
      items: [{ id: item.id, quantity: kids }],
      proration_behavior: "always_invoice",
      payment_behavior: "error_if_incomplete",
      metadata: { paid_kids: String(kids), paid_until: year },
    });
    return null;
  } catch (err) {
    console.error("[billing] could not update the number of kids", err);
    return { error: "Your card didn't go through, so we didn't add your child. Update your card in Plan & billing, then try again." };
  }
}
