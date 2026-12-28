import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { SupportCallout } from "@/components/SupportCallout";
import { Sun } from "@/components/ui/Art";
import { Icon } from "@/components/ui/Icon";
import { SUPPORT_EMAIL } from "@/lib/contact";
import { isNativeRequest } from "@/lib/native-request";
import { isBillingOn } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Help and support — SunSharp",
  description: "Get help with SunSharp: signing in, setting up a child's device, sound, and your family's account.",
  alternates: { canonical: "/support" },
};

const answers = (native: boolean, billingOn: boolean): { q: string; a: ReactNode }[] => [
  ...(native || !billingOn ? [] : [
    { q: "How do I cancel, or change my card?", a: <>Sign in as a parent and open <strong>Plan &amp; billing</strong>. Cancel during the free trial and you pay nothing. Cancel later and SunSharp keeps working until your paid year ends.</> },
    { q: "How do I use a code?", a: <>Choose <strong>I have a code</strong> when you sign up. If you already have an account, enter it in <strong>Plan &amp; billing</strong>.</> },
  ]),
  { q: "My child forgot their username or PIN", a: <>You don&rsquo;t need either one. Sign in as a parent and tap the <strong>Let &hellip; play</strong> button with your child&rsquo;s name. To open it on their own device, tap <strong>Play on another device</strong> and scan the code there.</> },
  { q: "I forgot my password", a: <><Link href="/forgot-password">Ask for a reset link</Link> and we&rsquo;ll email it to you. If it doesn&rsquo;t arrive in a few minutes, check your spam folder, then write to us.</> },
  { q: "How do I set up my child’s iPad?", a: <>On your own phone or computer, sign in and tap <strong>Play on another device</strong> beside your child&rsquo;s name. On the iPad, open the kids&rsquo; sign-in page and scan that code. Each code works once.</> },
  { q: "There’s no sound", a: <>Turn up the volume and check that the device isn&rsquo;t on silent. Then open <strong>Sound settings</strong> on your child&rsquo;s screen and make sure sounds are on.</> },
  { q: "A question looks wrong", a: <>Please tell us. Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the words of the question and your child&rsquo;s grade, and we&rsquo;ll check it.</> },
  { q: "How do I remove a child or delete our account?", a: <>Sign in as a parent. <strong>Remove</strong> beside a child&rsquo;s name deletes that child&rsquo;s login and progress. To delete everything, open <strong>{native ? "Account" : "Plan & billing"}</strong> and choose <strong>Delete my family&rsquo;s account</strong>. Neither can be undone.</> },
  { q: "What do you know about my child?", a: <>Their display name, username, grade and practice results. We never ask for a child&rsquo;s email or phone number, and there are no ads. The <Link href="/privacy">Privacy Policy</Link> has the details.</> },
];

export default async function SupportPage() {
  const native = await isNativeRequest();
  const billingOn = await isBillingOn();
  return (
    <>
      {/* The website's menu leads to prices, which the iPhone and iPad app doesn't show. */}
      {native
        ? <header className="wrap flex items-center justify-between py-4"><BrandLogo href="/welcome" /><Link href="/welcome" className="p-button p-button-soft">Home</Link></header>
        : <MarketingNav />}
      <main>
        <section className="page-hero">
          <div className="wrap">
            <h1 className="headline">How can we help?</h1>
            <p>Call or write, and a grown-up will get back to you. Quick answers are below.</p>
          </div>
          <Sun className="page-hero-sun" />
        </section>
        <section className="band band-white" aria-labelledby="contact-heading">
          <div className="wrap faq">
            <h2 id="contact-heading">Talk to us</h2>
            <SupportCallout showEmail helpLink={false} />
          </div>
        </section>
        <section className="band" aria-labelledby="answers-heading">
          <div className="wrap faq">
            <h2 id="answers-heading">Quick answers</h2>
            <div className="faq-list faq-list-white">
              {answers(native, billingOn).map(({ q, a }) => <details key={q}><summary>{q}<Icon name="plus" size={26} /></summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
