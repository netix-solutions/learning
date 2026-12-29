"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { buyRacePart, getMyRaceCar, saveRaceLook, winRaceCup } from "@/app/actions/race";
import { ActivityTracker } from "@/components/ActivityTracker";
import { AudioControls } from "@/components/AudioControls";
import { MusicSwitch } from "@/components/MusicSwitch";
import { CupPicker } from "@/components/race/CupPicker";
import { Garage } from "@/components/race/Garage";
import { RacePicture } from "@/components/race/RacePicture";
import { RaceResult, type Result } from "@/components/race/RaceResult";
import { Icon } from "@/components/ui/Icon";
import { TimeUp } from "@/components/world/TimeUp";
import { useWorldTime } from "@/components/world/useWorldTime";
import { WalkPad } from "@/components/world/WalkPad";
import { cannons } from "@/lib/particles";
import { CUPS, FIRST_LOOK, LAPS, ordinal, paidLook, priceOf, RACERS, readLook, type RaceGarage, type RaceLook } from "@/lib/race/parts";
import type { Race } from "@/lib/race/run";
import type { RaceMode, RaceStatus } from "@/lib/race/speedway";
import { playSound } from "@/lib/sound";
import { speak } from "@/lib/speech";
import type { Grade } from "@/lib/types";
import { minutes, type WorldTime } from "@/lib/world-time";

const PLACES = ["", "First", "Second", "Third", "Fourth", "Fifth", "Sixth"];
/** The look and the best times also stay in the browser, for a day the garage can't be reached. */
const keep = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Only this visit, then. */ } };
const kept = (key: string): unknown => { try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; } };

/** Sunny Speedway: a race track in My World, with a garage to build the car. */
export function RaceScreen({ studentId, avatar, grade, garage: first, time: atFirst, preview = false }: {
  studentId: string; avatar: string; grade: Grade;
  /** Missing when it could not be read. The free parts still work. */
  garage: RaceGarage | null;
  time: WorldTime | null; preview?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const race = useRef<Race | null>(null);
  const charge = useRef<HTMLButtonElement>(null);
  /** Null while the track is being built, false on a device that can't show it. */
  const [works, setWorks] = useState<boolean | null>(null);
  const [garage, setGarage] = useState(first);
  const [look, setLook] = useState<RaceLook>(first?.look ?? FIRST_LOOK);
  const [mode, setMode] = useState<RaceMode>("drive");
  const [place, setPlace] = useState(RACERS);
  const [lap, setLap] = useState(1);
  const [ready, setReady] = useState(false);
  const [cup, setCup] = useState(0);
  const [picking, setPicking] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [count, setCount] = useState<string | null>(null);
  const [note, setNote] = useState<{ key: number; text: string } | null>(null);
  const [driven, setDriven] = useState(false);
  const [driving, setDriving] = useState(false);
  const listens = grade === "PK" || grade === "K";
  const time = useWorldTime(atFirst, works === true, preview);
  // A race that has begun may be finished, and its result seen.
  const over = time?.left === 0 && (mode === "drive" || mode === "garage");
  const lastMinute = works === true && !!time && time.left > 0 && time.left <= 60;
  /** A child who comes back with no time left sees a picture, not the track itself. */
  const [entered, setEntered] = useState(!over);
  if (!over && !entered) setEntered(true);
  const [start] = useState({ look: first?.look ?? null, owned: first?.owned ?? [], saves: !!first && !preview });
  const cupNow = useRef(0);
  const won = useRef(first?.cup ?? 0);
  const [cups, setCups] = useState(first?.cup ?? 0);

  const tell = useCallback((text: string, aloud = false) => {
    setNote((last) => ({ key: (last?.key ?? 0) + 1, text }));
    if (aloud && !preview) speak(`race-${text}`, text);
  }, [preview]);
  const steer = useCallback((x: number, y: number) => {
    race.current?.steer(x, y);
    const on = x !== 0 || y !== 0;
    setDriving(on);
    if (on) setDriven(true);
  }, []);
  const boost = useCallback(() => { race.current?.boost(); }, []);

  useEffect(() => {
    if (!entered) return;
    let left = false;
    const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const wear = start.look ?? readLook(kept(`sunsharp-race-look-${studentId}`));
    const status = ({ mode, place, lap, charge: full }: RaceStatus) => {
      setMode(mode);
      setPlace(place);
      setLap(lap);
      setReady(full >= 1);
      charge.current?.style.setProperty("--charge", full.toFixed(2));
    };
    let counting: ReturnType<typeof setTimeout>;
    import("@/lib/race/run").then(({ openRace }) => {
      if (left || !host.current) return;
      setLook(wear);
      race.current = openRace(host.current, {
        avatar, look: wear, owned: start.owned,
        onStatus: (now) => { if (!left) status(now); },
        onReady: (ok) => { if (left) return; setWorks(ok); if (ok) tell(mouse ? "Hold the up arrow to drive!" : "Push the round pad up to drive!", listens); },
        onEvent: (event) => {
          if (left) return;
          clearTimeout(counting);
          if (event.type === "count") setCount(String(event.left));
          if (event.type === "go") { setCount("Go!"); counting = setTimeout(() => setCount(null), 900); }
          if (event.type === "lap") tell(event.lap === LAPS ? "Last lap!" : `Lap ${event.lap}`, listens);
          if (event.type === "jump" && event.seconds > 0.8) tell(event.seconds > 1.3 ? "Super jump!" : "Big jump!");
          if (event.type === "finish") {
            const key = `sunsharp-race-best-${studentId}-${cupNow.current}`;
            const best = Number(kept(key)) || Infinity;
            if (event.seconds < best) keep(key, event.seconds);
            const champion = event.place === 1;
            const opened = champion && won.current === cupNow.current;
            if (opened) {
              won.current++;
              setCups(won.current);
              if (start.saves) void winRaceCup(won.current).catch(() => {});
            }
            setResult({ place: event.place, seconds: event.seconds, best: event.seconds < best, cup: cupNow.current, opened: opened && won.current < CUPS.length });
            if (event.place <= 3) cannons(champion ? 120 : 60);
            if (listens && !preview) speak("race-result", champion ? "You won! First place!" : `${PLACES[event.place]} place!`);
          }
        },
      });
    }).catch(() => { if (!left) setWorks(false); });
    return () => { left = true; clearTimeout(counting); race.current?.close(); race.current = null; };
  }, [studentId, avatar, listens, preview, start, tell, entered]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.code !== "Space" || (event.target as Element | null)?.closest?.("button, a, input, dialog")) return;
      event.preventDefault();
      if (!event.repeat) boost();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [boost]);
  useEffect(() => { race.current?.hold(over); }, [over, works]);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), note.text.includes("to drive") ? 7000 : 2400);
    return () => clearTimeout(timer);
  }, [note]);
  useEffect(() => {
    if (!lastMinute) return;
    const timer = setTimeout(() => tell("One more minute to play!", listens));
    return () => clearTimeout(timer);
  }, [lastMinute, listens, tell]);

  function show(next: RaceLook) { setLook(next); race.current?.dress(next); }
  function openGarage() { setResult(null); setMode("garage"); race.current?.garage(); playSound("gate"); }
  /** Anything only tried on goes back on its shelf. */
  function leaveGarage() {
    show(paidLook(look, garage?.owned ?? [], garage?.look));
    drive();
  }
  function drive() { setResult(null); setCount(null); setMode("drive"); race.current?.free(); }
  /** Keeps the look. When that is refused, the car goes back to what the garage really holds. */
  async function save(next: RaceLook) {
    if (preview) return;
    try { await saveRaceLook(next); } catch {
      const real = await getMyRaceCar().catch(() => null);
      if (!real) return;
      setGarage(real);
      show(real.look);
      race.current?.tune(real.owned);
      keep(`sunsharp-race-look-${studentId}`, real.look);
    }
  }
  async function wear(next: RaceLook) {
    keep(`sunsharp-race-look-${studentId}`, next);
    if (!garage) return;
    setGarage({ ...garage, look: next });
    await save(next);
  }
  async function buy(part: string, next: RaceLook | null) {
    if (!garage) return;
    let after: RaceGarage = preview ? { ...garage, balance: garage.balance - priceOf(part), owned: [...garage.owned, part] } : await buyRacePart(part);
    if (next) { next = paidLook(next, after.owned, after.look); after = { ...after, look: next }; show(next); keep(`sunsharp-race-look-${studentId}`, next); void save(next); }
    setGarage(after);
    race.current?.tune(after.owned);
    playSound("chest");
    cannons(70);
  }
  function line(next: number) {
    setPicking(false); setResult(null); setCup(next); setNote(null); setPlace(RACERS); setLap(1); setMode("grid");
    cupNow.current = next;
    race.current?.line(next);
  }
  const askRace = () => { if (cups > 0) setPicking(true); else line(0); };

  const racing = mode === "grid" || mode === "race";
  const clock = time && !over && !racing && <p className="world-time" data-last={lastMinute || undefined}><Icon name="clock" size={18} /><span className="sr-only">Time to play: </span>{time.left > 60 ? minutes(time.left) : time.left === 60 ? "1:00" : `0:${String(time.left).padStart(2, "0")}`}</p>;
  return <main data-grade={grade} className="app-screen world-screen race-screen" data-mode={mode} data-over={over || undefined} data-walking={(driving && mode === "drive") || undefined}>
    {!preview && !over && <ActivityTracker />}
    <h1 className="sr-only">Sunny Speedway</h1>
    {works !== true && <div className="world-still" aria-hidden="true"><RacePicture id="track" /></div>}
    <div ref={host} className="park world-play" role="application" aria-label="Race track. Use the arrow keys to drive and the space bar for turbo." tabIndex={works ? 0 : undefined} inert={over} />
    <header className="world-top">
      {racing
        ? <button type="button" onClick={drive} aria-label="Stop the race" title="Stop the race" className="practice-tool"><Icon name="close" size={26} /></button>
        : <Link href={preview ? "/world-preview" : "/world"} aria-label="Back to my world" title="Back to my world" className="practice-tool"><Icon name="left" size={26} /></Link>}
      {racing
        ? <div className="world-name race-hud"><p><strong>{ordinal(place)}</strong><span className="sr-only"> place</span></p><p>Lap {lap} of {LAPS}</p></div>
        : <div className="world-name"><p aria-hidden="true">{mode === "garage" ? "My garage" : "Sunny Speedway"}</p>{clock}</div>}
      <div className="world-sound"><MusicSwitch /><AudioControls /></div>
    </header>
    <div role="status" className="world-note-place">
      {over ? null : works === null ? <p className="world-note">Opening Sunny Speedway…</p>
        : works === false ? <p className="world-note">This device can’t show the 3D race track. Your world and your toys are still there.</p>
        : note && mode !== "garage" && mode !== "done" && <p key={note.key} className="world-note is-passing">{note.text}</p>}
    </div>
    {count && racing && <p key={count} className="race-count" aria-live="assertive">{count}</p>}
    {works && !over && mode !== "garage" && mode !== "done" && !picking && <>
      <WalkPad onSteer={steer} show={!driven} />
      {(driving || racing) && <button ref={charge} type="button" className="race-turbo" data-ready={ready || undefined} data-silent-click onPointerDown={(event) => { event.preventDefault(); boost(); }} onClick={(event) => { if (!event.detail) boost(); }} onContextMenu={(event) => event.preventDefault()}><Icon name="bolt" size={34} /><span>Turbo</span></button>}
    </>}
    {over ? <TimeUp time={time} listens={listens} silent={preview} />
      : works && mode === "drive" ? <nav className="world-dock" aria-label="Race track">
        <button type="button" onClick={openGarage} className="world-door"><span className="world-door-picture"><RacePicture id="garage" /></span><span>Garage</span></button>
        <button type="button" onClick={askRace} className="world-go"><span className="race-go-place">{CUPS[Math.min(cups, CUPS.length - 1)].name}</span><strong>Race <Icon name="right" size={24} /></strong></button>
      </nav>
      : works && mode === "garage" ? <Garage garage={garage} look={look} onTry={show} onWear={wear} onBuy={buy} onClose={leaveGarage} />
      : result && mode === "done" && <RaceResult result={result} out={time?.left === 0} onAgain={() => line(cup)} onNext={() => line(cup + 1)} onGarage={openGarage} onDrive={drive} />}
    {picking && <CupPicker won={cups} onPick={line} onClose={() => setPicking(false)} />}
  </main>;
}
