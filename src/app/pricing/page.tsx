import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Sun } from "@/components/ui/Art";
import { PriceCalculator } from "@/components/marketing/PriceCalculator";
import { isBillingOn } from "@/lib/settings";
import { TRIAL_DAYS, BASE_PRICE_CENTS, EXTRA_PRICE_CENTS, formatCents } from "@/lib/billing";

export const metadata: Metadata = {
  title: "Pricing — SunSharp",
  description:
    "Full access for every K–5 family. Simple, sunny pricing — and free for a limited time.",
  alternates: { canonical: "/pricing" },
};

const INCLUDED: { icon: IconName; title: string; desc: string }[] = [
  { icon: "plus", title: "Math, Reading & Science", desc: "Thousands of K–5 questions tagged to Florida B.E.S.T." },
  { icon: "target", title: "Adaptive practice", desc: "Questions adjust to each kid and re-teach what they miss." },
  { icon: "sound", title: "Read-aloud voice", desc: "A friendly voice reads questions to early readers." },
  { icon: "star", title: "A learning garden", desc: "Lessons and practice grow flowers. Effort counts, even when answers need another try." },
  { icon: "chart", title: "Parent dashboard", desc: "See progress per subject and skill, alongside grade-level goals." },
  { icon: "clock", title: "Time goals & alerts", desc: "Set days/week + minutes/day; we email you when goals are met or about to slip." },
  { icon: "phone", title: "Installable app", desc: "Works on any phone or tablet, even offline." },
];

const FAQ_PAID = [
  { q: "How does the price work?", a: "$4/month covers your first child. Each additional child is just $2/month more — so 2 kids is $6, 3 kids is $8, and so on. One bill, the whole family." },
  { q: "Is there really a free trial?", a: `Yes — every new family gets ${TRIAL_DAYS} days free. We don't charge until the trial ends, and you can cancel anytime with one click.` },
  { q: "Can I add or remove kids later?", a: "Anytime. Add a child whenever you like; the small extra seat is reflected on your next bill. Remove one and it comes right off." },
  { q: "Is it safe for my child?", a: "Yes. Kids log in with just a username and PIN — no email, no personal info, no ads, ever. Parents own and manage the account (COPPA-aware by design)." },
  { q: "How do I cancel?", a: "From your parent dashboard, open Plan & billing and manage your subscription through Stripe. No emails, no hoops." },
];

const FAQ_FREE = [
  { q: "Is it really free?", a: "Yes — SunSharp is completely free for a limited time. Every family gets full access to all subjects, all features, and the parent dashboard, with no credit card required." },
  { q: "Do I need to enter a card?", a: "Nope. No card, no trial countdown, no commitment. Just sign up and start learning." },
  { q: "Can I add more than one kid?", a: "Absolutely — add as many children as you like, all included while it's free." },
  { q: "Is it safe for my child?", a: "Yes. Kids log in with just a username and PIN — no email, no personal info, no ads, ever. Parents own and manage the account (COPPA-aware by design)." },
  { q: "What happens when it's no longer free?", a: "We'll give you plenty of notice. Pricing is simple — $4/mo for your first child and $2/mo per extra — and you'll only ever be charged if you choose to continue." },
];

export default async function PricingPage() {
  const billingOn = await isBillingOn();
  const faq = billingOn ? FAQ_PAID : FAQ_FREE;

  // FAQ rich-result markup, generated from whichever FAQ set is live.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <MarketingNav />

      <main>
        <section className="page-hero">
          <div className="wrap price-split">
            <div>
              {billingOn ? (
                <>
                  <h1 className="headline">Simple, sunny pricing</h1>
                  <p>
                    <strong>{formatCents(BASE_PRICE_CENTS)}/mo</strong> for your first kid,{" "}
                    <strong>{formatCents(EXTRA_PRICE_CENTS)}/mo</strong> for each extra. No tiers, no add-ons, no
                    surprises.
                  </p>
                </>
              ) : (
                <>
                  <h1 className="headline">It&apos;s free right now</h1>
                  <p>
                    Every family gets <strong>full access</strong>: all subjects, all kids, the parent
                    dashboard, completely free. No credit card, no catch.
                  </p>
                </>
              )}
            </div>
            {billingOn ? (
              <PriceCalculator />
            ) : (
              <div className="price-card">
                <p className="price-figure">Free</p>
                <p className="price-term">for a limited time</p>
                <p className="price-note">
                  Everything included, for every kid on your account. No card needed.
                </p>
                <Link href="/signup" className="cta">
                  Get started free
                  <Icon name="right" size={24} />
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="band band-white">
          <div className="wrap">
            <h2>{billingOn ? "Every plan includes everything" : "Everything's included"}</h2>
            <p className="band-lede">
              {billingOn
                ? "No premium tiers. One price unlocks it all."
                : "No premium tiers. Free unlocks it all."}
            </p>
            <div className="feature-grid">
              {INCLUDED.map((f) => (
                <div key={f.title} className="feature">
                  <span className="feature-icon">
                    <Icon name={f.icon} size={28} />
                  </span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
            <div className="trust-row">
              {["No ads, ever", "COPPA-aware & private", billingOn ? "Cancel anytime" : "No credit card", "Made in Florida"].map(
                (t) => (
                  <span key={t}>
                    <Icon name="check" size={22} />
                    {t}
                  </span>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap faq">
            <h2>Questions, answered</h2>
            <div className="faq-list faq-list-white">
              {faq.map((item) => (
                <details key={item.q}>
                  <summary>
                    {item.q}
                    <Icon name="plus" size={26} />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="sunrise band">
          <div className="wrap">
            <h2>Keep their brain sharp all summer</h2>
            <p className="band-lede">
              {billingOn
                ? `${TRIAL_DAYS} days free. Then ${formatCents(BASE_PRICE_CENTS)}/mo for one kid. Cancel anytime.`
                : "Free for a limited time. No credit card needed."}
            </p>
            <Link href="/signup" className="cta">
              {billingOn ? "Start free trial" : "Get started free"}
              <Icon name="right" size={24} />
            </Link>
          </div>
          <Sun className="sunrise-sun" rayColor="#ff7a2e" spin />
        </section>
      </main>
    </>
  );
}
