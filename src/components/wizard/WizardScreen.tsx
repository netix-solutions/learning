"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buyMagic, openWizardTreasure, saveWizardLook } from "@/app/actions/wizard";
import { ActivityTracker } from "@/components/ActivityTracker";
import { AudioControls } from "@/components/AudioControls";
import { MusicSwitch } from "@/components/MusicSwitch";
import { Icon } from "@/components/ui/Icon";
import { MagicMap } from "@/components/wizard/MagicMap";
import { PuzzleDialog } from "@/components/wizard/PuzzleDialog";
import { SpellPicker } from "@/components/wizard/SpellPicker";
import { SpellShop, type ShopTab } from "@/components/wizard/SpellShop";
import { CrystalArt, SpellIcon, WizardPicture } from "@/components/wizard/WizardArt";
import { TimeUp } from "@/components/world/TimeUp";
import { useWorldTime } from "@/components/world/useWorldTime";
import { WalkPad } from "@/components/world/WalkPad";
import { WorldDialog } from "@/components/world/WorldDialog";
import { cannons } from "@/lib/particles";
import { playSound } from "@/lib/sound";
import { speak } from "@/lib/speech";
import type { Grade } from "@/lib/types";
import type { Wizardry } from "@/lib/wizard/run";
import { CHESTS, crystals, FIRST_LOOK, knowsSpell, ownsItem, petOf, priceOf, readLook, readOpened, RINGS, spellOf, SPELLS, STARS, TREASURES, WORLD_NAME, type PuzzleKind, type SpellId, type Treasure, type WizardBook, type WizardLook, type WizardSlot } from "@/lib/wizard/spells";
import type { WizardStatus } from "@/lib/wizard/world";
import { minutes, type WorldTime } from "@/lib/world-time";

/** The look and what is open also stay in the browser, for a day the spell book can't be reached. */
const keep = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Only this visit, then. */ } };
const kept = (key: string): unknown => { try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; } };
const KINDS: PuzzleKind[] = ["pattern", "potion", "scale", "number", "path", "word"];
/** Seconds that a spell from the wandering chest stays. */
const TRIAL = 60;
type Lock = Pick<Treasure, "id" | "kind" | "name" | "locks" | "spell">;
type Prize = { title: string; words: string; spell?: SpellId; crystals?: number };

/** Wizard World: a castle and a village of little wizards, with spells to cast, to buy and to find. */
export function WizardScreen({ studentId, avatar, grade, book: first, time: atFirst, preview = false }: {
  studentId: string; avatar: string; grade: Grade;
  /** Missing when it could not be read. The free spells still work. */
  book: WizardBook | null;
  time: WorldTime | null; preview?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<Wizardry | null>(null);
  const wand = useRef<HTMLButtonElement>(null);
  /** Null while the world is being built, false on a device that can't show it. */
  const [works, setWorks] = useState<boolean | null>(null);
  const [book, setBook] = useState(first);
  const [opened, setOpened] = useState<string[]>(first?.opened ?? []);
  const [look, setLook] = useState<WizardLook>(first?.look ?? FIRST_LOOK);
  const [spell, setSpell] = useState<SpellId>("spark");
  const [trial, setTrial] = useState<SpellId | null>(null);
  const [status, setStatus] = useState<Omit<WizardStatus, "ready">>({ spot: null, flying: false, night: false, riding: false, game: null });
  /** Fallen stars found on this visit. */
  const [stars, setStars] = useState(0);
  const [panel, setPanel] = useState<"spells" | "map" | null>(null);
  const [shop, setShop] = useState<ShopTab | null>(null);
  const [lock, setLock] = useState<Lock | null>(null);
  const [prize, setPrize] = useState<Prize | null>(null);
  const [note, setNote] = useState<{ key: number; text: string; who?: string } | null>(null);
  const [known, setKnown] = useState({ walk: false, cast: false, use: false });
  /** How many locks of a book were opened so far. */
  const [locks, setLocks] = useState<Record<string, number>>({});
  const listens = grade === "PK" || grade === "K";
  const time = useWorldTime(atFirst, works === true && !lock, preview);
  // A puzzle that has begun may be finished, and its prize seen.
  const over = time?.left === 0 && !lock && !prize;
  const lastMinute = works === true && !!time && time.left > 0 && time.left <= 60;
  /** A child who comes back with no time left sees a picture, not the world itself. */
  const [entered, setEntered] = useState(!over);
  if (!over && !entered) setEntered(true);
  const [start] = useState({ look: first?.look ?? null, opened: first?.opened ?? null });
  const online = !!book && !preview;
  const spells = useMemo(() => SPELLS.filter((s) => s.id === trial || knowsSpell(book?.owned ?? [], opened, s)).map(({ id }) => id), [book, opened, trial]);

  const tell = useCallback((text: string, aloud = false, who?: string) => {
    setNote((last) => ({ key: (last?.key ?? 0) + 1, text, who }));
    if (aloud && !preview) speak(`wizard-${text}`, text);
  }, [preview]);
  const climb = useCallback((way: number) => { world.current?.climb(way); }, []);
  const steer = useCallback((x: number, y: number) => { world.current?.steer(x, y); }, []);
  const cast = useCallback(() => { world.current?.cast(); }, []);

  useEffect(() => {
    if (!entered) return;
    let left = false;
    const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const wear = start.look ?? readLook(kept(`sunsharp-wizard-look-${studentId}`));
    // A chest that was opened while the connection was gone is saved now.
    const here = readOpened(kept(`sunsharp-wizard-opened-${studentId}`));
    const found = readOpened([...(start.opened ?? []), ...(preview && start.opened ? [] : here)]);
    if (start.opened && !preview) for (const id of found) if (!start.opened.includes(id)) void openWizardTreasure(id).catch(() => {});
    import("@/lib/wizard/run").then(({ openWizardWorld }) => {
      if (left || !host.current) return;
      setLook(wear);
      setOpened(found);
      world.current = openWizardWorld(host.current, {
        avatar, look: wear, opened: found,
        onStatus: ({ ready, ...now }) => {
          if (left) return;
          wand.current?.style.setProperty("--charge", ready.toFixed(2));
          setStatus((was) => (was.spot?.id === now.spot?.id && was.flying === now.flying && was.night === now.night && was.riding === now.riding && was.game?.left === now.game?.left && was.game?.score === now.game?.score ? was : now));
        },
        onReady: (ok) => { if (left) return; setWorks(ok); if (ok) tell(mouse ? "Use the arrow keys to walk to the castle!" : "Push the round pad to walk to the castle!", listens); },
        onEvent: (event) => {
          if (left) return;
          if (event.type === "walk") setKnown((was) => ({ ...was, walk: true }));
          if (event.type === "cast") setKnown((was) => ({ ...was, cast: true }));
          if (event.type === "fly") tell(mouse ? "You can fly! Hold R to go up and V to go down." : "You can fly! Hold the arrows to go up and down.", listens);
          if (event.type === "note") tell(event.text, listens);
          if (event.type === "say") tell(event.text, listens, event.who);
          if (event.type === "ring") tell(event.count === RINGS ? `All ${RINGS} gold rings in ${Math.round(event.seconds)} seconds!` : `Gold ring ${event.count} of ${RINGS}`);
          if (event.type === "star") {
            setStars(event.count);
            if (event.count === 1) tell(`A fallen star! Can you find all ${STARS}?`, listens);
            if (event.count === STARS) { tell(`You found all ${STARS} stars! Now they follow you.`, listens); cannons(90); }
          }
          if (event.type === "game") {
            const key = `sunsharp-wizard-bubbles-${studentId}`;
            const best = Number(kept(key)) || 0;
            if (event.score > best) keep(key, event.score);
            const popped = event.score === 1 ? "1 point" : `${event.score} points`;
            tell(!event.score ? "The bubbles got away! Try again." : event.score > best && best ? `${popped}! That is your new best!` : event.score >= best ? `${popped}! Well done!` : `${popped}! Your best is ${best}.`, listens);
          }
          if (event.type === "shop") { setShop(event.tab); world.current?.mirror(true); world.current?.lean(event.tab === "wand"); }
          if (event.type === "treasure") {
            const treasure = TREASURES.find(({ id }) => id === event.id) ?? { id: event.id, kind: "chest" as const, name: "Wandering chest", locks: [KINDS[Math.floor(Math.random() * KINDS.length)]] };
            world.current?.hold(true);
            playSound("quizStart");
            setLock(treasure);
          }
        },
      });
    }).catch(() => { if (!left) setWorks(false); });
    return () => { left = true; world.current?.close(); world.current = null; };
  }, [studentId, avatar, listens, start, tell, entered, preview]);

  const blocked = !works || over || !!lock || !!prize || !!panel || !!shop;
  useEffect(() => {
    const held = (event: KeyboardEvent) => blocked || event.ctrlKey || event.metaKey || event.altKey || !!(event.target as Element | null)?.closest?.("input, dialog");
    const down = (event: KeyboardEvent) => {
      if (held(event)) return;
      if (event.code === "Space") { if ((event.target as Element).closest?.("button, a")) return; event.preventDefault(); if (!event.repeat) cast(); }
      if (event.repeat) return;
      if (event.code === "KeyE") world.current?.use();
      if (event.code === "KeyF") world.current?.broom();
      if (event.code === "KeyR") world.current?.climb(1);
      if (event.code === "KeyV") world.current?.climb(-1);
    };
    const up = (event: KeyboardEvent) => { if (event.code === "KeyR" || event.code === "KeyV") world.current?.climb(0); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [blocked, cast]);
  const still = over || !!lock || !!panel;
  useEffect(() => { world.current?.hold(still); }, [still, works]);
  useEffect(() => { world.current?.choose(spell); }, [spell, works]);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), note.who ? 5200 : note.text.includes("to walk") ? 8000 : 3200);
    return () => clearTimeout(timer);
  }, [note]);
  useEffect(() => {
    if (!lastMinute) return;
    const timer = setTimeout(() => tell("One more minute to play!", listens));
    return () => clearTimeout(timer);
  }, [lastMinute, listens, tell]);
  // The next tip comes when the one before is done.
  useEffect(() => {
    if (!known.walk || known.cast) return;
    const timer = setTimeout(() => tell(matchMedia("(hover: hover) and (pointer: fine)").matches ? "Press the space bar to cast a spell!" : "Tap the big button to cast a spell!", listens), 6000);
    return () => clearTimeout(timer);
  }, [known.walk, known.cast, listens, tell]);
  useEffect(() => {
    if (!trial) return;
    const timer = setTimeout(() => { setTrial(null); setSpell((now) => (now === trial ? "spark" : now)); tell(`${spellOf(trial).name} is back in the shop.`); }, TRIAL * 1000);
    return () => clearTimeout(timer);
  }, [trial, tell]);

  /* ---- The shop ---- */
  const tryOn = (next: WizardLook) => { setLook(next); world.current?.dress(next); };
  function openShop(tab: ShopTab) { setPanel(null); setShop(tab); world.current?.mirror(true); world.current?.lean(tab === "wand"); playSound("gate"); }
  /** Anything only tried on goes back on its shelf. */
  function leaveShop() {
    const last = book?.look ?? FIRST_LOOK;
    tryOn(Object.fromEntries((Object.keys(look) as WizardSlot[]).map((slot) => [slot, ownsItem(book?.owned ?? [], slot, look[slot]) ? look[slot] : last[slot]])) as WizardLook);
    setShop(null);
    world.current?.mirror(false);
  }
  async function wear(next: WizardLook) {
    keep(`sunsharp-wizard-look-${studentId}`, next);
    if (!book) return;
    setBook({ ...book, look: next });
    if (online) await saveWizardLook(next).catch(() => {});
  }
  async function buy(thing: string, next: WizardLook | null) {
    if (!book) return;
    let after: WizardBook = preview ? { ...book, balance: book.balance - priceOf(thing), owned: [...book.owned, thing] } : await buyMagic(thing);
    if (next) { after = { ...after, look: next }; keep(`sunsharp-wizard-look-${studentId}`, next); if (online) void saveWizardLook(next).catch(() => {}); }
    setBook(after);
    if (thing.startsWith("spell-")) { setSpell(thing.slice(6) as SpellId); if (thing === `spell-${trial}`) setTrial(null); }
    playSound("chest");
    cannons(70);
  }

  /* ---- Books and chests ---- */
  function leaveLock() { if (lock) world.current?.refuse(lock.id); setLock(null); }
  function openTreasure() {
    if (!lock) return;
    const { id, name } = lock;
    setLocks((was) => ({ ...was, [id]: 0 }));
    setLock(null);
    world.current?.reveal(id);
    let won: Prize;
    if (!TREASURES.some((t) => t.id === id)) {
      const all = SPELLS.filter((s) => !s.secret && !spells.includes(s.id));
      const lent = all[Math.floor(Math.random() * all.length)];
      if (lent) { setTrial(lent.id); setSpell(lent.id); won = { title: lent.name, words: `${lent.does.replace("!", "")}. Try this spell for one minute!`, spell: lent.id }; }
      else { setSpell("fireworks"); won = { title: "Fireworks!", words: "You know every spell in the shop. Light up the sky!", spell: "fireworks" }; }
    } else {
      const now = readOpened([...opened, id]);
      setOpened(now);
      keep(`sunsharp-wizard-opened-${studentId}`, now);
      if (book) setBook({ ...book, opened: now });
      if (online) void openWizardTreasure(id).catch(() => {});
      if (lock.spell) { setSpell(lock.spell); won = { title: spellOf(lock.spell).name, words: `You learned a secret spell! ${spellOf(lock.spell).does}.`, spell: lock.spell }; }
      else {
        const count = crystals(now);
        const pet = petOf(now);
        won = pet?.at === count ? { title: `${pet.name}!`, words: `${count} crystals shine at the castle. A new friend flies with you now.`, crystals: count } : { title: name, words: `You found a star crystal! It shines at the castle fountain.`, crystals: count };
      }
      setTimeout(() => world.current?.know(now), 700);
    }
    setTimeout(() => { setPrize(won); cannons(90); if (listens && !preview) speak(`wizard-${won.title}`, `${won.title}. ${won.words}`); }, 1500);
  }
  const choose = (next: SpellId) => { setSpell(next); setPanel(null); playSound("pop", 1.2); };

  const clock = time && !over && <p className="world-time" data-last={lastMinute || undefined}><Icon name="clock" size={18} /><span className="sr-only">Time to play: </span>{time.left > 60 ? minutes(time.left) : time.left === 60 ? "1:00" : `0:${String(time.left).padStart(2, "0")}`}</p>;
  const play = works && !over && !shop && !status.riding;
  return <main data-grade={grade} className="app-screen world-screen race-screen wizard-screen" data-mode={shop ? "garage" : "play"} data-over={over || undefined}>
    {!preview && !over && <ActivityTracker />}
    <h1 className="sr-only">{WORLD_NAME}</h1>
    {works !== true && <div className="world-still" aria-hidden="true"><WizardPicture id="castle" /></div>}
    <div ref={host} className="park world-play" role="application" aria-label={`${WORLD_NAME}. Use the arrow keys to walk, the space bar to cast a spell, E to open things and F to fly.`} tabIndex={works ? 0 : undefined} inert={over} />
    <header className="world-top">
      <Link href={preview ? "/world-preview" : "/world"} aria-label="Back to my world" title="Back to my world" className="practice-tool"><Icon name="left" size={26} /></Link>
      <div className="world-name"><p aria-hidden="true">{shop ? "Wizard shop" : WORLD_NAME}</p>{clock}</div>
      <div className="world-sound"><MusicSwitch /><AudioControls /></div>
    </header>
    <div role="status" className="world-note-place">
      {over ? null : works === null ? <p className="world-note">Opening {WORLD_NAME}…</p>
        : works === false ? <p className="world-note">This device can’t show the 3D castle. Your world and your toys are still there.</p>
        : note && !shop && <p key={note.key} className="world-note is-passing">{note.who && <strong className="note-who">{note.who}</strong>}{note.text}</p>}
    </div>
    {works && !over && !shop && <nav className="wizard-ways" aria-label={WORLD_NAME}>
      <button type="button" onClick={() => { setPanel("map"); playSound("page"); }}><Icon name="map" size={26} /><span>Map</span></button>
      <button type="button" onClick={() => openShop("spell")}><Icon name="gift" size={26} /><span>Shop</span></button>
      {crystals(opened) > 0 && <p role="img" aria-label={`${crystals(opened)} of ${CHESTS.length} crystals`}><CrystalArt on />{crystals(opened)}</p>}
      {stars > 0 && <p key={stars} role="img" className="star-count" aria-label={`${stars} of ${STARS} fallen stars`}><StarArt />{stars}</p>}
    </nav>}
    {play && status.game && <p className="wizard-game" role="timer" aria-label="Bubble game"><span data-last={status.game.left <= 5 || undefined}><Icon name="clock" size={22} />{status.game.left}</span><span key={status.game.score} className="wizard-score"><BubbleArt />{status.game.score}</span></p>}
    {play && <>
      <WalkPad onSteer={steer} show={!known.walk} />
      {status.spot && <button type="button" className="wizard-use" key={status.spot.id} onClick={() => world.current?.use()}><Icon name="star" size={24} />{status.spot.label}</button>}
      <div className="wizard-hand" data-silent-click>
        <div className="wizard-air">
          {status.flying && <><Lift label="Fly higher" way={1} onClimb={climb} /><Lift label="Fly lower" way={-1} onClimb={climb} /></>}
          <button type="button" className="wizard-broom" aria-pressed={status.flying} onClick={() => world.current?.broom()}><Broom /><span>{status.flying ? "Land" : "Fly"}</span></button>
        </div>
        <button type="button" className="wizard-spells" onClick={() => { setPanel("spells"); playSound("page"); }} aria-label="My spells"><Icon name="book" size={24} /><span>Spells</span></button>
        <button ref={wand} type="button" className="wizard-cast" data-new={(known.walk && !known.cast) || undefined} style={{ "--glow": spellOf(spell).color } as React.CSSProperties} aria-label={`Cast ${spellOf(spell).name}`}
          onPointerDown={(event) => { event.preventDefault(); cast(); }} onClick={(event) => { if (!event.detail) cast(); }} onContextMenu={(event) => event.preventDefault()}><SpellIcon id={spell} /><span>{spellOf(spell).name}</span></button>
      </div>
    </>}
    {over && <TimeUp time={time} listens={listens} silent={preview} />}
    {shop && works && !over && <SpellShop key={shop} book={book} first={shop} look={look} onTab={(tab) => world.current?.lean(tab === "wand")} onTry={tryOn} onWear={wear} onShow={(id) => world.current?.flourish(id)} onBuy={buy} onClose={leaveShop} />}
    {panel === "spells" && <SpellPicker known={spells} spell={spell} onPick={choose} onShop={() => openShop("spell")} onMap={() => setPanel("map")} onClose={() => setPanel(null)} />}
    {panel === "map" && <MagicMap opened={opened} onShow={(id) => { setPanel(null); world.current?.show(id); tell("Follow the firefly!", listens); }} onClose={() => setPanel(null)} />}
    {lock && <PuzzleDialog treasure={lock} grade={grade} solved={locks[lock.id] ?? 0} preview={preview} onLock={(n) => setLocks((was) => ({ ...was, [lock.id]: n }))} onOpen={openTreasure} onClose={leaveLock} />}
    {prize && <WorldDialog title={prize.title} say={`${prize.title}. ${prize.words}`} className="is-short prize-dialog" onClose={() => setPrize(null)}>
      <div className="prize">{prize.spell ? <SpellIcon id={prize.spell} /> : <span className="prize-crystals" role="img" aria-label={`${prize.crystals} of ${CHESTS.length} crystals`}>{CHESTS.map((_, i) => <CrystalArt key={i} on={i < prize.crystals!} />)}</span>}<p>{prize.words}</p>
        <button type="button" className="race-buy" onClick={() => { setPrize(null); if (prize.spell) setTimeout(cast, 350); }}>{prize.spell ? "Cast it!" : "Hooray!"}</button></div>
    </WorldDialog>}
  </main>;
}
/** Goes up or down as long as it is held. */
function Lift({ label, way, onClimb }: { label: string; way: number; onClimb: (way: number) => void }) {
  const stop = () => onClimb(0);
  return <button type="button" aria-label={label} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onContextMenu={(event) => event.preventDefault()}
    onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); onClimb(way); }}><Up down={way < 0} /></button>;
}
const StarArt = () => <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m12 2.2 2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.3-6 3.3 1.3-6.7-5-4.6 6.8-.8Z" fill="#ffc21f" stroke="#e09a00" strokeWidth="1.4" strokeLinejoin="round" /></svg>;
const BubbleArt = () => <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#8fdcff" /><path d="M6 10a7 7 0 0 1 5-4.6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></svg>;
const Up = ({ down }: { down?: boolean }) => <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" style={down ? { transform: "rotate(180deg)" } : undefined}><path d="M12 20V5M5.5 11 12 4.5 18.5 11" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Broom = () => <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"><path d="M36 5 19 22" stroke="#8a5a2c" strokeWidth="4" strokeLinecap="round" /><path d="M21 17 24 20 18 30C14 35 8 36 3 36c0-5 2-11 7-15Z" fill="#f0ac2c" /><path d="m8 32 8-9M13 34l5-7" stroke="#b87514" strokeWidth="2" strokeLinecap="round" /></svg>;
