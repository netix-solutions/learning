import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionProfile } from '@/lib/auth';
import { isBillingOn } from '@/lib/settings';
import { Dusk } from '@/components/marketing/Dusk';
import { FrontStage } from '@/components/marketing/FrontStage';
import { GradePicker } from '@/components/marketing/GradePicker';
import { FreeCard, PriceCalculator } from '@/components/marketing/PriceCalculator';
import { MarketingNav } from '@/components/marketing/MarketingNav';
import { offerFor } from '@/components/marketing/offer';
import { ParentViews } from '@/components/marketing/ParentViews';
import { ScenePicture } from '@/components/marketing/ScenePicture';
import { Icon } from '@/components/ui/Icon';
import frontWide from '@/assets/world/front-wide.webp';
import frontTall from '@/assets/world/front-tall.webp';
import park from '@/assets/world/park.webp';
import trains from '@/assets/world/trains.webp';
import beach from '@/assets/world/beach.webp';
import dinos from '@/assets/world/dinos.webp';
import candy from '@/assets/world/candy.webp';
import snow from '@/assets/world/snow.webp';
import space from '@/assets/world/space.webp';
import quiz from '@/assets/world/quiz.webp';
import planPhone from '@/assets/world/plan-phone.webp';
import miss from '@/assets/world/miss.webp';
import lessonStep from '@/assets/world/lesson.webp';
import fixed from '@/assets/world/fixed.webp';
import playTime from '@/assets/world/play-time.webp';
import playGate from '@/assets/world/play-gate.webp';
import playShop from '@/assets/world/play-shop.webp';

const title = 'SunSharp — Screen time that teaches';
const description = 'Math, reading and science practice for Pre-K to grade 5. Wrong answers turn into short lessons, playtime is earned by practicing, and parents see what to help with.';
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'SunSharp', title, description, url: '/' },
  twitter: { card: 'summary_large_image', title, description },
};
const lands = [
  { name: 'Sunny Park', copy: 'Ride the Ferris wheel, or float off in a balloon.', picture: park, alt: 'A fox and a bunny toy in a park with a Ferris wheel' },
  { name: 'Railway Junction', copy: 'Steam engines, a turntable and trains to drive.', picture: trains, alt: 'Toys beside a steam train at a station' },
  { name: 'Sandy Shore', copy: 'A pirate ship, a lighthouse and a water slide.', picture: beach, alt: 'A pirate toy and a turtle on a beach' },
  { name: 'Dinosaur Valley', copy: 'Dig for bones by a smoking volcano.', picture: dinos, alt: 'Toys in front of a volcano and a long-necked dinosaur' },
  { name: 'Sweet Town', copy: 'A gingerbread house and spinning teacups.', picture: candy, alt: 'Toys by a gingerbread house and giant lollipops' },
  { name: 'Snowy Peaks', copy: 'Igloos, a chairlift and a sleigh ride.', picture: snow, alt: 'A penguin and a yeti toy by an igloo' },
  { name: 'Star Station', copy: 'Launch the rocket and bounce on the moon.', picture: space, alt: 'Astronaut toys beside a rocket on a purple moon' },
];
const lesson = [
  { picture: miss, alt: 'A practice screen: 11 times 2, answered 24, with the message “Not quite yet. Let’s figure it out.”', title: 'They miss one.', copy: 'SunSharp says “Not quite yet” and offers to show how it works.' },
  { picture: lessonStep, alt: 'A short lesson showing 10 groups of 2 as dots, then 1 more group', title: 'They see why.', copy: 'A short lesson breaks that question into steps, with pictures and a voice to read it aloud.' },
  { picture: fixed, alt: 'The same question answered 22, with the message “You fixed it!”', title: 'They fix it, and move on.', copy: 'Then comes the same question again. That skill returns a few questions later, to see if it stuck.' },
];
const play = [
  { picture: playTime, alt: 'The 3D park with a clock showing 5 minutes to play', title: 'Playtime runs out. Practice brings it back.', copy: 'Each practice round adds five minutes in the 3D world. When the time is up, another round is the way back in.' },
  { picture: playGate, alt: 'The map of seven lands, three open and the next one waiting for “6 of 8 first try”', title: 'New lands wait until they’re ready.', copy: 'From kindergarten up, the next land asks for right answers on the first try. If your child gets stuck, more practice opens it too.' },
  { picture: playShop, alt: 'The toy shop, with characters priced in tokens', title: 'Toys are earned.', copy: 'Tokens come from working through questions and lessons. Kids save them for new characters, and for friends to bring along.' },
];

export default async function Home() {
  const { profile } = await getSessionProfile();
  if (profile) redirect(profile.role === 'parent' ? '/parent' : '/home');
  const billingOn = await isBillingOn();
  const offer = offerFor(billingOn);
  const faqs = [
    ...offer.faqs,
    { q: 'Who is SunSharp for?', a: 'Children in Pre-K to grade 5. You choose each child’s grade, and they practice math, reading and science at that level. From kindergarten up there is also geography, history, civics and economics.' },
    { q: 'Will my child just play the whole time?', a: 'No. Time in the 3D world is limited to a few minutes. When it runs out, a practice round adds five more. Practice itself has no limit.' },
    { q: 'Does it follow what schools teach?', a: 'The grade goals are written in plain language and follow Florida’s B.E.S.T. standards for math and English language arts. Your dashboard shows them for each child.' },
    { q: 'What do we need to use it?', a: 'A tablet, phone or computer with a web browser and an internet connection. You can add SunSharp to your home screen so it opens like an app.' },
    { q: 'Is it safe for my child?', a: 'There are no ads. Children log in with a username and PIN that you make, so they never need an email address, and nothing inside asks them to pay.' },
  ];
  return <>
    <MarketingNav />
    <main data-silent-click>
      <section className="lead" aria-labelledby="landing-title"><div className="wrap">
        <div className="lead-words">
          <h1 id="landing-title">Screen time that teaches.</h1>
          <p>Math, reading and science for <span>Pre-K</span> to grade 5. Kids practice at their grade level, learn from their mistakes, and earn time to play in a 3D world.</p>
          <Link href="/signup" className="cta">{offer.cta}<Icon name="right" size={24} /></Link>
          <p className="lead-offer">{offer.short}</p>
        </div>
        <div className="lead-screens">
          <figure><Image src={quiz} preload alt="A practice question on a tablet: which fraction is the largest, with a bar for each one" sizes="(max-width: 960px) 88vw, 640px" /><figcaption>What they see</figcaption></figure>
          <figure><Image src={planPhone} preload alt="The parent dashboard on a phone, suggesting to practice comparing fractions" sizes="(max-width: 960px) 34vw, 230px" /><figcaption>What you see</figcaption></figure>
        </div>
      </div></section>

      <section className="band" aria-labelledby="grades-heading"><div className="wrap">
        <div className="band-head"><h2 id="grades-heading">See what they’ll learn this year.</h2><p>There are more than 18,000 questions, read aloud for early readers. Pick a grade and try one.</p></div>
        <GradePicker />
      </div></section>

      <section className="band band-white" aria-labelledby="lesson-heading"><div className="wrap">
        <div className="band-head"><h2 id="lesson-heading">A wrong answer turns into a lesson.</h2></div>
        <ol className="lesson-story">{lesson.map(({ picture, alt, title, copy }) => <li key={title}><Image src={picture} alt={alt} sizes="(max-width: 700px) 70vw, 340px" /><h3>{title}</h3><p>{copy}</p></li>)}</ol>
      </div></section>

      <section className="band" aria-labelledby="play-heading"><div className="wrap">
        <div className="band-head"><h2 id="play-heading">The 3D world is the reward. Learning is how they get there.</h2></div>
        <ul className="play-rules">{play.map(({ picture, alt, title, copy }) => <li key={title}><Image src={picture} alt={alt} sizes="(max-width: 960px) 92vw, 390px" /><h3>{title}</h3><p>{copy}</p></li>)}</ul>
      </div></section>

      <section className="views-band" aria-labelledby="parents-heading"><div className="wrap">
        <div className="band-head"><h2 id="parents-heading">You always know what to help with.</h2><p>Open your dashboard on your phone or computer. Set goals for days and minutes, and we’ll email you when they’re met.</p></div>
        <ParentViews />
      </div></section>

      <FrontStage cta={offer.cta} picture={<ScenePicture wide={frontWide} tall={frontTall} />}>
        <h2 id="try-heading">Try it the way they do.</h2>
        <p>Answer three questions and open a chest. Then take a walk around.</p>
      </FrontStage>

      <section className="band band-white" aria-labelledby="lands-heading"><div className="wrap">
        <div className="band-head"><h2 id="lands-heading">Seven lands to look forward to.</h2></div>
        <ul className="land-wall">{lands.map(land => <li key={land.name}><Image src={land.picture} alt={land.alt} sizes="(max-width: 700px) 100vw, (max-width: 1240px) 58vw, 700px" /><div><h3>{land.name}</h3><p>{land.copy}</p></div></li>)}</ul>
      </div></section>

      <section id="price" className="price-band" aria-labelledby="price-heading"><div className="wrap price-split">
        <div>
          <h2 id="price-heading">{billingOn ? 'One small price for the whole year.' : 'Free right now.'}</h2>
          <ul className="tick-list"><li><Icon name="check" size={24} />Every subject and every grade</li><li><Icon name="check" size={24} />Lessons after a wrong answer</li><li><Icon name="check" size={24} />The parent dashboard</li><li><Icon name="check" size={24} />The whole 3D world, with music and voices</li><li><Icon name="check" size={24} />No ads</li></ul>
        </div>
        {billingOn ? <PriceCalculator /> : <FreeCard />}
      </div></section>

      <section id="how-it-works" className="band band-white" aria-labelledby="start-heading"><div className="wrap">
        <div className="band-head"><h2 id="start-heading">Set up in a few minutes.</h2></div>
        <ol className="start-steps">
          <li><h3>Create your account</h3><p>{billingOn ? 'Your email, a password, and a card for after the trial.' : 'You need an email and a password.'}</p></li>
          <li><h3>Add your child</h3><p>Choose their grade, and give them a username and PIN.</p></li>
          <li><h3>Hand over the tablet</h3><p>Show a code on your phone, and they scan it to log in.</p></li>
        </ol>
      </div></section>

      <section className="band" aria-labelledby="faq-heading"><div className="wrap faq">
        <h2 id="faq-heading">Questions parents ask.</h2>
        <div className="faq-list faq-list-white">{faqs.map(faq => <details key={faq.q}><summary>{faq.q}<Icon name="plus" size={26} /></summary><p>{faq.a}</p></details>)}</div>
      </div></section>

      <Dusk title="Ready when your family is." cta={offer.cta} offer={offer.short} />
    </main>
  </>;
}
