import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionProfile } from '@/lib/auth';
import { isBillingOn } from '@/lib/settings';
import { FrontStage } from '@/components/marketing/FrontStage';
import { LandTrail } from '@/components/marketing/LandTrail';
import { ScenePicture } from '@/components/marketing/ScenePicture';
import { Icon } from '@/components/ui/Icon';
import { SubjectArt } from '@/components/ui/Art';
import parkWide from '@/assets/world/park-wide.webp';
import parkTall from '@/assets/world/park-tall.webp';
import frontWide from '@/assets/world/front-wide.webp';
import frontTall from '@/assets/world/front-tall.webp';
import trainsWide from '@/assets/world/trains-wide.webp';
import trainsTall from '@/assets/world/trains-tall.webp';
import beachWide from '@/assets/world/beach-wide.webp';
import beachTall from '@/assets/world/beach-tall.webp';
import dinosWide from '@/assets/world/dinos-wide.webp';
import dinosTall from '@/assets/world/dinos-tall.webp';
import candyWide from '@/assets/world/candy-wide.webp';
import candyTall from '@/assets/world/candy-tall.webp';
import snowWide from '@/assets/world/snow-wide.webp';
import snowTall from '@/assets/world/snow-tall.webp';
import spaceWide from '@/assets/world/space-wide.webp';
import spaceTall from '@/assets/world/space-tall.webp';
import toysWide from '@/assets/world/toys-wide.webp';
import toysTall from '@/assets/world/toys-tall.webp';
import duskWide from '@/assets/world/dusk-wide.webp';
import duskTall from '@/assets/world/dusk-tall.webp';
import miss from '@/assets/world/miss.webp';
import lessonStep from '@/assets/world/lesson.webp';
import fixed from '@/assets/world/fixed.webp';
import { TRIAL_DAYS, BASE_PRICE_CENTS, EXTRA_PRICE_CENTS, formatCents } from '@/lib/billing';

const description = 'Math, reading and science practice for Pre-K to grade 5, inside a 3D world. Right answers move your child through seven lands, and parents see what’s clicking.';
export const metadata: Metadata = {
  title: 'SunSharp — A little practice. A big adventure.', description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'SunSharp', title: 'SunSharp — A little practice. A big adventure.', description, url: '/' },
  twitter: { card: 'summary_large_image', title: 'SunSharp — A little practice. A big adventure.', description },
};
const subjects = [
  ['math', 'Math', 'Numbers, shapes, problem solving'], ['reading', 'Reading', 'Sounds, words, stories'], ['science', 'Science', 'Living things, Earth, matter'],
  ['geography', 'Geography', 'Maps and places'], ['history', 'History', 'People and the past'], ['civics', 'Civics', 'Rules and communities'], ['economics', 'Economics', 'Saving, spending, trading'],
];
const lands = [[parkWide, parkTall], [trainsWide, trainsTall], [beachWide, beachTall], [dinosWide, dinosTall], [candyWide, candyTall], [snowWide, snowTall], [spaceWide, spaceTall]];
const lesson = [
  { picture: miss, alt: 'A practice screen: 11 times 2, answered 24, with the message “Not quite yet. Let’s figure it out.”', title: 'They miss one.', copy: 'SunSharp says “Not quite yet” and offers to show how it works.' },
  { picture: lessonStep, alt: 'A short lesson showing 10 groups of 2 as dots, then 1 more group', title: 'They see why.', copy: 'A short lesson breaks that question into steps, with pictures and a voice to read it aloud.' },
  { picture: fixed, alt: 'The same question answered 22, with the message “You fixed it!”', title: 'They fix it, and move on.', copy: 'Working out a miss is a step on the trail, the same as getting it right first time.' },
];
const progress = [
  { skill: 'Addition', subject: 'Math', id: 'math', status: 'Going well', width: 88 },
  { skill: 'Story details', subject: 'Reading', id: 'reading', status: 'Keep building', width: 61 },
  { skill: 'Fractions', subject: 'Math', id: 'math', status: 'Try with help', width: 34 },
];

export default async function Home() {
  const { profile } = await getSessionProfile();
  if (profile) redirect(profile.role === 'parent' ? '/parent' : '/home');
  const billingOn = await isBillingOn();
  const cta = billingOn ? `Start ${TRIAL_DAYS}-day free trial` : 'Create a free family account';
  const offer = billingOn ? `${TRIAL_DAYS} days free, then ${formatCents(BASE_PRICE_CENTS)}/month for your first child. ${formatCents(EXTRA_PRICE_CENTS)}/month per additional child.` : 'Free for a limited time. No credit card needed.';
  const faqs = [
    { q: 'Who is SunSharp for?', a: 'SunSharp is designed for children in Pre-K through fifth grade. A parent chooses each child’s grade, and children practice grade-level skills in math, reading, science, and more.' },
    { q: 'Do kids and parents use the same login?', a: 'No. Parents use an email and password to manage the family and see progress. Kids use the username and PIN their parent creates to open their own practice and world.' },
    { q: 'What if my child gets an answer wrong?', a: 'Trying is part of learning. Children can use hints and explanations, explore a related lesson, and keep practicing. A miss they work out counts too, for half as much as getting it right the first time.' },
    { q: 'Can we use it on an iPad or phone?', a: 'Yes. SunSharp works in the browser on tablets, phones, and laptops. You can also add it to your home screen for an app-like experience. An internet connection is recommended for the full experience.' },
    { q: 'How much does it cost?', a: billingOn ? `${offer} The whole 3D world and the parent dashboard are included. See Pricing for the family plan and subscription details.` : 'SunSharp is free for a limited time, with no credit card required. You can explore the subjects, the 3D world, and the parent dashboard. See Pricing for details.' },
    { q: 'Are there ads or things kids need to pay for?', a: 'There are no ads. Kids open new lands and toys by practicing. Parents manage the family account and any subscription; children do not need a payment card.' },
  ];
  return <main>
    <FrontStage cta={cta} picture={<ScenePicture first wide={frontWide} tall={frontTall} />}>
      <h1 id="landing-title">A little practice. <span>A big adventure.</span></h1>
      <p>Real math, reading and science for <span>Pre-K</span> to grade 5. Right answers move your child’s toy through a 3D world.</p>
      <Link href="/signup" className="cta">{cta}<Icon name="right" size={24} /></Link>
    </FrontStage>

    <LandTrail pictures={lands.map(([wide, tall]) => <ScenePicture key={wide.src} wide={wide} tall={tall} />)}>
      <h2 id="lands-heading">One trail through seven lands.</h2>
      <p>In grade 2, a chest takes about 9 right answers and a new land about 36. The next land waits until most answers are right the first time.</p>
    </LandTrail>

    <div data-silent-click>
      <section className="band band-white" aria-labelledby="lesson-heading"><div className="wrap">
        <h2 id="lesson-heading">A wrong answer turns into a lesson.</h2>
        <ol className="lesson-story">{lesson.map(({ picture, alt, title, copy }) => <li key={title}><Image src={picture} alt={alt} sizes="(max-width: 700px) 70vw, 340px" /><h3>{title}</h3><p>{copy}</p></li>)}</ol>
      </div></section>

      <section className="band" aria-labelledby="subjects-heading"><div className="wrap">
        <h2 id="subjects-heading">Seven subjects, starting at your child’s grade.</h2>
        <ul className="subject-shelf">{subjects.map(([id, name, topics]) => <li key={id} data-subject={id}><SubjectArt subject={id} /><h3>{name}</h3><p>{topics}</p></li>)}</ul>
      </div></section>

      <section className="toy-crowd" aria-labelledby="toys-heading">
        <ScenePicture wide={toysWide} tall={toysTall} alt="Toy characters gathered in Sunny Park: a panda, an astronaut, a wizard, a dragon, a robot and many more" />
        <div className="wrap"><h2 id="toys-heading">Who will they be?</h2><p>Kids pick the toy that walks the trail. Four are free from the start, and 60 more are waiting in the toy shop, for tokens they earn with right answers.</p></div>
      </section>

      <section className="band band-white" aria-labelledby="parents-heading"><div className="wrap parent-split">
        <div>
          <h2 id="parents-heading">You see what’s clicking, and where to help.</h2>
          <ul className="tick-list"><li><Icon name="check" size={24} />Progress by subject and by skill.</li><li><Icon name="check" size={24} />Answers they got alone, kept apart from answers with help.</li><li><Icon name="check" size={24} />Simple ideas for what to practice together next.</li><li><Icon name="check" size={24} />No ads, and nothing for kids to pay for.</li></ul>
          <Link href="/signup" className="cta">{cta}<Icon name="right" size={24} /></Link>
          <p className="offer">{offer}</p>
        </div>
        <div className="parent-preview" aria-label="Illustrative parent dashboard example"><div className="parent-preview-inner">
          <h3>A clearer next step</h3><p className="parent-preview-note">Example of the parent view</p>
          {progress.map(row => <div key={row.skill} className="parent-preview-row" data-subject={row.id}><div><strong>{row.skill}</strong> <span>{row.subject}</span></div><span>{row.status}</span><div className="parent-preview-bar" aria-hidden="true"><div style={{ width: `${row.width}%` }} /></div></div>)}
          <div className="parent-preview-next"><span>Your next practice together</span><strong>Make fractions something they can see.</strong><p>Fold a piece of paper into equal parts. Ask your child to show one half.</p></div>
        </div></div>
      </div></section>

      <section id="how-it-works" className="band" aria-labelledby="start-heading"><div className="wrap">
        <h2 id="start-heading">Playing in a few minutes.</h2>
        <ol className="start-steps"><li><h3>Create the family account</h3><p>You need an email and a password.</p></li><li><h3>Add your child</h3><p>Choose their grade, and give them a username and PIN.</p></li><li><h3>Hand over the tablet</h3><p>Show a code on your phone, and they scan it to log in.</p></li></ol>
        <div className="login-doors"><Link href="/kids"><Icon name="smile" size={44} /><span><strong>Kids log in</strong><span>My username &amp; PIN</span></span><Icon name="right" size={28} /></Link><Link href="/login"><Icon name="user" size={44} /><span><strong>Parents log in</strong><span>My email &amp; password</span></span><Icon name="right" size={28} /></Link></div>
      </div></section>

      <section className="band band-white" aria-labelledby="faq-heading"><div className="wrap faq">
        <div><h2 id="faq-heading">A few things parents ask.</h2><Link href="/pricing" className="cta mt-8">See pricing details<Icon name="right" size={24} /></Link></div>
        <div className="faq-list">{faqs.map(faq => <details key={faq.q}><summary>{faq.q}<Icon name="plus" size={26} /></summary><p>{faq.a}</p></details>)}</div>
      </div></section>

      <section className="dusk" aria-labelledby="final-heading">
        <ScenePicture wide={duskWide} tall={duskTall} />
        <div className="wrap"><h2 id="final-heading">Their trail starts in Sunny Park.</h2><Link href="/signup" className="cta">{cta}<Icon name="right" size={24} /></Link><p className="offer">{offer}</p></div>
      </section>
    </div>
  </main>;
}
