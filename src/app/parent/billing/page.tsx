import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { PagedFlow } from "@/components/app/PagedFlow";
import { LegalLinks } from "@/components/LegalLinks";
import { ParentHeader } from "@/components/ParentHeader";
import { BillingButtons } from "@/components/billing/BillingButtons";
import { SubscriptionActions } from "@/components/billing/SubscriptionActions";
import { RedeemCoupon } from "@/components/billing/RedeemCoupon";
import { InvoiceList } from "@/components/billing/InvoiceList";
import { listInvoices } from "@/lib/billing-info";
import { getParentEntitlement } from "@/lib/entitlement";
import {
  priceForKids,
  formatCents,
  BASE_PRICE_CENTS,
  EXTRA_PRICE_CENTS,
  TRIAL_DAYS,
  UNPAID_STATUSES,
} from "@/lib/billing";
import { SupportCallout } from "@/components/SupportCallout";

export default async function BillingPage({ searchParams }: PageProps<"/parent/billing">) {
  const { code } = await searchParams;
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/login");
  if (profile?.role !== "parent") redirect("/home");

  const ent = await getParentEntitlement(user.id);
  const seats = Math.max(1, ent.kids);
  const price = priceForKids(seats);

  const admin = createAdminClient();
  const { data: sub } = await admin
    .from("subscriptions")
    .select("status, current_period_end, cancel_at_period_end, seats, stripe_customer_id")
    .eq("parent_id", user.id)
    .maybeSingle();

  const invoices = await listInvoices(sub?.stripe_customer_id);

  const periodEnd = sub?.current_period_end
    ? new Date(sub.current_period_end).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const unpaid = ent.reason === "locked" && UNPAID_STATUSES.includes(ent.status);
  const owed = unpaid ? invoices.find((invoice) => invoice.status === "open" && invoice.hostedUrl) : undefined;
  const subscribed = ent.reason === "subscribed" || ent.reason === "trialing";

  return (
    <>
      <ParentHeader current="billing" />
      <main className="app-screen wrap parent-page">
        <div className="parent-top"><h1>Plan &amp; billing</h1></div>

        <PagedFlow label="Plan and billing">
          {/* Always shown so parents know what it costs. */}
          <section className="plan-card">
            <h2>SunSharp Family</h2>
            <p className="plan-price">
              {formatCents(price)}
              <span> a year</span>
            </p>
            <p>
              for {seats} {seats === 1 ? "kid" : "kids"} on your account.{" "}
              {formatCents(BASE_PRICE_CENTS)} for one child, plus{" "}
              {formatCents(EXTRA_PRICE_CENTS)} for each extra child.
            </p>

            {/* State-specific call to action */}
            <div className="plan-status">
              {!ent.billingEnabled ? (
                <>
                  <strong>Free for a limited time!</strong>
                  <p>
                    Enjoy everything at no cost: all subjects, all your kids, no card
                    needed. When paid plans return, the price above is what it&apos;ll
                    be, and we&apos;ll give you plenty of notice first.
                  </p>
                </>
              ) : ent.reason === "grandfathered" ? (
                <>
                  <strong>You&apos;re an early family</strong>
                  <p>Thanks for being here early. Your account stays free.</p>
                </>
              ) : ent.reason === "coupon" ? (
                <>
                  <strong>Free with your code</strong>
                  <p>
                    Your code covers {ent.codeKids ? `up to ${ent.codeKids} ${ent.codeKids === 1 ? "child" : "children"}` : "all your children"}. No charge.
                    {sub?.cancel_at_period_end && sub.status !== "canceled" ? " Your paid plan will not renew." : ""}
                  </p>
                </>
              ) : subscribed ? (
                <>
                  <strong>{ent.reason === "trialing" ? "Free trial active" : "You're subscribed"}</strong>
                  <p>
                    {sub?.cancel_at_period_end
                      ? `Your plan ends on ${periodEnd}.`
                      : periodEnd
                        ? `${ent.reason === "trialing" ? `Your card is charged ${formatCents(price)} on` : `Renews for ${formatCents(price)} on`} ${periodEnd}, then every year until you cancel.`
                        : ""}
                  </p>
                  <SubscriptionActions
                    cancelScheduled={!!sub?.cancel_at_period_end}
                    periodEndLabel={periodEnd}
                  />
                </>
              ) : unpaid ? (
                <>
                  <strong>Your payment didn&apos;t go through</strong>
                  <p>Update your card{owed ? ", then pay the open bill" : ""} and your kids can keep going.</p>
                  <BillingButtons mode="manage" label="Update my card" />
                  {owed?.hostedUrl && <p className="mt-3"><a href={owed.hostedUrl} className="p-link">Pay {formatCents(owed.amountCents)} now</a></p>}
                </>
              ) : ent.reason === "locked" ? (
                <>
                  <strong>Your plan has ended</strong>
                  <p>
                    Start again for {formatCents(price)}, charged today. Renews every year until you cancel, anytime
                    on this page.
                  </p>
                  <BillingButtons mode="subscribe" label="Restart my plan" />
                </>
              ) : (
                <>
                  <strong>Start with a {TRIAL_DAYS}-day free trial</strong>
                  <p>
                    Your card isn&apos;t charged until the trial ends. Then it&apos;s {formatCents(price)} a year until
                    you cancel, anytime on this page.
                  </p>
                  <BillingButtons mode="subscribe" label="Start free trial" />
                </>
              )}
            </div>
          </section>

            {/* Redeem a coupon — hidden once a comp is already in effect. */}
            {ent.billingEnabled && ent.reason !== "grandfathered" && ent.reason !== "coupon" && (
              <RedeemCoupon initial={typeof code === "string" ? code.slice(0, 60) : ""} />
            )}

            {/* Invoice history — shown once there's a billing customer to have any. */}
            {sub?.stripe_customer_id && (
              <section className="panel">
                <h2>Billing history</h2>
                <InvoiceList invoices={invoices} />
              </section>
            )}

            <section className="panel">
              <h2 className="mb-5">Questions about your plan?</h2>
              <SupportCallout showEmail />
              <p className="panel-fine">
                Billing is managed securely by Stripe. Payment lives on your parent
                account only.
              </p>
              <p><Link href="/parent/account" className="p-link">Delete my account</Link></p>
              <LegalLinks />
            </section>
        </PagedFlow>
      </main>
    </>
  );
}
