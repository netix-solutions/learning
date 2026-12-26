import type { Metadata } from "next";
import Link from "next/link";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Sun } from "@/components/ui/Art";

export const metadata: Metadata = {
  title: "About — SunSharp",
  description:
    "SunSharp keeps Florida K–5 kids sharp over the summer with fun, adaptive practice in math, reading, and science — built by Netix Solutions.",
  alternates: { canonical: "/about" },
};

const STEPS = [
  { title: "Grown-ups set it up", desc: "A parent creates the account and adds each child with a fun username and 4-digit PIN — no email or personal info from kids." },
  { title: "Kids practice & play", desc: "Short, game-like rounds in math, reading, and science. Lessons and practice grow a personal learning garden." },
  { title: "You watch them grow", desc: "Your dashboard shows progress by subject and skill, alongside grade-level goals — so you always know how they're doing." },
];

const VALUES: { icon: IconName; title: string; desc: string }[] = [
  { icon: "shield", title: "Safe & private", desc: "Kids never share an email or personal details. No ads, no tracking, ever. COPPA-aware by design." },
  { icon: "target", title: "Actually adaptive", desc: "Questions adjust to each child and re-teach the moment they miss something — not just a wall of worksheets." },
  { icon: "heart", title: "Made for Florida", desc: "Built for Florida families, with grade-level practice in math, reading, science, and social studies. Curriculum and benchmark coverage are expanding." },
  { icon: "smile", title: "Genuinely fun", desc: "Bright visuals, a friendly read-aloud voice, and rewards that make kids want to come back tomorrow." },
];

export default function AboutPage() {
  return (
    <>
      <MarketingNav />

      <main>
        <section className="page-hero">
          <div className="wrap">
            <h1 className="headline">Keep summer fun and brains sharp</h1>
            <p>
              Over a long summer, kids can lose months of learning — the
              &ldquo;summer slide.&rdquo; SunSharp turns a few minutes a day into
              a sunny habit that keeps Florida K–5 students ready for the next
              grade, without it ever feeling like homework.
            </p>
          </div>
          <Sun className="page-hero-sun" body="#ffe27d" />
        </section>

        <section className="band band-white">
          <div className="wrap faq">
            <h2>Why we built it</h2>
            <div className="story-prose">
              <p>
                Parents kept telling us the same thing: they want their kids to
                stay sharp over the break, but printable worksheets are a chore
                and most apps are either babysitting or buried in ads.
              </p>
              <p>
                So we built the thing we wished existed — a bright, friendly app
                that&apos;s genuinely fun for kids and genuinely useful for
                parents. Every question is grounded in Florida&apos;s B.E.S.T.
                standards, the practice adapts to each child, and a parent
                dashboard shows exactly where they shine and where they need a
                little help.
              </p>
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap">
            <h2>How it works</h2>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <span>{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="band band-white">
          <div className="wrap">
            <h2>What we believe</h2>
            <div className="feature-grid">
              {VALUES.map((v) => (
                <div key={v.title} className="feature">
                  <span className="feature-icon">
                    <Icon name={v.icon} size={28} />
                  </span>
                  <h3>{v.title}</h3>
                  <p>{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sunrise band">
          <div className="wrap">
            <h2>Come and try it</h2>
            <p className="band-lede">
              SunSharp is designed and built by{" "}
              <a
                href="https://netixsolutions.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline underline-offset-4"
              >
                Netix Solutions, LLC
              </a>
              .
            </p>
            <Link href="/signup" className="cta">
              Create your family account
              <Icon name="right" size={24} />
            </Link>
          </div>
          <Sun className="sunrise-sun" rayColor="#ff7a2e" spin />
        </section>
      </main>
    </>
  );
}
