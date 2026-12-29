import { prefersStill } from "@/lib/particles";
import { companions, figureFor, findAt } from "@/lib/journey";
import { arrived, goTo, hereNow, journeyNow, onJourney, onParkCue, parkCue, parkState, setTraveler, showFind, WITHOUT_WORLD } from "./cues";
import { Park, type ParkFrame } from "./park";
import { Roam, type RoamEvent } from "./roam";

/** Kept between rounds, so the park opens at once the second time. */
let kept: Promise<Park> | null = null;
let broken = false;
/** Closes the park that is on screen, if there is one. */
let shut: (() => void) | null = null;
let farewell: ReturnType<typeof setTimeout>;
const KEEP_MS = 90_000;
/** Frames slower than this, twice in a row, make the picture a little less fine. */
const SLOW_MS = 25;
const HOPELESS_MS = 45;
const SAMPLE_FRAMES = 40;
const SAMPLE_MS = 1400;
/** With this many seconds passed at once, everything in a still park has come to rest. */
const REST_SECONDS = 4;

function forget() {
  kept?.then((park) => park.dispose(), () => {});
  kept = null;
}

/** Makes room on the graphics chip for another world, such as the race track. A park on the screen stays. */
export function putAway() {
  if (shut) return;
  clearTimeout(farewell);
  forget();
}

/** No graphics chip, or it was taken away: practice goes on with its plain screen. */
function giveUp() {
  broken = true;
  shut?.();
  forget();
}

function start(small: boolean) {
  const { steps, avatar } = journeyNow();
  const opening = Park.open(small, steps, [figureFor(avatar), ...companions(journeyNow())], hereNow());
  opening.then((park) => park.canvas.addEventListener("webglcontextlost", () => { if (kept === opening) giveUp(); }), () => {});
  return opening;
}

const box = (selector: string) => {
  const element = document.querySelector<HTMLElement>(selector);
  // Something still sliding in has no place yet.
  if (!element || element.getAnimations().some((a) => a.playState !== "finished" && a.effect?.getTiming().iterations !== Infinity)) return { element, rect: null };
  const rect = element.getBoundingClientRect();
  return { element, rect: rect.width ? rect : null };
};

const NOWHERE = { element: null, rect: null };
function measure(before: ParkFrame | null): ParkFrame {
  // During a trip the page steps aside, and the whole screen belongs to the world.
  const clear = "traveling" in document.documentElement.dataset;
  const card = clear ? NOWHERE : box(".practice-screen :is(.quiz-card, .coach-card)");
  const dock = clear ? NOWHERE : box(".quiz-dock");
  const top = document.querySelector(".practice-top, .world-top")?.getBoundingClientRect().bottom ?? 0;
  return {
    width: innerWidth,
    height: innerHeight,
    top: Math.max(0, Math.round(top)),
    card: card.rect ? { left: Math.round(card.rect.left), top: Math.round(card.rect.top), right: Math.round(card.rect.right), bottom: Math.round(card.rect.bottom) } : card.element ? before?.card ?? null : null,
    dock: dock.rect ? Math.round(dock.rect.top) : dock.element ? before?.dock ?? null : null,
    sunTaken: !clear && !!document.querySelector(".prek-say-sun, .coach-sun, .quiz-dock-sun"),
  };
}

export type World = {
  /** Goes to another land. */
  visit(land: number): Promise<void>;
  /** Walks: x to the right and y ahead, together at most 1 long. 0, 0 stops. */
  drive(x: number, y: number): void;
  close(): void;
};
export type WorldOptions = {
  /** Walking around freely, instead of standing behind a round of practice. */
  roam?: (event: RoamEvent) => void;
  /** The world is on the screen, or this device cannot show it. */
  onReady?: (works: boolean) => void;
};
/** Opens the world inside `host` and keeps it running until it is closed. */
export function openPark(host: HTMLElement, { roam, onReady }: WorldOptions = {}): World {
  const nothing: World = { visit: async () => {}, drive: () => {}, close: () => {} };
  if (broken) { onReady?.(false); return nothing; }
  clearTimeout(farewell);
  const root = document.documentElement;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const finest = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 1.5);
  const levels = [finest, finest * 0.78, finest * 0.6];
  let level = 0;
  // Walking around is the child's own doing, so it still moves for those who asked for less motion.
  let still = prefersStill() && !roam;
  let closed = false;
  let shown = false;
  let raf = 0;
  let last = 0;
  let frame: ParkFrame | null = null;
  let seen = "";
  let sampled = 0;
  let spent = 0;
  let strikes = 0;
  let openedAt = 0;

  let scene: Park;
  let feet: Roam | null = null;
  kept ??= start(small);
  shut = () => { close(); onReady?.(false); };
  kept.then(async (park) => {
    const { steps, avatar } = journeyNow();
    await Promise.all([park.hero.become(figureFor(avatar)), park.bring(companions(journeyNow()))]);
    if (steps !== park.steps || hereNow() !== park.realm.land) await park.jumpTo(steps, hereNow());
    if (closed) return;
    scene = park;
    if (roam) park.roam = feet = new Roam(park, roam);
    host.append(scene.canvas);
    if (process.env.NODE_ENV === "development") Object.assign(window, { __park: scene });
    reveal();
    onReady?.(true);
  }).catch(giveUp);

  const rest = () => {
    for (let i = 0; i < REST_SECONDS * 20; i++) scene.advance(0.05);
    scene.draw();
  };
  const look = () => {
    const next = measure(frame);
    const key = JSON.stringify(next) + level;
    if (key === seen) return;
    seen = key;
    frame = next;
    scene.arrange(next, levels[level]);
    root.toggleAttribute("data-park-sun", shown && (scene.sunShown || next.sunTaken));
    if (still && shown) rest();
  };
  const dress = () => {
    const screen = document.querySelector("[data-subject]");
    const color = screen && getComputedStyle(screen).getPropertyValue("--subject").trim();
    if (color) scene.dress(color);
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const gap = now - last;
    // Full speed while something happens, half speed while the park only sways.
    if (document.hidden || gap < (scene.busy ? 14 : 30)) return;
    last = now;
    scene.advance(Math.min(0.05, gap / 1000));
    scene.draw();
    root.toggleAttribute("data-park-sun", scene.sunShown || !!frame?.sunTaken);
    if (!scene.busy || gap > 1000 || now - openedAt < 1500) { sampled = spent = 0; return; }
    spent += gap;
    if (++sampled < SAMPLE_FRAMES && spent < SAMPLE_MS) return;
    const pace = spent / sampled;
    sampled = spent = 0;
    strikes = pace > SLOW_MS ? strikes + 1 : 0;
    if (strikes < 2) return;
    strikes = 0;
    if (level < levels.length - 1) { level = pace > HOPELESS_MS ? levels.length - 1 : level + 1; if (level === levels.length - 1) scene.thin(); look(); }
    else if (pace > HOPELESS_MS) { still = true; cancelAnimationFrame(raf); rest(); }
  };

  function reveal() {
    shown = true;
    dress();
    look();
    scene.settle(parkState());
    if (still) rest();
    else { scene.advance(0.016); scene.draw(); last = openedAt = performance.now(); raf = requestAnimationFrame(tick); }
    // The colored screen opens like an eye, and the park is behind it.
    const screen = document.querySelector<HTMLElement>(".practice-screen, .practice-state, .round-complete");
    if (screen) host.style.backgroundColor = getComputedStyle(screen).backgroundColor;
    scene.onFind = showFind;
    if (!roam) setTraveler(async (steps) => {
      if (closed) return;
      if (still) {
        await scene.jumpTo(steps, hereNow());
        look();
        rest();
        const find = findAt(steps);
        if (find) { showFind(find); await new Promise((done) => setTimeout(done, WITHOUT_WORLD)); }
        return;
      }
      look();
      await scene.travel(steps);
    });
    root.dataset.park = "on";
    root.toggleAttribute("data-park-sun", scene.sunShown || !!frame?.sunTaken);
    if (!prefersStill()) void scene.iris(true);
  }

  const dressed = onJourney(() => {
    if (!shown) return;
    void scene.hero.become(figureFor(journeyNow().avatar));
    // Another land was picked on the page in front of the world.
    if (!roam && hereNow() !== scene.realm.land) void scene.visit(hereNow()).then(() => { if (still && !closed) rest(); });
    void scene.bring(companions(journeyNow())).then((changed) => { if (changed && still && !closed) rest(); });
  });
  const quiet = onParkCue((cue) => {
    if (!shown || roam) return;
    dress();
    look();
    scene.cue(cue);
    if (still) rest();
  });
  const touch = (event: PointerEvent) => {
    const target = event.target as Element | null;
    if (!shown || still || !target?.closest(".practice-screen, .practice-loading, .round-complete")) return;
    if (scene.hasten()) return;
    if (target.closest("button, a, input, .quiz-card, .coach-card, .quiz-dock, .practice-top, .round-complete-inner")) return;
    scene.touch(event.clientX, event.clientY);
  };
  // Walking: a tap goes somewhere, a drag looks around.
  let finger: { id: number; x: number; y: number; fromX: number; fromY: number; far: boolean } | null = null;
  const down = (event: PointerEvent) => { if (feet && !finger) { finger = { id: event.pointerId, x: event.clientX, y: event.clientY, fromX: event.clientX, fromY: event.clientY, far: false }; feet.hold(true); host.setPointerCapture?.(event.pointerId); } };
  const move = (event: PointerEvent) => {
    if (!feet || event.pointerId !== finger?.id) return;
    if (Math.hypot(event.clientX - finger.fromX, event.clientY - finger.fromY) > 12) finger.far = true;
    if (finger.far) feet.turn(event.clientX - finger.x);
    finger.x = event.clientX;
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId !== finger?.id) return;
    if (feet && !finger.far && event.type === "pointerup") feet.tap(event.clientX, event.clientY);
    finger = null;
    feet?.hold(false);
  };
  if (roam) { host.addEventListener("pointerdown", down); host.addEventListener("pointermove", move); host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up); }
  else document.addEventListener("pointerdown", touch, { passive: true });
  const watch = setInterval(() => { if (!document.hidden && shown) look(); }, 180);

  function close() {
    if (closed) return;
    closed = true;
    shut = null;
    cancelAnimationFrame(raf);
    clearInterval(watch);
    quiet();
    dressed();
    setTraveler(null);
    showFind(null);
    arrived();
    document.removeEventListener("pointerdown", touch);
    host.removeEventListener("pointerdown", down); host.removeEventListener("pointermove", move); host.removeEventListener("pointerup", up); host.removeEventListener("pointercancel", up);
    if (feet) { feet.close(); scene.roam = null; }
    scene?.canvas.remove();
    delete root.dataset.park;
    root.removeAttribute("data-park-sun");
    parkCue({ type: "gather" });
    farewell = setTimeout(forget, KEEP_MS);
  }
  return {
    visit: async (land) => { if (!feet || closed) return; goTo(land); await scene.visit(land); },
    drive: (x, y) => feet?.drive(x, y),
    close,
  };
}
