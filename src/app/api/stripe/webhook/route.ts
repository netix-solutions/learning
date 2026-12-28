import type Stripe from "stripe";
import { priceForKids, formatCents } from "@/lib/billing";
import { syncSubscriptionSeats } from "@/lib/billing-sync";
import { sendEmail } from "@/lib/email";
import { planReminderEmail } from "@/lib/email-templates";
import { getStripe } from "@/lib/stripe";
import { periodEndOf, syncSubscription } from "@/lib/stripe-sync";
import { createAdminClient } from "@/lib/supabase/admin";

// Node runtime: we verify the Stripe signature over the raw body and write the
// subscriptions table with the service-role key (bypasses RLS).
export const runtime = "nodejs";

const idOf = (value: unknown) => (typeof value === "string" ? value : ((value as { id?: string } | null | undefined)?.id ?? null));

/** Tell the parent about the next charge before it happens. */
async function remind(parentId: string, sub: Stripe.Subscription) {
  const seconds = periodEndOf(sub);
  if (!seconds || sub.cancel_at_period_end || sub.cancel_at) return;
  const { data } = await createAdminClient().auth.admin.getUserById(parentId);
  if (!data.user?.email) return;
  const kids = Math.max(1, sub.items.data[0]?.quantity ?? 1);
  await sendEmail({
    to: data.user.email,
    ...planReminderEmail({
      name: (data.user.user_metadata as { display_name?: string }).display_name,
      trial: sub.status === "trialing",
      price: formatCents(priceForKids(kids)),
      kids,
      date: new Date(seconds * 1000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" }),
    }),
  });
}

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return new Response("Billing not configured.", { status: 503 });

  const sig = req.headers.get("stripe-signature");
  if (!sig) return new Response("Missing signature.", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return new Response("Invalid signature.", { status: 400 });
  }

  try {
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription(event.data.object.id);
        break;
      case "checkout.session.completed": {
        const id = idOf(event.data.object.subscription);
        if (id) await syncSubscription(id);
        break;
      }
      // Three days before a trial ends.
      case "customer.subscription.trial_will_end": {
        const plan = await syncSubscription(event.data.object.id);
        if (plan?.sub.status === "trialing") await remind(plan.parentId, plan.sub);
        break;
      }
      // Days before a yearly renewal. Children added in the iPhone and iPad app,
      // which takes no payment, join the plan here, before the email names a price.
      case "invoice.upcoming": {
        const invoice = event.data.object as Stripe.Invoice & { subscription?: unknown };
        const id = idOf(invoice.parent?.subscription_details?.subscription ?? invoice.subscription);
        const plan = id ? await syncSubscription(id) : null;
        if (plan?.sub.status === "active") {
          await syncSubscriptionSeats(plan.parentId, { charge: false });
          await remind(plan.parentId, await stripe.subscriptions.retrieve(plan.sub.id));
        }
        break;
      }
    }
  } catch (err) {
    console.error("[stripe webhook]", event.type, event.id, err);
    return new Response("Could not save. Please send again.", { status: 500 });
  }
  return new Response("ok", { status: 200 });
}
