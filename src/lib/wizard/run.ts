import { figureFor } from "@/lib/journey";
import { putAway } from "@/lib/park/run";
import { prefersStill } from "@/lib/particles";
import type { SpellId, WizardLook } from "./spells";
import { World, type WizardEvent, type WizardFrame, type WizardStatus } from "./world";

/** Frames slower than this, twice in a row, make the picture a little less fine. */
const SLOW_MS = 25;
const HOPELESS_MS = 45;
const SAMPLE_FRAMES = 40;
const SAMPLE_MS = 1400;
/** Points in one picture. */
const MOST = 2_200_000;
/** A finger that moves less than this, in pixels, taps. */
const TAP = 9;

export type Wizardry = {
  steer(x: number, y: number): void;
  climb(way: number): void;
  broom(): void;
  cast(): boolean;
  choose(spell: SpellId): void;
  use(): void;
  dress(look: WizardLook): void;
  mirror(on: boolean): void;
  /** Shows the broom beside the child. */
  lean(on: boolean): void;
  /** The wand glows in the color of a spell, for a look in the shop. */
  flourish(spell: SpellId): void;
  know(opened: string[]): void;
  reveal(id: string): void;
  refuse(id: string): void;
  show(id: string | null): void;
  /** Holds everything still, for example while a puzzle is open. */
  hold(on: boolean): void;
  close(): void;
};
type Options = {
  avatar: string; look: WizardLook; opened: string[];
  onReady: (works: boolean) => void;
  onEvent: (event: WizardEvent) => void;
  /** Several times a second. */
  onStatus: (status: WizardStatus) => void;
};

function measure(): WizardFrame {
  const [width, height] = [innerWidth, innerHeight];
  const top = document.querySelector(".world-top")?.getBoundingClientRect().bottom ?? 0;
  const panel = document.querySelector(".wizard-shop")?.getBoundingClientRect();
  const free = { left: 0, top, right: width, bottom: height };
  if (panel?.width) { if (panel.width < width * 0.8 && panel.left > width * 0.2) free.right = panel.left; else free.bottom = panel.top; }
  return { width, height, free };
}

/** Opens Wizard World inside `host` and keeps it running until it is closed. */
export function openWizardWorld(host: HTMLElement, { avatar, look, opened, onReady, onEvent, onStatus }: Options): Wizardry {
  putAway();
  const small = Math.min(innerWidth, innerHeight) < 600;
  // A big tablet has more points than anybody can see. This many are plenty.
  const finest = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 1.5, Math.max(1, Math.sqrt(MOST / (innerWidth * innerHeight))));
  const levels = [finest, finest * 0.78, finest * 0.6];
  let level = 0;
  let closed = false;
  let held = false;
  let world: World | null = null;
  let raf = 0;
  let [last, told, measured, openedAt] = [0, 0, 0, 0];
  let seen = "";
  let [sampled, spent, strikes] = [0, 0, 0];
  const waiting: ((world: World) => void)[] = [];
  const ask = (act: (world: World) => void) => { if (world) act(world); else waiting.push(act); };

  const arrange = () => {
    const frame = measure();
    const key = JSON.stringify(frame) + level;
    if (key === seen || !world) return;
    seen = key;
    world.arrange(frame, levels[level]);
  };
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const gap = now - last;
    if (!world || document.hidden || gap < (!held && world.quiet ? 30 : 14)) return;
    if (held) {
      // Behind a puzzle nothing moves, but a turned phone still gets a new picture.
      if (now - measured > 400) { measured = now; const was = seen; arrange(); if (seen !== was) { world.advance(0.001); world.draw(); } }
      last = now;
      return;
    }
    last = now;
    if (now - measured > 180) { measured = now; arrange(); }
    const passed = Math.min(0.1, gap / 1000);
    const steps = Math.ceil(passed / 0.034);
    for (let i = 0; i < steps; i++) world.advance(passed / steps);
    world.draw();
    if (now - told > 90) { told = now; onStatus(world.status); }
    if (gap > 1000 || now - openedAt < 1500 || world.quiet) { sampled = spent = 0; return; }
    spent += gap;
    if (++sampled < SAMPLE_FRAMES && spent < SAMPLE_MS) return;
    const pace = spent / sampled;
    sampled = spent = 0;
    strikes = pace > SLOW_MS ? strikes + 1 : 0;
    if (strikes < 2 || level === levels.length - 1) return;
    strikes = 0;
    level = pace > HOPELESS_MS ? levels.length - 1 : level + 1;
    if (level === levels.length - 1) world.thin();
    arrange();
    world.draw();
  };

  /* One finger looks around, or taps. The pad has its own. */
  let finger: { id: number; x: number; y: number; far: number } | null = null;
  const down = (event: PointerEvent) => {
    if (finger || event.button > 0) return;
    finger = { id: event.pointerId, x: event.clientX, y: event.clientY, far: 0 };
    host.setPointerCapture(event.pointerId);
    world?.hold(true);
  };
  const move = (event: PointerEvent) => {
    if (!finger || finger.id !== event.pointerId) return;
    const [dx, dy] = [event.clientX - finger.x, event.clientY - finger.y];
    finger.far += Math.hypot(dx, dy);
    finger.x = event.clientX;
    finger.y = event.clientY;
    if (finger.far > TAP && !held) world?.turn(dx, dy);
  };
  const up = (event: PointerEvent) => {
    if (!finger || finger.id !== event.pointerId) return;
    if (event.type === "pointerup" && finger.far <= TAP && !held) { const box = host.getBoundingClientRect(); world?.tap(event.clientX - box.left, event.clientY - box.top); }
    finger = null;
    world?.hold(false);
  };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  for (const name of ["pointerup", "pointercancel"] as const) host.addEventListener(name, up);

  World.open(small, figureFor(avatar), look, opened).then((ready) => {
    if (closed) { ready.dispose(); return; }
    world = ready;
    ready.onEvent = onEvent;
    ready.dress(look);
    ready.steady(prefersStill());
    ready.canvas.addEventListener("webglcontextlost", () => { if (!closed) { close(); onReady(false); } });
    if (process.env.NODE_ENV === "development") Object.assign(window, { __wizard: ready });
    waiting.forEach((act) => act(ready));
    host.append(ready.canvas);
    arrange();
    ready.advance(0.016);
    ready.draw();
    last = openedAt = performance.now();
    raf = requestAnimationFrame(tick);
    onReady(true);
  }).catch((error) => { if (process.env.NODE_ENV === "development") console.error(error); if (!closed) onReady(false); });

  function close() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointermove", move);
    for (const name of ["pointerup", "pointercancel"] as const) host.removeEventListener(name, up);
    world?.canvas.remove();
    world?.dispose();
    world = null;
  }
  return {
    steer: (x, y) => world?.steer(x, y),
    climb: (way) => world?.climb(way),
    broom: () => world?.broom(),
    cast: () => world?.cast() ?? false,
    choose: (spell) => ask((w) => w.choose(spell)),
    use: () => world?.use(),
    dress: (next) => ask((w) => w.dress(next)),
    mirror: (on) => ask((w) => w.mirror(on)),
    lean: (on) => ask((w) => w.lean(on)),
    flourish: (spell) => world?.flourish(spell),
    know: (next) => ask((w) => w.know(next)),
    reveal: (id) => ask((w) => w.reveal(id)),
    refuse: (id) => ask((w) => w.refuse(id)),
    show: (id) => ask((w) => w.show(id)),
    hold: (on) => { held = on; },
    close,
  };
}
