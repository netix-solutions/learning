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
import { offerFor } from '@/components/marketing/offer';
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
import toysWide from '@/assets/world/toys-wide.webp';
import toysTall from '@/assets/world/toys-tall.webp';
import miss from '@/assets/world/miss.webp';
import lessonStep from '@/assets/world/lesson.webp';
import fixed from '@/assets/world/fixed.webp';
import dashboard from '@/assets/world/dashboard.webp';

const title = 'SunSharp — A little practice. A big adventure.';
const description = 'Math, reading and science practice for Pre-K to grade 5, inside a 3D world. Right answers open seven lands to explore, and parents see what’s clicking.';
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
  { picture: fixed, alt: 'The same question answered 22, with the message “You fixed it!”', title: 'They fix it, and move on.', copy: 'A miss they work out still moves them along the trail.' },
];

export default async function Home() {
  const { profile } = await getSessionProfile();
  if (profile) redirect(profile.role === 'parent' ? '/parent' : '/home');
  const billingOn = await isBillingOn();
  const offer = offerFor(billingOn);
  const faqs = [
    ...offer.faqs,
    { q: 'Who is SunSharp for?', a: 'Children in Pre-K to grade 5. You choose each child’s grade, and they practice math, reading and science at that level. From kindergarten up there is also geography, history, civics and economics.' },
    { q: 'What do we need to use it?', a: 'A tablet, phone or computer with a web browser and an internet connection. You can add SunSharp to your home screen so it opens like an app.' },
    { q: 'Is it safe for my child?', a: 'There are no ads. Children log in with a username and PIN that you make, so they never need an email address, and nothing inside asks them to pay.' },
  ];
  return <main>
    <FrontStage cta={offer.cta} picture={<ScenePicture first wide={frontWide} tall={frontTall} />}>
      <h1 id="landing-title">A little practice. <span>A big adventure.</span></h1>
      <p>Math, reading and science for <span>Pre-K</span> to grade 5. Right answers open a 3D world your child can explore.</p>
      <Link href="/signup" className="cta">{offer.cta}<Icon name="right" size={24} /></Link>
      <p className="front-offer">{offer.short}</p>
    </FrontStage>

    <div data-silent-click>
      <section className="band band-white" aria-labelledby="lands-heading"><div className="wrap">
        <div className="band-head"><h2 id="lands-heading">Seven lands to open, one right answer at a time.</h2><p>Practice opens treasure chests, then whole new lands. Each one is full of rides to try and places to walk around.</p></div>
        <ul className="land-wall">{lands.map(land => <li key={land.name}><Image src={land.picture} alt={land.alt} sizes="(max-width: 700px) 100vw, (max-width: 1240px) 58vw, 700px" /><div><h3>{land.name}</h3><p>{land.copy}</p></div></li>)}</ul>
      </div></section>

      <section className="band" aria-labelledby="grades-heading"><div className="wrap">
        <div className="band-head"><h2 id="grades-heading">Practice that fits their grade.</h2><p>More than 18,000 questions, read aloud for early readers. Pick a grade to see what’s inside.</p></div>
        <GradePicker />
      </div></section>

      <section className="band band-white" aria-labelledby="lesson-heading"><div className="wrap">
        <div className="band-head"><h2 id="lesson-heading">A wrong answer turns into a lesson.</h2></div>
        <ol className="lesson-story">{lesson.map(({ picture, alt, title, copy }) => <li key={title}><Image src={picture} alt={alt} sizes="(max-width: 700px) 70vw, 340px" /><h3>{title}</h3><p>{copy}</p></li>)}</ol>
      </div></section>

      <section className="toy-crowd" aria-labelledby="toys-heading">
        <ScenePicture strip wide={toysWide} tall={toysTall} alt="Toy characters gathered in Sunny Park: a panda, an astronaut, a wizard, a dragon, a robot and many more" />
        <div className="wrap"><h2 id="toys-heading">Who will they be?</h2><p>Kids choose a toy to be, and can bring up to three friends along. Some toys are free from the start, and the rest cost tokens, which they earn by practicing.</p></div>
      </section>

      <section className="band band-white" aria-labelledby="parents-heading"><div className="wrap parent-split">
        <div>
          <h2 id="parents-heading">You see what’s clicking, and where to help.</h2>
          <ul className="tick-list"><li><Icon name="check" size={24} />Progress by subject and by skill.</li><li><Icon name="check" size={24} />Answers they got alone, kept apart from answers with help.</li><li><Icon name="check" size={24} />Simple ideas for what to practice together next.</li><li><Icon name="check" size={24} />Goals for days and minutes, with an email when they’re met.</li></ul>
        </div>
        <Image className="parent-shot" src={dashboard} alt="The parent dashboard, showing one child’s week and what to practice next" sizes="(max-width: 960px) 92vw, 640px" />
      </div></section>

      <section id="price" className="price-band" aria-labelledby="price-heading"><div className="wrap price-split">
        <div>
          <h2 id="price-heading">{billingOn ? 'One small price for the whole year.' : 'Free right now.'}</h2>
          <ul className="tick-list"><li><Icon name="check" size={24} />Every subject and every grade</li><li><Icon name="check" size={24} />The whole 3D world, with music and voices</li><li><Icon name="check" size={24} />A login and a place on the trail for each child</li><li><Icon name="check" size={24} />The parent dashboard</li><li><Icon name="check" size={24} />No ads</li></ul>
        </div>
        {billingOn ? <PriceCalculator /> : <FreeCard />}
      </div></section>

      <section id="how-it-works" className="band band-white" aria-labelledby="start-heading"><div className="wrap">
        <div className="band-head"><h2 id="start-heading">Playing in a few minutes.</h2></div>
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

      <Dusk title="Their trail starts in Sunny Park." cta={offer.cta} offer={offer.short} />
    </div>
  </main>;
}
