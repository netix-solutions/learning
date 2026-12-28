import type { Metadata } from "next";
import { Dusk } from "@/components/marketing/Dusk";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { FreeCard, PriceCalculator } from "@/components/marketing/PriceCalculator";
import { offerFor } from "@/components/marketing/offer";
import { Icon, type IconName } from "@/components/ui/Icon";
import { isBillingOn } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Pricing — SunSharp",
  description: "One plan for the whole family: every subject from Pre-K to grade 5, lessons after a mistake, and a dashboard that shows parents what to help with.",
  alternates: { canonical: "/pricing" },
};

const INCLUDED: { icon: IconName; title: string; desc: string }[] = [
  { icon: "book", title: "Every subject", desc: "Math, reading and science from Pre-K to grade 5, with geography, history, civics and economics from kindergarten up." },
  { icon: "target", title: "Questions that fit", desc: "Practice moves up or down with your child, and a wrong answer turns into a short lesson." },
  { icon: "chart", title: "The parent dashboard", desc: "See progress by subject and skill, and what to practice together next." },
  { icon: "clock", title: "Goals and emails", desc: "Set days and minutes for each child. We email you when a goal is met or about to slip." },
  { icon: "sound", title: "Read aloud", desc: "A friendly voice reads questions for children who are still learning to read." },
  { icon: "world", title: "The whole 3D world", desc: "Seven lands to explore, with rides and treasure chests. Practice earns the time to play." },
];

export default async function PricingPage() {
  const billingOn = await isBillingOn();
  const offer = offerFor(billingOn);
  const faqs = [
    ...offer.faqs,
    { q: "Is it safe for my child?", a: "There are no ads. Children log in with a username and PIN that you make, so they never need an email address, and nothing inside asks them to pay." },
  ];
  // Rich results for search, from the same questions the page shows.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    <MarketingNav />
    <main>
      <section className="page-hero"><div className="wrap price-split">
        <div>
          <h1 className="headline">{billingOn ? "One small price for the whole year." : "It’s free right now."}</h1>
          <p>{billingOn ? offer.full : "Every family gets everything: all subjects, every child, the 3D world and the parent dashboard. No card needed."}</p>
        </div>
        {billingOn ? <PriceCalculator /> : <FreeCard />}
      </div></section>

      <section className="band band-white"><div className="wrap">
        <h2>Everything is included.</h2>
        <div className="feature-grid">{INCLUDED.map(({ icon, title, desc }) => <div key={title} className="feature"><span className="feature-icon"><Icon name={icon} size={28} /></span><h3>{title}</h3><p>{desc}</p></div>)}</div>
      </div></section>

      <section className="band"><div className="wrap faq">
        <h2>Questions, answered.</h2>
        <div className="faq-list faq-list-white">{faqs.map(({ q, a }) => <details key={q}><summary>{q}<Icon name="plus" size={26} /></summary><p>{a}</p></details>)}</div>
      </div></section>

      <Dusk title="Start with one good question." cta={offer.cta} offer={offer.short} />
    </main>
  </>;
}
