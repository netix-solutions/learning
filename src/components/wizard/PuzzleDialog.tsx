"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import { Icon } from "@/components/ui/Icon";
import { BottleArt, LockArt, RuneArt, TreasureArt, WordPicture } from "@/components/wizard/WizardArt";
import { playSound } from "@/lib/sound";
import { speak, stop } from "@/lib/speech";
import type { Grade } from "@/lib/types";
import { LOCK_NAMES, makePuzzle, shortest, step as stepTo, type NumberPuzzle, type PathPuzzle, type PatternPuzzle, type PotionPuzzle, type Puzzle, type ScalePuzzle, type WordPuzzle } from "@/lib/wizard/puzzles";
import type { PuzzleKind, Treasure } from "@/lib/wizard/spells";

/** What every kind of puzzle is given. `misses` grows with each miss, and after two the puzzle helps. */
type Part<P> = { puzzle: P; misses: number; done: boolean; onSolve: () => void; onMiss: (say?: string) => void;
  /** A word of help that is not a miss. Null takes it away. */
  onSay: (say: string | null) => void };

/** The locks of one book or chest, one puzzle after the other. The puzzles fit the child's grade. */
export function PuzzleDialog({ treasure, grade, solved, preview, random = Math.random, onLock, onOpen, onClose }: {
  treasure: Pick<Treasure, "id" | "kind" | "name" | "locks">; grade: Grade;
  /** Locks that were opened before. */
  solved: number; preview: boolean; random?: () => number;
  onLock: (solved: number) => void; onOpen: () => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [at, setAt] = useState(Math.min(solved, treasure.locks.length - 1));
  const [puzzle, setPuzzle] = useState<Puzzle>(() => makePuzzle(treasure.locks[Math.min(solved, treasure.locks.length - 1)], grade, random));
  const [misses, setMisses] = useState(0);
  const [done, setDone] = useState(false);
  const [help, setHelp] = useState<string | null>(null);
  const listens = grade === "PK" || grade === "K";
  const { ask } = puzzle;

  useEffect(() => { const element = dialog.current; element?.showModal(); return () => { stop(); element?.close(); }; }, []);
  useEffect(() => { if (listens && !preview) speak(`wizard-${ask}`, ask); }, [ask, listens, preview]);
  const next = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(next.current), []);

  const solve = useCallback(() => {
    setDone(true);
    setHelp(null);
    playSound("unlock");
    onLock(at + 1);
    next.current = setTimeout(() => {
      if (at + 1 === treasure.locks.length) { onOpen(); return; }
      setAt(at + 1);
      setPuzzle(makePuzzle(treasure.locks[at + 1], grade, random));
      setMisses(0);
      setDone(false);
    }, 1250);
  }, [at, grade, onLock, onOpen, random, treasure]);
  const miss = useCallback((say?: string) => {
    playSound("wrong");
    setMisses((n) => n + 1);
    const text = say ? `${say} ${puzzle.hint}` : puzzle.hint;
    setHelp(text);
    if (listens && !preview) speak(`wizard-${text}`, text);
  }, [listens, preview, puzzle.hint]);

  const say = useCallback((text: string | null) => {
    setHelp(text);
    if (text && listens && !preview) speak(`wizard-${text}`, text);
  }, [listens, preview]);

  const shared = { misses, done, onSolve: solve, onMiss: miss, onSay: say };
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby={id} className="app-dialog picture-dialog puzzle-dialog" data-kind={puzzle.kind} data-done={done || undefined}>
    <header>
      <span className="puzzle-treasure"><TreasureArt treasure={treasure} open={false} /></span>
      <h2 id={id}>{treasure.name}</h2>
      <span className="puzzle-locks" role="img" aria-label={`Lock ${at + 1} of ${treasure.locks.length}: ${LOCK_NAMES[puzzle.kind as PuzzleKind]}`}>{treasure.locks.map((_, i) => <LockArt key={i} open={i < at || (i === at && done)} />)}</span>
      <SpeakButton id={`wizard-${ask}`} text={ask} label="Hear the puzzle" />
      <button type="button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
    </header>
    <p className="puzzle-ask">{ask}</p>
    <div className="puzzle-stage" key={`${at}-${puzzle.kind}`}>
      {puzzle.kind === "pattern" && <PatternLock puzzle={puzzle} {...shared} />}
      {puzzle.kind === "potion" && <PotionLock puzzle={puzzle} {...shared} />}
      {puzzle.kind === "scale" && <ScaleLock puzzle={puzzle} {...shared} />}
      {puzzle.kind === "number" && <NumberLock puzzle={puzzle} {...shared} />}
      {puzzle.kind === "path" && <PathLock puzzle={puzzle} {...shared} />}
      {puzzle.kind === "word" && <WordLock puzzle={puzzle} {...shared} />}
    </div>
    <p className="puzzle-help" role="status">{done ? <strong>{at + 1 === treasure.locks.length ? "It’s open!" : "Click! One lock is open."}</strong> : help ? <><Icon name="bulb" size={22} /><span>{help}</span></> : <button type="button" className="puzzle-hint" onClick={() => { setHelp(puzzle.hint); if (listens && !preview) speak(`wizard-${puzzle.hint}`, puzzle.hint); }}><Icon name="bulb" size={22} />Hint</button>}</p>
  </dialog>;
}

const runeName = (rune: { shape: string; turn?: number }) => `${rune.shape}${rune.turn ? `, turned ${rune.turn} times` : ""}`;
function PatternLock({ puzzle, misses, done, onSolve, onMiss }: Part<PatternPuzzle>) {
  const [out, setOut] = useState<number[]>([]);
  // After two misses only one wrong rune is left beside the right one.
  const wrong = puzzle.choices.map((_, i) => i).filter((i) => i !== puzzle.right);
  const gone = misses >= 2 ? wrong.slice(1).concat(out) : out;
  return <div className="lock-pattern">
    <div className="rune-row" style={{ "--n": puzzle.row.length } as CSSProperties}>{puzzle.row.map((rune, i) => rune
      ? <span key={i} className="rune-stone" role="img" aria-label={runeName(rune)}><RuneArt rune={rune} /></span>
      : <span key={i} className="rune-stone is-gap" role="img" aria-label="Missing">{done ? <RuneArt rune={puzzle.choices[puzzle.right]} /> : "?"}</span>)}</div>
    <div className="lock-choices">{puzzle.choices.map((rune, i) => <button key={i} type="button" aria-label={runeName(rune)} data-right={(done && i === puzzle.right) || undefined} disabled={done || gone.includes(i)}
      onClick={() => { if (i === puzzle.right) onSolve(); else { setOut([...out, i]); onMiss(); } }}><RuneArt rune={rune} /></button>)}</div>
  </div>;
}

function PotionLock({ puzzle, misses, done, onSolve, onMiss }: Part<PotionPuzzle>) {
  const [pot, setPot] = useState<string[]>([]);
  const { bottles, recipe, total, scoops } = puzzle;
  const worth = (id: string) => bottles.find((b) => b.id === id)!;
  const sum = pot.reduce((all, id) => all + worth(id).worth, 0);
  const most = recipe ? 14 : (scoops ?? 12);
  const goal = recipe ? Object.values(recipe).reduce((a, b) => a + b, 0) : total!;
  const full = Math.min(1, (recipe ? pot.length : sum) / goal);
  const need = (id: string) => (recipe?.[id] ?? 0) - pot.filter((p) => p === id).length;
  // After two misses the next good bottle shines.
  const left = [...puzzle.way];
  pot.forEach((id) => { const i = left.indexOf(id); if (i >= 0) left.splice(i, 1); });
  const shine = misses >= 2 ? left[0] : undefined;
  function stir() {
    if (recipe) { if (Object.keys(recipe).every((id) => need(id) === 0) && pot.every((id) => recipe[id])) onSolve(); else onMiss(); return; }
    if (sum === total && (!scoops || pot.length === scoops)) { onSolve(); return; }
    const made = puzzle.unit === 4 ? "" : `That makes ${sum}.`;
    onMiss(sum === total ? `That is ${pot.length} scoops.` : sum > total! ? `${made} It is too much.` : `${made} It is not enough yet.`);
  }
  return <div className="lock-potion">
    <div className="potion-pot">
      {recipe && <ul className="potion-recipe" aria-label="Recipe">{Object.entries(recipe).map(([id, n]) => <li key={id} aria-label={`${n} ${worth(id).name}`}>{Array.from({ length: n }, (_, i) => <i key={i} style={{ background: worth(id).color }} />)}</li>)}</ul>}
      <div className="cauldron" data-done={done || undefined}>
        <svg viewBox="0 0 120 96" aria-hidden="true">
          <path d="M14 22h92c8 34-6 66-46 66S6 56 14 22Z" fill="#3a3f5c" /><path d="M20 30h80c4 27-8 50-40 50S16 57 20 30Z" fill="#23263e" />
          <clipPath id="pot-inside"><path d="M20 30h80c4 27-8 50-40 50S16 57 20 30Z" /></clipPath>
          <g clipPath="url(#pot-inside)"><rect x="10" y={80 - full * 46} width="100" height="60" fill={pot.length ? worth(pot[pot.length - 1]).color : "#23263e"} style={{ transition: "y .3s, fill .3s" }} /></g>
          <rect x="8" y="16" width="104" height="11" rx="5.5" fill="#525a80" /><path d="m30 86-6 9M90 86l6 9" stroke="#3a3f5c" strokeWidth="7" strokeLinecap="round" />
        </svg>
        {!recipe && <strong className="potion-goal">{puzzle.totalLabel}</strong>}
      </div>
      <div className="potion-drops" aria-label={`In the pot: ${pot.map((id) => worth(id).label ?? (recipe ? worth(id).name : worth(id).worth)).join(", ") || "nothing"}`}>{pot.map((id, i) => <i key={i} style={{ background: worth(id).color }}>{!recipe && (worth(id).label ?? worth(id).worth)}</i>)}</div>
    </div>
    <div className="potion-shelf">
      <div className="potion-bottles">{bottles.map((b) => <button key={b.id} type="button" disabled={done || pot.length >= most} data-shine={shine === b.id || undefined} onClick={() => { setPot([...pot, b.id]); playSound("pop", 0.85 + pot.length * 0.04); }} aria-label={recipe ? b.name : `${b.name}, ${b.label ?? b.worth}`}><BottleArt color={b.color} />{!recipe && <strong>{b.label ?? b.worth}</strong>}</button>)}</div>
      <div className="lock-actions">
        <button type="button" className="lock-quiet" disabled={!pot.length || done} onClick={() => { setPot(pot.slice(0, -1)); playSound("click"); }}>Take out</button>
        <button type="button" className="lock-go" disabled={!pot.length || done} onClick={stir}>Stir!</button>
      </div>
    </div>
  </div>;
}

function ScaleLock({ puzzle, misses, done, onSolve, onMiss }: Part<ScalePuzzle>) {
  const [tried, setTried] = useState<number | null>(null);
  const [out, setOut] = useState<number[]>([]);
  const { left, right, pebbles, choices, answer } = puzzle;
  const wrong = choices.map((_, i) => i).filter((i) => i !== answer);
  const gone = misses >= 2 ? wrong.slice(1).concat(out) : out;
  const gem = tried === null ? null : choices[tried];
  // The youngest see an empty pan that hangs high until the right pebbles lie on it.
  const start = pebbles && !left.plus ? 7 : 0;
  const tip = gem === null ? start : Math.max(-13, Math.min(13, (right.gems * gem + right.plus - left.gems * gem - left.plus) * 3));
  const pan = (side: { gems: number; plus: number }) => <div className="scale-load">
    {Array.from({ length: side.gems }, (_, i) => <span key={i} className={pebbles ? "scale-bag" : "scale-gem"}>{gem !== null ? gem : "?"}</span>)}
    {side.plus > 0 && (pebbles ? <span className="scale-pebbles">{Array.from({ length: side.plus }, (_, i) => <i key={i} />)}</span> : <span className="scale-weight">{side.plus}</span>)}
  </div>;
  return <div className="lock-scale">
    <div className="scale" style={{ "--tip": `${tip}deg` } as CSSProperties} role="img" aria-label={`On the left: ${left.gems > 1 ? `${left.gems} gems` : pebbles ? "a bag" : "one gem"}${left.plus ? ` and ${left.plus}` : ""}. On the right: ${right.gems ? "one gem and " : ""}${right.plus}.`}>
      <span className="scale-post" /><span className="scale-beam"><i /><i /></span>
      <span className="scale-pan is-left">{pan(left)}</span><span className="scale-pan is-right">{pan(right)}</span>
    </div>
    <div className="lock-choices">{choices.map((n, i) => <button key={i} type="button" disabled={done || gone.includes(i)} data-right={(done && i === answer) || undefined} aria-label={String(n)}
      onClick={() => { setTried(i); if (i === answer) onSolve(); else { setOut([...out, i]); onMiss(n > choices[answer] ? "That is too heavy." : "That is too light."); setTimeout(() => setTried((now) => (now === i ? null : now)), 1700); } }}>
      {pebbles ? <span className="scale-pebbles">{Array.from({ length: n }, (_, k) => <i key={k} />)}</span> : <strong>{n}</strong>}</button>)}</div>
  </div>;
}

function NumberLock({ puzzle, misses, done, onSolve, onMiss }: Part<NumberPuzzle>) {
  const { dials } = puzzle;
  const [turned, setTurned] = useState(() => dials.map(() => 0));
  const [fixed, setFixed] = useState<boolean[]>(() => dials.map(() => false));
  // After two misses, one more dial finds its place on its own.
  const [helped, setHelped] = useState(0);
  function turn(i: number, by: number) { setTurned(turned.map((n, k) => (k === i ? (n + by + 10) % 10 : n))); playSound("click", 0.9 + turned[i] * 0.03); }
  function check() {
    const right = dials.map((d, i) => d.answer === turned[i]);
    if (right.every(Boolean)) { setFixed(right); onSolve(); return; }
    if (misses >= 1 && dials.length > 1 && !helped) { const i = right.indexOf(false); setHelped(1); setTurned(turned.map((n, k) => (k === i ? dials[i].answer : n))); right[i] = true; }
    setFixed(right);
    onMiss();
  }
  return <div className="lock-number">
    <div className="dials" data-n={dials.length} data-pictures={dials[0].runes ? true : undefined}>{dials.map((dial, i) => <div key={i} className="dial" data-right={fixed[i] || undefined} role="group" aria-label={dial.clue}>
      <div className="dial-clue">{dial.runes ? <div className="dial-runes" role="img" aria-label={dial.clue}>{dial.runes.map((rune, k) => <RuneArt key={k} rune={rune} />)}</div> : <span>{dial.clue}</span>}</div>
      <div className="dial-wheel">
        <button type="button" disabled={done || fixed[i]} onClick={() => turn(i, -1)} aria-label="One less"><Icon name="minus" size={26} /></button>
        <output aria-live="polite">{turned[i]}</output>
        <button type="button" disabled={done || fixed[i]} onClick={() => turn(i, 1)} aria-label="One more"><Icon name="plus" size={26} /></button>
      </div>
    </div>)}</div>
    <div className="lock-actions"><button type="button" className="lock-go" disabled={done} onClick={check}>Try the lock</button></div>
  </div>;
}

const WAYS = ["up", "right", "down", "left"];
/** Every tap is one step of the wizard, so a child sees at once what an arrow does. */
function PathLock({ puzzle, misses, done, onSolve, onMiss, onSay }: Part<PathPuzzle>) {
  const { size, rocks, start, key, goal, steps, way } = puzzle;
  const [walked, setWalked] = useState<number[]>([]);
  const [bumps, setBumps] = useState(0);
  const cells = [start];
  for (const w of walked) cells.push(stepTo(size, rocks, cells[cells.length - 1], w)!);
  const at = cells[cells.length - 1];
  const found = key === null || cells.includes(key);
  const left = steps === null ? null : steps - walked.length;

  // After two misses, or a few bumps, the good way lies on the board and the next arrow shines.
  const trail = new Set<number>();
  let shine: number | "back" | undefined = left === 0 && !done ? "back" : undefined;
  if ((misses >= 2 || bumps >= 4) && !done) {
    if (steps === null) shine = shortest(size, found ? rocks : [...rocks, goal], at, found ? goal : key!)?.[0];
    else {
      let p = start;
      for (const w of way) { trail.add(p); p = stepTo(size, rocks, p, w)!; }
      shine = walked.every((w, i) => w === way[i]) ? way[walked.length] : "back";
    }
  }

  function press(w: number) {
    if (done || left === 0) return;
    const next = stepTo(size, rocks, at, w);
    if (next === null || (next === goal && !found)) {
      setBumps(bumps + 1);
      if (next === goal) { onMiss("The star is locked."); return; }
      playSound("boing", 0.8);
      const [x, y] = [at % size + [0, 1, 0, -1][w], Math.floor(at / size) + [-1, 0, 1, 0][w]];
      onSay(x < 0 || y < 0 || x >= size || y >= size ? "That is the edge. Try another arrow." : "A rock is in the way. Try another arrow.");
      return;
    }
    const gotKey = next === key && !found;
    playSound(gotKey ? "star" : "hop");
    setWalked([...walked, w]);
    if (next === goal) onSolve();
    else if (left === 1) onMiss("No steps left!");
    else onSay(gotKey ? "You have the key! Now go to the star." : null);
  }
  function back(to: number) { setWalked(walked.slice(0, to)); playSound("click"); onSay(null); }
  // The arrow keys walk too, and so does a tap on the square next to the wizard.
  const latest = useRef(press);
  useEffect(() => { latest.current = press; });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => { const w = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(e.key); if (w >= 0) { e.preventDefault(); latest.current(w); } };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
  function tap(e: MouseEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const dx = Math.floor((e.clientX - box.left) / box.width * size) - at % size;
    const dy = Math.floor((e.clientY - box.top) / box.height * size) - Math.floor(at / size);
    if (Math.abs(dx) + Math.abs(dy) === 1) press(dy === -1 ? 0 : dx === 1 ? 1 : dy === 1 ? 2 : 3);
  }

  const place = (cell: number): CSSProperties => ({ gridColumn: (cell % size) + 1, gridRow: Math.floor(cell / size) + 1 });
  return <div className="lock-path">
    <div className="path-board" onClick={tap} style={{ "--size": size } as CSSProperties} role="img" aria-label={`A board of ${size} by ${size}. The wizard is in row ${Math.floor(at / size) + 1}, column ${(at % size) + 1}.${key !== null && !found ? ` The key is in row ${Math.floor(key / size) + 1}, column ${(key % size) + 1}.` : ""} The star is in row ${Math.floor(goal / size) + 1}, column ${(goal % size) + 1}. ${rocks.length} rocks are in the way.`}>
      {Array.from({ length: size * size }, (_, i) => <span key={i} style={place(i)} data-dark={(i % size + Math.floor(i / size)) % 2 || undefined} data-trail={trail.has(i) || undefined} data-walked={(i !== at && cells.includes(i)) || undefined}>{rocks.includes(i) && <Rock />}</span>)}
      {key !== null && !found && <b style={place(key)}><WordPicture word="key" /></b>}
      <b className="path-goal" style={place(goal)} data-shut={!found || undefined}><WordPicture word="star" />{!found && <LockArt open={false} />}</b>
      <b className="path-wizard" key={bumps} data-bump={bumps > 0 || undefined} style={{ ...place(0), translate: `${(at % size) * 100}% ${Math.floor(at / size) * 100}%` }}><Walker hasKey={key !== null && found} /></b>
    </div>
    <div className="path-hand">
      {left !== null && <p className="path-left" data-none={left === 0 || undefined}><strong>{left}</strong> {left === 1 ? "step left" : "steps left"}</p>}
      <div className="path-arrows">{WAYS.map((name, w) => <button key={name} type="button" className={`is-${name}`} data-shine={shine === w || undefined} disabled={done || left === 0} onClick={() => press(w)} aria-label={`Go ${name}`}><Arrow way={w} /></button>)}</div>
      {steps !== null && <div className="lock-actions">
        <button type="button" className="lock-quiet" data-shine={shine === "back" || undefined} disabled={!walked.length || done} onClick={() => back(walked.length - 1)}>Go back</button>
        <button type="button" className="lock-quiet" disabled={!walked.length || done} onClick={() => back(0)}>Start over</button>
      </div>}
    </div>
  </div>;
}
const Walker = ({ hasKey }: { hasKey: boolean }) => <svg viewBox="0 0 48 48" aria-hidden="true">
  <path d="M15 28h18l6 17H9Z" fill="#2f5be0" /><path d="M9 45l1.2-3.500h27.600L39 45Z" fill="#ffc531" />
  <circle cx="24" cy="23" r="9.5" fill="#ffd9b5" /><circle cx="20.5" cy="23.5" r="1.7" fill="#17164a" /><circle cx="27.5" cy="23.5" r="1.7" fill="#17164a" /><path d="M20.5 27.500q3.5 3 7 0" fill="none" stroke="#17164a" strokeWidth="1.6" strokeLinecap="round" />
  <path d="M15 17 26 2l8 15Z" fill="#5b35b8" /><path d="M9 18.500q15-5.5 30 0-15 4-30 0Z" fill="#43239a" /><path d="M15.5 15.800q9-2.6 17.8 0l.7 2q-9.5-2.5-19 0Z" fill="#ffc531" />
  {hasKey && <g fill="none" stroke="#f59f1a" strokeWidth="3"><circle cx="40" cy="27" r="4" /><path d="M40 31v11M40 38h4" /></g>}
</svg>;
const Arrow = ({ way }: { way: number }) => <svg viewBox="0 0 24 24" aria-hidden="true" style={{ transform: `rotate(${way * 90}deg)` }}><path d="M12 20V5M5.5 11 12 4.5 18.5 11" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Rock = () => <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 33c-2-9 3-14 7-18 4-5 10-8 16-6 6 3 11 13 10 24Z" fill="#8f94ad" /><path d="M11 17c4-4 9-7 14-6-4 2-9 6-11 11Z" fill="#b4b8cc" /></svg>;

function WordLock({ puzzle, misses, done, onSolve, onMiss }: Part<WordPuzzle>) {
  const { word, tiles, given, picture, code, secret, written } = puzzle;
  /** Which tile lies on each place. */
  const [slots, setSlots] = useState<(number | null)[]>(() => given.map(() => null));
  const open = given.map((letter, i) => (letter ? -1 : i)).filter((i) => i >= 0);
  const letter = (i: number) => given[i] ?? (slots[i] === null ? null : tiles[slots[i]!]);
  function put(tile: number) {
    const to = open.find((i) => slots[i] === null);
    if (done || to === undefined || slots.includes(tile)) return;
    const next = slots.map((s, i) => (i === to ? tile : s));
    setSlots(next);
    playSound("pop", 0.9 + to * 0.06);
    if (open.some((i) => next[i] === null)) return;
    if (open.every((i) => tiles[next[i]!] === word[i])) { onSolve(); return; }
    // What is right stays. After two misses the first wrong place is filled in too.
    setTimeout(() => {
      const kept = next.map((s, i) => (s !== null && tiles[s] === word[i] ? s : null));
      if (misses >= 1) { const i = open.find((k) => kept[k] === null)!; const free = tiles.findIndex((t, k) => t === word[i] && !kept.includes(k)); if (open.filter((k) => kept[k] === null).length > 1) kept[i] = free; }
      setSlots(kept);
      onMiss();
    }, 450);
  }
  return <div className="lock-word" data-code={code || written ? true : undefined}>
    {picture && <WordPicture word={picture} />}
    {code && <div className="word-code">
      <div className="word-secret" role="img" aria-label={`Secret signs: ${secret!.map((r) => r.shape).join(", ")}`}>{secret!.map((rune, i) => <RuneArt key={i} rune={rune} />)}</div>
      <ul>{code.map(({ sign, letter }) => <li key={letter}><RuneArt rune={sign} /><b>{letter.toUpperCase()}</b></li>)}</ul>
    </div>}
    {written && <div className="word-code"><p className="word-written">{written.toUpperCase()}</p><p className="word-alphabet" aria-label="The alphabet">{[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c) => <span key={c}>{c}</span>)}</p></div>}
    <div className="word-slots" style={{ "--n": word.length } as CSSProperties} aria-label="Your word">{given.map((there, i) => <button key={i} type="button" disabled={done || !!there || slots[i] === null} data-given={there ? true : undefined} data-right={done || undefined} onClick={() => setSlots(slots.map((s, k) => (k === i ? null : s)))} aria-label={letter(i)?.toUpperCase() ?? "Empty"}>{letter(i)?.toUpperCase()}</button>)}</div>
    <div className="word-tiles" style={{ "--n": tiles.length } as CSSProperties}>{tiles.map((c, i) => <button key={i} type="button" disabled={done || slots.includes(i)} onClick={() => put(i)}>{c.toUpperCase()}</button>)}</div>
  </div>;
}
