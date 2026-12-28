import { prefersStill } from "@/lib/particles";
import { onParkCue, parkCue, parkState } from "./cues";
import { Park, type ParkFrame } from "./park";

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

/** No graphics chip, or it was taken away: practice goes on with its plain screen. */
function giveUp() {
  broken = true;
  shut?.();
  forget();
}

function start(small: boolean) {
  const opening = Park.open(small);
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

function measure(before: ParkFrame | null): ParkFrame {
  const card = box(".practice-screen :is(.quiz-card, .coach-card)");
  const dock = box(".quiz-dock");
  const top = document.querySelector(".practice-top")?.getBoundingClientRect().bottom ?? 0;
  return {
    width: innerWidth,
    height: innerHeight,
    top: Math.max(0, Math.round(top)),
    card: card.rect ? { left: Math.round(card.rect.left), top: Math.round(card.rect.top), right: Math.round(card.rect.right), bottom: Math.round(card.rect.bottom) } : card.element ? before?.card ?? null : null,
    dock: dock.rect ? Math.round(dock.rect.top) : dock.element ? before?.dock ?? null : null,
    sunTaken: !!document.querySelector(".prek-say-sun, .coach-sun, .quiz-dock-sun"),
  };
}

/** Opens the park inside `host` and keeps it running until the returned function is called. */
export function openPark(host: HTMLElement): () => void {
  if (broken) return () => {};
  clearTimeout(farewell);
  const root = document.documentElement;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const finest = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 1.5);
  const levels = [finest, finest * 0.78, finest * 0.6];
  let level = 0;
  let still = prefersStill();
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
  kept ??= start(small);
  shut = close;
  kept.then((park) => {
    if (closed) return;
    scene = park;
    host.append(scene.canvas);
    reveal();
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
    root.dataset.park = "on";
    root.toggleAttribute("data-park-sun", scene.sunShown || !!frame?.sunTaken);
    if (!prefersStill()) scene.canvas.animate([{ clipPath: "circle(0% at 50% 62%)" }, { clipPath: "circle(120% at 50% 62%)" }], { duration: 900, easing: "cubic-bezier(.5, 0, .2, 1)" });
  }

  const quiet = onParkCue((cue) => {
    if (!shown) return;
    dress();
    look();
    scene.cue(cue);
    if (still) rest();
  });
  const touch = (event: PointerEvent) => {
    const target = event.target as Element | null;
    if (!shown || still || !target?.closest(".practice-screen, .practice-loading, .round-complete")) return;
    if (target.closest("button, a, input, .quiz-card, .coach-card, .quiz-dock, .practice-top, .round-complete-inner")) return;
    scene.touch(event.clientX, event.clientY);
  };
  document.addEventListener("pointerdown", touch, { passive: true });
  const watch = setInterval(() => { if (!document.hidden && shown) look(); }, 180);

  function close() {
    if (closed) return;
    closed = true;
    shut = null;
    cancelAnimationFrame(raf);
    clearInterval(watch);
    quiet();
    document.removeEventListener("pointerdown", touch);
    scene?.canvas.remove();
    delete root.dataset.park;
    root.removeAttribute("data-park-sun");
    parkCue({ type: "gather" });
    farewell = setTimeout(forget, KEEP_MS);
  }
  return close;
}
