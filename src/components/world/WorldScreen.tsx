"use client";

import { useEffect, useRef } from "react";
import type { World } from "@/lib/park/run";
import { setJourney } from "@/lib/park/cues";
import type { Grade } from "@/lib/types";

export function WorldScreen({ steps, avatar }: { steps: number; avatar: string; grade: Grade; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let left = false;
    let world: World | undefined;
    setJourney({ steps, avatar });
    import("@/lib/park/run").then(({ openPark }) => { if (!left && host.current) world = openPark(host.current, { roam: () => {} }); });
    return () => { left = true; world?.close(); };
  }, [steps, avatar]);
  return <main className="app-screen"><div ref={host} className="park world-stage" /></main>;
}
