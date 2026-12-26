"use client";

import { useEffect } from "react";
import { cannons } from "@/lib/particles";

/** Confetti from both bottom corners. Bump `fire` to throw it again. */
export function Confetti({ fire, count = 90 }: { fire: number; count?: number }) {
  useEffect(() => {
    if (fire) cannons(count);
  }, [fire, count]);
  return null;
}
