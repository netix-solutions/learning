import type { Metadata } from "next";
import Image from "next/image";
import dinos from "@/assets/world/dinos.webp";
import lessonStep from "@/assets/world/lesson.webp";
import toysTall from "@/assets/world/toys-tall.webp";
import toysWide from "@/assets/world/toys-wide.webp";
import trends from "@/assets/world/view-trends.webp";
import { Dusk } from "@/components/marketing/Dusk";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { offerFor } from "@/components/marketing/offer";
import { ScenePicture } from "@/components/marketing/ScenePicture";
import { isBillingOn } from "@/lib/settings";

export const metadata: Metadata = {
  title: "About — SunSharp",
  description: "Why SunSharp puts learning first: practice at your child’s grade level, lessons after a mistake, and an honest look at how it’s going. Built by Netix Solutions.",
  alternates: { canonical: "/about" },
};

const BELIEFS = [
  { picture: dinos, alt: "Toys in Dinosaur Valley, in front of a volcano and a long-necked dinosaur", title: "Learning comes first, then the fun.", copy: "Time in the 3D world is earned with practice, and so are new lands and toys. There is always something to look forward to, and learning is the way there." },
  { picture: lessonStep, alt: "A short lesson showing 10 groups of 2 as dots, then 1 more group", tall: true, title: "A mistake is a place to start.", copy: "When a child misses a question, SunSharp shows how it works, step by step, and lets them try again. Working it out counts." },
  { picture: trends, alt: "The parent dashboard, comparing one child’s last two weeks with the two before", title: "Parents should know how it’s going.", copy: "The dashboard keeps answers they got alone apart from answers with help, so what you see is honest." },
];

export default async function AboutPage() {
  const offer = offerFor(await isBillingOn());
  return <>
    <MarketingNav />
    <main>
      <section className="toy-crowd about-hero">
        <ScenePicture first strip wide={toysWide} tall={toysTall} alt="Toy characters gathered in Sunny Park" />
        <div className="wrap"><h1 className="headline">Screen time you can feel good about.</h1></div>
      </section>

      <section className="band band-white"><div className="wrap faq">
        <h2>Why we built it.</h2>
        <div className="story-prose">
          <p>Worksheets are a chore, and many learning apps are either games with little learning in them or full of ads. We wanted something children ask to open and parents feel good about.</p>
          <p>So SunSharp is real practice, matched to grade level and Florida’s B.E.S.T. standards, inside a world that opens up as children learn. When playtime runs out, the way back in is another round of practice.</p>
        </div>
      </div></section>

      <section className="band"><div className="wrap">
        <h2>What we believe.</h2>
        <ul className="beliefs">{BELIEFS.map(({ picture, alt, title, copy, tall }) => <li key={title}><Image src={picture} alt={alt} sizes="(max-width: 900px) 92vw, 560px" data-tall={tall || undefined} /><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ul>
      </div></section>

      <section className="band band-white"><div className="wrap faq">
        <h2>Private and safe.</h2>
        <div className="story-prose">
          <p>There are no ads. Children log in with a username and PIN that a parent makes, so they never need an email address. The account belongs to the parent.</p>
          <p>SunSharp is designed and built by <a href="https://netixsolutions.com" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">Netix Solutions, LLC</a>.</p>
        </div>
      </div></section>

      <Dusk title="Come and try it." cta={offer.cta} offer={offer.short} />
    </main>
  </>;
}
