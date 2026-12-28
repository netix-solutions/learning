"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { readWorldTime, type WorldTime } from "@/lib/world-time";

/** How often playing is reported, in seconds. The database counts gaps of up to 30. */
const REPORT_EVERY = 10;
/** The clock on the screen follows the database when they are further apart than this, in seconds. */
const DRIFT = 4;

export async function tellWorldTime(step?: "start" | "play" | "stop") {
  try {
    const { data, error } = await createClient().rpc("world_time", step ? { p_step: step } : {}).abortSignal(AbortSignal.timeout(8000));
    return error ? null : readWorldTime(data);
  } catch { return null; }
}

/** The time as the screen says it: whole minutes, then seconds in the last one. */
const shown = (left: number) => (left > 60 ? Math.ceil(left / 60) * 60 : Math.ceil(left));

/** Counts down while the child is playing and the app is on the screen. */
export function useWorldTime(first: WorldTime | null, playing: boolean, preview: boolean) {
  const [time, setTime] = useState(first && { ...first, left: shown(first.left) });
  const left = useRef(first?.left ?? 0);
  const limited = time !== null;
  const over = time?.left === 0;

  // A page the browser kept from before a round of practice still shows the old time.
  useEffect(() => {
    if (preview) return;
    let gone = false;
    void tellWorldTime().then((fresh) => { if (fresh && !gone) { left.current = fresh.left; setTime({ ...fresh, left: shown(fresh.left) }); } });
    return () => { gone = true; };
  }, [preview]);

  useEffect(() => {
    if (!limited || !playing || over) return;
    let gone = false;
    let last = performance.now();
    let since = 0;
    const report = async (step: "start" | "play" | "stop") => {
      since = 0;
      const fresh = preview ? null : await tellWorldTime(step);
      if (gone || !fresh) return;
      if (fresh.left === 0 || Math.abs(fresh.left - left.current) > DRIFT) left.current = fresh.left;
      setTime({ ...fresh, left: shown(left.current) });
    };
    const tick = setInterval(() => {
      const now = performance.now();
      const passed = (now - last) / 1000;
      last = now;
      if (document.hidden) return;
      // A device that slept was not playing.
      left.current = Math.max(0, left.current - Math.min(passed, 2));
      since += passed;
      setTime((was) => (was && was.left !== shown(left.current) ? { ...was, left: shown(left.current) } : was));
      if (since >= REPORT_EVERY) void report("play");
    }, 1000);
    const turn = () => { last = performance.now(); void report(document.hidden ? "stop" : "start"); };
    document.addEventListener("visibilitychange", turn);
    if (!document.hidden) void report("start");
    return () => {
      gone = true;
      clearInterval(tick);
      document.removeEventListener("visibilitychange", turn);
      if (!preview) void tellWorldTime("stop");
    };
  }, [limited, playing, over, preview]);

  return time;
}
