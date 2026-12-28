import Link from "next/link";
import type { ReactNode } from "react";
import { AvatarChanger } from "@/components/AvatarChanger";
import { RecordedNarration } from "@/components/LessonNarration";
import { SpeakButton } from "@/components/SpeakButton";
import { SubjectArt } from "@/components/ui/Art";
import { Icon } from "@/components/ui/Icon";
import { SunBuddy } from "@/components/ui/SunBuddy";
import { LandPicture } from "@/components/world/LandPicture";
import { LANDS, placeAt } from "@/lib/journey";
import { HOME_NARRATION } from "@/lib/home-narration";
import type { Subject } from "@/lib/types";

const GUIDE = "Hi! Tap the big sun to play. Tap the blocks for numbers and shapes. Tap A B C for letters and sounds. Tap the bottles for animals and nature. The books have stories. And the last picture is your own world to play in.";
const TILES: Record<string, { name: string; art: ReactNode }> = {
  math: { name: "Numbers", art: <SubjectArt subject="math" className="prek-door-art" /> },
  reading: { name: "Letters", art: <span className="prek-blocks" aria-hidden="true"><b>A</b><b>B</b><b>C</b></span> },
  science: { name: "Nature", art: <SubjectArt subject="science" className="prek-door-art" /> },
};

/** Home for children who can't read: every door is a picture, and every picture can say what it is. */
export function PreKHome({ name, avatar, subjects, steps }: { name: string; avatar?: string; subjects: Subject[]; steps: number }) {
  return <main data-grade="PK" className="app-screen grade-home kid-page prek-home">
    <div className="prek-board">
      <section className="home-greeting">
        {avatar && <AvatarChanger avatar={avatar} className="home-greeting-avatar" />}
        <h1 className="min-w-0 flex-1">Hi, {name}!</h1>
        <SpeakButton id="prek-guide" text={GUIDE} label="Hear what everything does" className="prek-guide" />
      </section>
      <Link href="/practice/daily" className="prek-play" aria-label="Play" data-flood>
        <span className="prek-play-sun" data-flood-art><SunBuddy watch sizes="(max-width: 700px) 320px, 480px" className="h-full w-full" /></span>
        <span className="prek-play-word"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.6v14.8a1.4 1.4 0 0 0 2.1 1.2l12-7.4a1.4 1.4 0 0 0 0-2.4l-12-7.4A1.4 1.4 0 0 0 7 4.6Z" fill="currentColor" /></svg>Play</span>
      </Link>
      <div className="prek-tiles">
        {subjects.filter((s) => TILES[s.id]).map((s) => <article key={s.id} className={`prek-door subject-${s.id}`} data-flood-color>
          <Link href={`/practice/${s.id}`} data-flood>{TILES[s.id].art}<h2>{TILES[s.id].name}</h2></Link>
          <RecordedNarration id={`home:${s.id}`} text={HOME_NARRATION[`home:${s.id}`]} label={`Hear about ${TILES[s.id].name.toLowerCase()}`} className="prek-door-voice" />
        </article>)}
      </div>
      <nav className="prek-more" aria-label="More to do">
        <Link href="/reading"><SubjectArt subject="reading" className="prek-more-art" /><span>Stories</span></Link>
        <Link href="/learn"><span className="prek-more-icon"><Icon name="bulb" size={40} /></span><span>Learn</span></Link>
        <Link href="/world"><span className="prek-more-world"><LandPicture id={LANDS[placeAt(steps).land].id} sizes="96px" /></span><span>My world</span></Link>
      </nav>
    </div>
  </main>;
}
