import { figureFor } from "@/lib/journey";
import { putAway } from "@/lib/park/run";
import { prefersStill } from "@/lib/particles";
import { Motor } from "./motor";
import type { RaceLook } from "./parts";
import { Speedway, type RaceEvent, type RaceFrame, type RaceStatus } from "./speedway";

/** Who may turn up in the other cars. */
const DRIVERS = ["robot", "panda", "pirate", "tiger", "astronaut", "frog", "superhero", "bunny"];
/** Frames slower than this, twice in a row, make the picture a little less fine. */
const SLOW_MS = 25;
const HOPELESS_MS = 45;
const SAMPLE_FRAMES = 40;
const SAMPLE_MS = 1400;

export type Race = {
  steer(x: number, y: number): void;
  boost(): boolean;
  dress(look: RaceLook): void;
  tune(owned: string[]): void;
  garage(): void;
  /** Lines up for a race. */
  line(cup: number): void;
  free(): void;
  /** Holds everything still, for example when playing time is over. */
  hold(on: boolean): void;
  close(): void;
};
type Options = {
  avatar: string;
  look: RaceLook;
  owned: string[];
  onReady: (works: boolean) => void;
  onEvent: (event: RaceEvent) => void;
  /** Several times a second. */
  onStatus: (status: RaceStatus) => void;
};

/** The part of the screen the garage leaves free. */
function measure(): RaceFrame {
  const [width, height] = [innerWidth, innerHeight];
  const top = document.querySelector(".world-top")?.getBoundingClientRect().bottom ?? 0;
  const panel = document.querySelector(".race-garage")?.getBoundingClientRect();
  const free = { left: 0, top, right: width, bottom: height };
  if (panel?.width) { if (panel.width < width * 0.8 && panel.left > width * 0.2) free.right = panel.left; else free.bottom = panel.top; }
  return { width, height, free };
}

/** Opens the race track inside `host` and keeps it running until it is closed. */
export function openRace(host: HTMLElement, { avatar, look, owned, onReady, onEvent, onStatus }: Options): Race {
  putAway();
  const small = Math.min(innerWidth, innerHeight) < 600;
  const finest = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 1.5);
  const levels = [finest, finest * 0.78, finest * 0.6];
  const motor = new Motor();
  let level = 0;
  let closed = false;
  let held = false;
  let way: Speedway | null = null;
  let raf = 0;
  let last = 0;
  let told = 0;
  let measured = 0;
  let openedAt = 0;
  let seen = "";
  let sampled = 0;
  let spent = 0;
  let strikes = 0;
  /** What was asked for while the track was still being built. */
  const waiting: ((way: Speedway) => void)[] = [];
  const ask = (act: (way: Speedway) => void) => { if (way) act(way); else waiting.push(act); };

  const arrange = () => {
    const frame = measure();
    const key = JSON.stringify(frame) + level;
    if (key === seen || !way) return;
    seen = key;
    way.arrange(frame, levels[level]);
  };
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const gap = now - last;
    if (!way || document.hidden || held || gap < 14) return;
    last = now;
    if (now - measured > 180) { measured = now; arrange(); }
    // Fast cars need short steps, also on a slow device.
    const passed = Math.min(0.1, gap / 1000);
    const steps = Math.ceil(passed / 0.034);
    for (let i = 0; i < steps; i++) way.advance(passed / steps);
    way.draw();
    const { me, power, mode } = way;
    motor.run(Math.min(1, Math.abs(me.v) / power.top), mode === "garage" ? 0 : me.push, me.turbo > 0);
    if (now - told > 90) { told = now; onStatus(way.status); }
    if (gap > 1000 || now - openedAt < 1500) { sampled = spent = 0; return; }
    spent += gap;
    if (++sampled < SAMPLE_FRAMES && spent < SAMPLE_MS) return;
    const pace = spent / sampled;
    sampled = spent = 0;
    strikes = pace > SLOW_MS ? strikes + 1 : 0;
    if (strikes < 2 || level === levels.length - 1) return;
    strikes = 0;
    level = pace > HOPELESS_MS ? levels.length - 1 : level + 1;
    if (level === levels.length - 1) way.thin();
    // A new size empties the picture, so it is drawn again before anyone sees it.
    arrange();
    way.draw();
  };
  const hide = () => { if (document.hidden) motor.hush(); };
  document.addEventListener("visibilitychange", hide);

  const own = figureFor(avatar);
  Speedway.open(small, own, look, DRIVERS.filter((name) => name !== own)).then((opened) => {
    if (closed) { opened.dispose(); return; }
    way = opened;
    way.onEvent = onEvent;
    way.tune(owned);
    way.steady(prefersStill());
    way.canvas.addEventListener("webglcontextlost", () => { if (!closed) { close(); onReady(false); } });
    if (process.env.NODE_ENV === "development") Object.assign(window, { __race: way });
    waiting.forEach((act) => act(opened));
    host.append(way.canvas);
    arrange();
    way.advance(0.016);
    way.draw();
    last = openedAt = performance.now();
    raf = requestAnimationFrame(tick);
    onReady(true);
  }).catch(() => { if (!closed) onReady(false); });

  function close() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", hide);
    motor.stop();
    way?.canvas.remove();
    way?.dispose();
    way = null;
  }
  return {
    steer: (x, y) => way?.steer(x, y),
    boost: () => way?.boost() ?? false,
    dress: (next) => ask((w) => w.car.dress(next)),
    tune: (next) => ask((w) => w.tune(next)),
    garage: () => ask((w) => { w.garage(); motor.hush(); }),
    line: (cup) => ask((w) => w.line(cup)),
    free: () => ask((w) => w.free()),
    hold: (on) => { held = on; if (on) motor.hush(); },
    close,
  };
}
