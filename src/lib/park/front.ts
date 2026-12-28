import { prefersStill } from "@/lib/particles";
import { figureFor, findAt, type Find } from "@/lib/journey";
import type { ParkPose } from "./park";
import { Park } from "./park";
import { Roam, type RoamEvent } from "./roam";

/** Slower than this, twice in a row, makes the picture less fine. Slower than HOPELESS at the coarsest goes back to a still picture. */
const SLOW_MS = 27;
const HOPELESS_MS = 48;
const SAMPLE_FRAMES = 40;
/** How long a treasure is announced to visitors who asked for less motion. */
const TELL_MS = 2200;

export type FrontWorld = {
  right(streak: number): void;
  miss(): void;
  /** One step along the trail. Settles when the toy has arrived. */
  travel(steps: number): Promise<void>;
  /** From here on, visitors walk around by themselves. */
  explore(tell: (event: RoamEvent) => void): void;
  tap(x: number, y: number): void;
  drive(x: number, y: number): void;
  close(): void;
};
type Options = { steps: number; avatar: string; buddy: string; pose: () => ParkPose; onFind: (find: Find | null) => void; onLost: () => void };

/**
 * The 3D world on the front page. It draws inside `host`, which scrolls with the
 * page, makes room again whenever one of the elements `around` it changes size, and rests
 * whenever it is out of sight. Rejects where there is no real graphics chip, so the page
 * keeps its picture.
 */
export async function openFront(host: HTMLElement, around: HTMLElement[], { steps, avatar, buddy, pose, onFind, onLost }: Options): Promise<FrontWorld> {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const park = await Park.open(small, steps, [figureFor(avatar), buddy]);
  const finest = Math.min(devicePixelRatio || 1, small ? 1.75 : 1.5);
  const levels = [finest, finest * 0.78, finest * 0.6];
  const calm = prefersStill();
  let level = 0;
  let feet: Roam | null = null;
  let closed = false;
  let visible = true;
  let raf = 0;
  let last = 0;
  let sampled = 0;
  let spent = 0;
  let strikes = 0;
  let seen = "";

  /** The words stand in the sky, so what reaches up there waits until the visitor walks around. */
  const skyline = (shown: boolean) => park.realm.group.traverse((thing) => { if (thing.name === "balloon" || thing.name === "gate star") thing.visible = shown; });
  const look = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    const frame = { width, height, top: 0, card: null, dock: null, sunTaken: false, pose: pose() };
    const key = JSON.stringify(frame) + level;
    if (key === seen) return;
    seen = key;
    park.arrange(frame, levels[level]);
    if (calm && !feet) rest();
  };
  /** Lets everything come to rest at once, for visitors who asked for less motion. */
  const rest = () => { for (let i = 0; i < 80; i++) park.advance(0.05); park.draw(); };
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const gap = now - last;
    if (gap < (park.busy ? 14 : 30)) return;
    last = now;
    park.advance(Math.min(0.05, gap / 1000));
    park.draw();
    if (!park.busy || gap > 1000) { sampled = spent = 0; return; }
    spent += gap;
    if (++sampled < SAMPLE_FRAMES) return;
    const pace = spent / sampled;
    sampled = spent = 0;
    strikes = pace > SLOW_MS ? strikes + 1 : 0;
    if (strikes < 2) return;
    strikes = 0;
    if (level < levels.length - 1) { level = pace > HOPELESS_MS ? levels.length - 1 : level + 1; if (level === levels.length - 1) park.thin(); look(); }
    else if (pace > HOPELESS_MS) { close(); onLost(); }
  };
  const wake = () => {
    cancelAnimationFrame(raf);
    if (closed || !visible || document.hidden || (calm && !feet)) return;
    last = performance.now();
    sampled = spent = 0;
    raf = requestAnimationFrame(tick);
  };

  const sight = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  const shape = new ResizeObserver(look);
  function close() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    sight.disconnect();
    shape.disconnect();
    document.removeEventListener("visibilitychange", wake);
    feet?.close();
    park.canvas.remove();
    park.dispose();
  }

  park.onFind = onFind;
  skyline(false);
  park.canvas.addEventListener("webglcontextlost", () => { if (!closed) { close(); onLost(); } });
  look();
  park.settle({ stage: "round", index: 0 });
  look();
  if (calm) rest();
  else { park.advance(0.016); park.draw(); }
  host.append(park.canvas);
  if (process.env.NODE_ENV === "development") Object.assign(window, { __park: park });
  sight.observe(host);
  [host, ...around].forEach((element) => shape.observe(element));
  document.addEventListener("visibilitychange", wake);

  const cue = (next: Parameters<Park["cue"]>[0]) => { look(); park.cue(next); if (calm) rest(); };
  return {
    right: (streak) => cue({ type: "right", streak }),
    miss: () => cue({ type: "miss" }),
    async travel(to) {
      if (closed) return;
      if (calm) {
        await park.jumpTo(to);
        seen = "";
        look();
        const find = findAt(to);
        if (!find) return;
        onFind(find);
        await new Promise<void>((done) => setTimeout(done, TELL_MS));
        return;
      }
      // Out of sight nothing moves, so nobody waits for it.
      await Promise.race([park.travel(to), new Promise<void>((done) => setTimeout(done, 9000))]);
      seen = "";
      look();
    },
    explore(tell) {
      if (closed || feet) return;
      park.roam = feet = new Roam(park, tell);
      skyline(true);
      seen = "";
      look();
      feet.land();
      wake();
    },
    tap: (x, y) => feet?.tap(x, y),
    drive: (x, y) => feet?.drive(x, y),
    close,
  };
}
