import "server-only";
import type Stripe from "stripe";
import { TRIAL_DAYS, kidsFrom } from "@/lib/billing";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

/** Trial days: the usual, or longer with a trial code. */
async function trialDaysFor(parentId: string): Promise<number> {
  const { data } = await createAdminClient()
    .from("coupon_redemptions")
    .select("coupons!inner(kind, trial_days, active)")
    .eq("parent_id", parentId)
    .eq("coupons.kind", "trial_days")
    .eq("coupons.active", true);
  const days = (data ?? []).map((row) => {
    const coupon = Array.isArray(row.coupons) ? row.coupons[0] : row.coupons;
    return (coupon as { trial_days: number | null } | null)?.trial_days ?? 0;
  });
  return Math.max(TRIAL_DAYS, ...days);
}

/** The parent's Stripe customer, made and saved on first use. */
async function ensureCustomer(stripe: Stripe, parent: { id: string; email: string; name: string }): Promise<string> {
  const admin = createAdminClient();
  const { data: sub } = await admin.from("subscriptions").select("stripe_customer_id").eq("parent_id", parent.id).maybeSingle();
  if (sub?.stripe_customer_id) return sub.stripe_customer_id;

  const customer = await stripe.customers.create({ email: parent.email, name: parent.name, metadata: { parent_id: parent.id, app: "sunsharp" } });
  const { error } = await admin
    .from("subscriptions")
    .upsert({ parent_id: parent.id, stripe_customer_id: customer.id, status: "free", updated_at: new Date().toISOString() }, { onConflict: "parent_id" });
  if (error) throw error;
  return customer.id;
}

/**
 * Make the Stripe page where a parent enters a card. A family's first plan
 * starts with the free trial; a family coming back pays right away. Never makes
 * a second plan beside one that is still running.
 */
export async function createCheckoutUrl(
  parent: { id: string; email: string; name: string },
  kids: unknown,
  { justSignedUp = false } = {},
): Promise<{ url: string } | { error: string }> {
  const stripe = getStripe();
  const price = process.env.STRIPE_PRICE_ID;
  if (!stripe || !price) return { error: "Billing isn't set up yet." };

  try {
    const { data: row, error } = await createAdminClient().from("subscriptions").select("status, stripe_subscription_id").eq("parent_id", parent.id).maybeSingle();
    if (error) throw error;
    if (row?.stripe_subscription_id && ["active", "trialing", "past_due", "unpaid"].includes(row.status))
      return { error: "You already have a plan. Open Plan & billing to manage it." };

    const customer = await ensureCustomer(stripe, parent);
    // A page left open in another tab must not start a second plan.
    const open = await stripe.checkout.sessions.list({ customer, status: "open", limit: 10 });
    await Promise.all(open.data.map((session) => stripe.checkout.sessions.expire(session.id).catch(() => null)));

    const metadata = { parent_id: parent.id, app: "sunsharp" };
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer,
      line_items: [{ price, quantity: kidsFrom(kids) }],
      payment_method_types: ["card"],
      payment_method_collection: "always",
      // The Stripe account belongs to the company, so name the card page after the app parents signed up for.
      branding_settings: { display_name: "SunSharp", logo: { type: "url", url: `${appUrl()}/icon-512.png` }, icon: { type: "url", url: `${appUrl()}/icon-512.png` } },
      subscription_data: {
        metadata,
        ...(row?.stripe_subscription_id ? {} : { trial_period_days: await trialDaysFor(parent.id) }),
      },
      metadata,
      success_url: `${appUrl()}/api/checkout/done?session_id={CHECKOUT_SESSION_ID}${justSignedUp ? "&welcome=1" : ""}`,
      cancel_url: `${appUrl()}/parent?status=cancel${justSignedUp ? "&welcome=1" : ""}`,
    });
    return session.url ? { url: session.url } : { error: "Could not start checkout. Please try again." };
  } catch (err) {
    console.error("[billing] could not start checkout", err);
    return { error: "Could not start checkout. Please try again." };
  }
}
