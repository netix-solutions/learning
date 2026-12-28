import { HIDDEN } from "./beyond/parts";
import { whoNow } from "./cues";

/** Which hidden things a child has found, kept on this device. */
const place = (land: number) => `sunsharp-finds-${whoNow()}-${land}`;

/** Found on an earlier visit. Once all of them were found, a new hunt begins. */
export function foundIn(land: number): number[] {
  try {
    const found: unknown = JSON.parse(localStorage.getItem(place(land)) ?? "[]");
    return Array.isArray(found) && found.length < HIDDEN ? found.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < HIDDEN) : [];
  } catch { return []; }
}
export function keepFound(land: number, found: number[]) {
  try { localStorage.setItem(place(land), JSON.stringify(found)); } catch { /* Private browsing: the hunt starts over next time. */ }
}
