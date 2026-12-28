"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ActivityTracker } from "@/components/ActivityTracker";
import { AudioControls } from "@/components/AudioControls";
import { MusicSwitch } from "@/components/MusicSwitch";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/ui/Icon";
import { FriendShop } from "@/components/world/FriendShop";
import { LandMap } from "@/components/world/LandMap";
import { LandPicture } from "@/components/world/LandPicture";
import { ToyShop } from "@/components/world/ToyShop";
import { TimeUp } from "@/components/world/TimeUp";
import { TrailPips } from "@/components/world/TrailPips";
import { useWorldTime } from "@/components/world/useWorldTime";
import { answersTo, CHEST_EVERY, LAND_STEPS, LANDS, moreAnswers, nextFindWords, placeAt, type Progress } from "@/lib/journey";
import { beginJourney, hereNow, journeyNow, onJourney, setJourney } from "@/lib/park/cues";
import type { World } from "@/lib/park/run";
import { cannons } from "@/lib/particles";
import { playSound } from "@/lib/sound";
import { speak } from "@/lib/speech";
import { picturesAlong, type ToyBook } from "@/lib/toys";
import type { Grade } from "@/lib/types";
import { minutes, type WorldTime } from "@/lib/world-time";

const KEYS: Record<string, [number, number]> = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const WELCOME = "Tap the ground to walk. Tap a gold gem to play!";

/** My World: the lands a child has reached, to walk around and play in. */
export function WorldScreen({ studentId = "preview", progress, avatar, grade, toys, time: atFirst = null, preview = false }: { studentId?: string; progress: Progress; avatar: string; grade: Grade; toys?: ToyBook; time?: WorldTime | null; preview?: boolean }) {
  const { steps } = progress;
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  /** Null while the world is being built, false on a device that can't show it. */
  const [works, setWorks] = useState<boolean | null>(null);
  const [panel, setPanel] = useState<"map" | "toys" | "friends" | null>(null);
  const [me, setMe] = useState(avatar);
  /** Missing when the toys could not be read. */
  const [book, setBook] = useState(toys);
  const [first] = useState(() => (toys ? picturesAlong(toys) : []));
  const [note, setNote] = useState<{ key: number; text: string } | null>(null);
  const own = placeAt(steps).land;
  const here = useSyncExternalStore(onJourney, hereNow, () => own);
  const time = useWorldTime(atFirst, works === true, preview);
  const over = time?.left === 0;
  /** A child who comes back with no time left sees a picture of the land, not the world itself. */
  const [entered, setEntered] = useState(!over);
  if (!over && !entered) setEntered(true);
  const lastMinute = works === true && !!time && time.left > 0 && time.left <= 60;
  const listens = grade === "PK" || grade === "K";

  const tell = useCallback((text: string, aloud = false) => {
    setNote((last) => ({ key: (last?.key ?? 0) + 1, text }));
    if (aloud && !preview) speak(`world-${text}`, text);
  }, [preview]);

  useEffect(() => { beginJourney(studentId, progress, avatar, first); }, [studentId, progress, avatar, first]);
  useEffect(() => {
    if (!entered) return;
    let left = false;
    import("@/lib/park/run").then(({ openPark }) => {
      if (left || !host.current) return;
      world.current = openPark(host.current, {
        onReady: (ok) => { if (left) return; setWorks(ok); if (ok) tell(WELCOME, listens); },
        roam: (event) => {
          if (event.type === "play") tell(event.name, listens);
          if (event.type === "drive") tell(`${event.name}! Tap yourself to hop out.`, listens);
          if (event.type === "found") tell(event.count === event.of ? `You found all ${event.of}!` : `${event.name}! ${event.count} of ${event.of}`, listens);
          if (event.type === "locked") {
            const more = answersTo(journeyNow(), hereNow() * LAND_STEPS + (event.chest + 1) * CHEST_EVERY);
            tell(`${moreAnswers(more)} to open this chest`, listens);
          }
        },
      });
    }).catch(() => { if (!left) setWorks(false); });
    return () => { left = true; world.current?.close(); world.current = null; };
  }, [studentId, steps, avatar, listens, tell, entered]);

  useEffect(() => {
    if (!lastMinute) return;
    const timer = setTimeout(() => tell("One more minute to play!", listens));
    return () => clearTimeout(timer);
  }, [lastMinute, listens, tell]);
  // Playing stops kindly: the world stays in sight behind the way to more time.
  if (over && panel) setPanel(null);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), note.text === WELCOME ? 7000 : 3200);
    return () => clearTimeout(timer);
  }, [note]);

  // Arrow keys walk and turn.
  useEffect(() => {
    if (panel || over) return;
    const held = new Set<string>();
    const steer = () => { let x = 0; let y = 0; held.forEach((key) => { x += KEYS[key][0]; y += KEYS[key][1]; }); world.current?.drive(x, y); };
    const down = (event: KeyboardEvent) => { if (!KEYS[event.key] || event.repeat) return; event.preventDefault(); held.add(event.key); steer(); };
    const up = (event: KeyboardEvent) => { if (held.delete(event.key)) steer(); };
    const rest = () => { held.clear(); steer(); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", rest);
    return () => { rest(); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", rest); };
  }, [panel, over]);

  function visit(land: number) {
    setPanel(null);
    if (land === here || !world.current) return;
    playSound("gate");
    void world.current.visit(land).then(() => tell(LANDS[land].name, listens));
  }
  function become(next: string, name: string, bought: boolean) {
    setMe(next);
    setJourney({ avatar: next });
    setPanel(null);
    playSound(bought ? "chest" : "hop");
    if (bought) cannons(80);
    tell(`You are ${name} now!`, listens);
  }

  function keep(next: ToyBook) {
    setBook(next);
    setJourney({ friends: picturesAlong(next) });
  }
  function meet(name: string) {
    setPanel(null);
    playSound("chest");
    cannons(80);
    tell(`${name} is your friend now!`, listens);
  }

  const along = book?.along.flatMap((id) => book.catalog.find((friend) => friend.id === id) ?? []) ?? [];
  const land = LANDS[here];
  return <main data-grade={grade} className="app-screen world-screen" data-works={works ?? undefined} data-over={over || undefined}>
    {!preview && !over && <ActivityTracker />}
    <h1 className="sr-only">My world: {land.name}</h1>
    {works !== true && <div className="world-still" aria-hidden="true"><LandPicture id={LANDS[own].id} sizes="100vw" /></div>}
    <div ref={host} className="park world-play" role="application" aria-label={`${land.name}. Use the arrow keys to walk, or tap where to go.`} tabIndex={works ? 0 : undefined} inert={over} />
    <header className="world-top">
      <Link href="/home" aria-label="Home" title="Home" className="practice-tool"><Icon name="home" size={26} /></Link>
      <div className="world-name">
        <p aria-hidden="true">{land.name}</p>
        {time && !over && <p className="world-time" data-last={lastMinute || undefined}><Icon name="clock" size={18} /><span className="sr-only">Time to play: </span>{time.left > 60 ? minutes(time.left) : time.left === 60 ? "1:00" : `0:${String(time.left).padStart(2, "0")}`}</p>}
      </div>
      <div className="world-sound"><MusicSwitch /><AudioControls /></div>
    </header>
    <div role="status" className="world-note-place">
      {over ? null : works === null ? <p className="world-note">Opening {LANDS[own].name}…</p>
        : works === false ? <p className="world-note">This device can’t show the 3D world, but your map and toys are here.</p>
        : note && <p key={note.key} className="world-note is-passing">{note.text}</p>}
    </div>
    {over ? <TimeUp time={time} listens={listens} silent={preview} /> : <nav className="world-dock" aria-label="My world">
      <button type="button" onClick={() => setPanel("map")} className="world-door"><span className="world-door-picture"><LandPicture id={land.id} sizes="80px" /></span><span>Map</span></button>
      <Link href="/practice/daily" className="world-go" aria-label={`Practice. ${nextFindWords(progress)}`}>
        <TrailPips progress={progress} />
        <strong>Practice <Icon name="right" size={24} /></strong>
      </Link>
      <button type="button" onClick={() => setPanel("toys")} className="world-door"><span className="world-door-picture"><Avatar id={me} /></span><span>Toys</span></button>
      {book && <button type="button" onClick={() => setPanel("friends")} className="world-door"><span className="world-door-picture">{along.length ? <Avatar id={along[along.length - 1].image} /> : <Icon name="plus" size={30} />}</span><span>Friends</span></button>}
    </nav>}
    {panel === "map" && <LandMap progress={progress} here={here} onVisit={visit} onClose={() => setPanel(null)} />}
    {panel === "toys" && <ToyShop avatar={me} book={book} preview={preview} onBook={keep} onBecome={become} onClose={() => setPanel(null)} />}
    {panel === "friends" && book && <FriendShop avatar={me} book={book} preview={preview} onBook={keep} onMeet={(friend) => meet(friend.name)} onClose={() => setPanel(null)} />}
  </main>;
}
