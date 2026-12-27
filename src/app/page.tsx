import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionProfile } from '@/lib/auth';
import { isBillingOn } from '@/lib/settings';
import { MarketingNav } from '@/components/marketing/MarketingNav';
import { PracticeSample } from '@/components/marketing/PracticeSample';
import { RewardWorlds } from '@/components/marketing/RewardWorlds';
import { Icon } from '@/components/ui/Icon';
import { SunBuddy } from '@/components/ui/SunBuddy';
import { SubjectArt, Sun } from '@/components/ui/Art';
import { TRIAL_DAYS, BASE_PRICE_CENTS, EXTRA_PRICE_CENTS, formatCents } from '@/lib/billing';

const description = 'Playful K–5 math, reading and science practice, read-aloud help, four reward worlds, and clear progress insights for parents. Start your family’s SunSharp adventure.';
export const metadata: Metadata = {
  title: 'SunSharp — A little practice. A big adventure.', description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'SunSharp', title: 'SunSharp — A little practice. A big adventure.', description, url: '/' },
  twitter: { card: 'summary_large_image', title: 'SunSharp — A little practice. A big adventure.', description },
};
const subjects = [
  { id: 'math', name: 'Math', title: 'More “I figured it out.”', copy: 'Count, spot patterns, work with shapes, and build toward bigger problems—one idea at a time.', topics: 'Numbers · Shapes · Problem solving' },
  { id: 'reading', name: 'Reading', title: 'A new world in every word.', copy: 'Explore sounds and vocabulary, read short passages, and find the details that bring a story together.', topics: 'Sounds · Words · Comprehension' },
  { id: 'science', name: 'Science', title: 'Let their “why?” lead the way.', copy: 'Investigate living things, matter, Earth, and space through questions that invite a closer look.', topics: 'Living things · Earth · Discovery' },
];
const moreSubjects = [['geography', 'Geography'], ['history', 'History'], ['civics', 'Civics'], ['economics', 'Economics']];
const facts = ['Practice starts at your child’s grade', 'Questions read aloud, a tap away', 'Four reward worlds to build', 'No ads'];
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
    { q: 'Who is SunSharp for?', a: 'SunSharp is designed for children in kindergarten through fifth grade. A parent chooses each child’s grade, and children practice grade-level skills in math, reading, science, and more.' },
    { q: 'Do kids and parents use the same login?', a: 'No. Parents use an email and password to manage the family and see progress. Kids use the username and PIN their parent creates to open their own practice and rewards.' },
    { q: 'What if my child gets an answer wrong?', a: 'Trying is part of learning. Children can use hints and explanations, explore a related lesson, and keep practicing. Practice attempts earn tokens even when an answer needs more work.' },
    { q: 'Can we use it on an iPad or phone?', a: 'Yes. SunSharp works in the browser on tablets, phones, and laptops. You can also add it to your home screen for an app-like experience. An internet connection is recommended for the full experience.' },
    { q: 'How much does it cost?', a: billingOn ? `${offer} All four reward worlds and the parent dashboard are included. See Pricing for the family plan and subscription details.` : 'SunSharp is free for a limited time, with no credit card required. You can explore the subjects, reward worlds, and parent dashboard. See Pricing for details.' },
    { q: 'Are there ads or things kids need to pay for?', a: 'There are no ads. Kids collect reward items with tokens earned through practice and lessons. Parents manage the family account and any subscription; children do not need a payment card.' },
  ];
  return <>
    <MarketingNav />
    <main data-silent-click>
      <section className="hero" aria-labelledby="landing-title">
        <div className="hero-grid wrap">
          <div>
            <h1 id="landing-title" className="headline">A little practice. <br />A big adventure.</h1>
            <p className="hero-lede">Math, reading, and science for kindergarten to grade 5. Kids get something to work toward. Parents get a clearer picture of how they’re doing.</p>
            <div className="hero-actions"><Link href="/signup" className="cta">{cta}<Icon name="right" size={24} /></Link></div>
            <p className="offer">{offer}</p>
          </div>
          <div className="hero-stage" id="try-practice">
            <SunBuddy watch ticklish className="hero-sun" />
            <PracticeSample />
          </div>
        </div>
      </section>

      <div className="facts"><ul className="wrap" aria-label="Included in SunSharp">{facts.map(fact => <li key={fact}><Icon name="check" size={26} />{fact}</li>)}</ul></div>

      <section className="band" aria-labelledby="subjects-heading"><div className="wrap">
        <h2 id="subjects-heading">Big ideas. Little lightbulb moments.</h2>
        <p className="band-lede">Start with a subject they love. Build confidence to explore the next one.</p>
        <div className="subject-panels">{subjects.map(subject => <article key={subject.id} className="subject-panel" data-subject={subject.id}>
          <SubjectArt subject={subject.id} className="subject-panel-art" />
          <h3>{subject.name}</h3><strong>{subject.title}</strong><p>{subject.copy}</p><span className="subject-panel-topics">{subject.topics}</span>
        </article>)}</div>
        <div className="subject-more" aria-label="And more to explore">{moreSubjects.map(([id, name]) => <div key={id} data-subject={id}><SubjectArt subject={id} />{name}</div>)}</div>
      </div></section>

      <section className="band band-ink" aria-labelledby="rewards-heading"><div className="wrap">
        <h2 id="rewards-heading">First, a little practice. Then, a world of their own.</h2>
        <p className="band-lede">Questions earn tokens. Lessons earn tokens, too. Kids choose what to collect and make their favorite world a little more theirs.</p>
        <RewardWorlds />
        <p className="world-effort"><Icon name="check" size={26} />Effort counts. Mistakes earn practice tokens, too.</p>
      </div></section>

      <section className="band band-white" aria-labelledby="parents-heading"><div className="wrap parent-split">
        <div>
          <h2 id="parents-heading">Know what’s clicking. Know where to help.</h2>
          <p className="band-lede">Go beyond “How was practice?” See what your child is working on, where they’re getting comfortable, and which skills could use a little support.</p>
          <ul className="tick-list"><li><Icon name="check" size={24} />A closer look at progress by subject and skill.</li><li><Icon name="check" size={24} />Practice snapshots that separate independent answers from answers with help.</li><li><Icon name="check" size={24} />Simple suggestions for what to practice together next.</li></ul>
          <Link href="/signup" className="cta">Start your family’s journey<Icon name="right" size={24} /></Link>
        </div>
        <div className="parent-preview" aria-label="Illustrative parent dashboard example"><div className="parent-preview-inner">
          <h3>A clearer next step</h3><p className="parent-preview-note">Example of the parent view</p>
          {progress.map(row => <div key={row.skill} className="parent-preview-row" data-subject={row.id}><div><strong>{row.skill}</strong> <span>{row.subject}</span></div><span>{row.status}</span><div className="parent-preview-bar" aria-hidden="true"><div style={{ width: `${row.width}%` }} /></div></div>)}
          <div className="parent-preview-next"><span>Your next practice together</span><strong>Make fractions something they can see.</strong><p>Fold a piece of paper into equal parts. Ask your child to show one half.</p></div>
        </div></div>
      </div></section>

      <section id="how-it-works" className="band" aria-labelledby="start-heading"><div className="wrap">
        <h2 id="start-heading">A simple start for everyone.</h2>
        <ol className="steps"><li><span>1</span><h3>You create the family account.</h3><p>Add your child, choose their grade, and set up a username and PIN.</p></li><li><span>2</span><h3>They practice and collect.</h3><p>Kids open their own space for questions, lessons, and rewards.</p></li><li><span>3</span><h3>You see what comes next.</h3><p>Check their progress and find a small next step to work on together.</p></li></ol>
        <div className="login-doors"><Link href="/kids"><Icon name="smile" size={44} /><span><strong>Kids log in</strong><span>My username &amp; PIN</span></span><Icon name="right" size={28} /></Link><Link href="/login"><Icon name="user" size={44} /><span><strong>Parents log in</strong><span>My email &amp; password</span></span><Icon name="right" size={28} /></Link></div>
      </div></section>

      <section className="band band-white" aria-labelledby="faq-heading"><div className="wrap faq">
        <div><h2 id="faq-heading">A few things parents ask.</h2><Link href="/pricing" className="cta mt-8">See pricing details<Icon name="right" size={24} /></Link></div>
        <div className="faq-list">{faqs.map(faq => <details key={faq.q}><summary>{faq.q}<Icon name="plus" size={26} /></summary><p>{faq.a}</p></details>)}</div>
      </div></section>

      <section className="sunrise band" aria-labelledby="final-heading"><div className="wrap">
        <h2 id="final-heading">Their next discovery starts with a little practice.</h2>
        <p className="band-lede">Make space for learning, imagination, and a world they’re proud to build.</p>
        <Link href="/signup" className="cta">{cta}<Icon name="right" size={24} /></Link>
        <p className="offer">{offer}</p>
      </div><Sun className="sunrise-sun" sway /></section>
    </main>
  </>;
}
