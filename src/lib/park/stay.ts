/**
 * The land each child picked to be in. It stays theirs, in My World and in practice, until
 * they pick another one. Kept on this device: without a choice, a child is in their newest land.
 */
const place = (who: string) => `sunsharp-land-${who}`;
/** Holds the choice where the browser keeps nothing. */
const picked = new Map<string, number>();

export function stayOf(who: string): number | null {
  const known = picked.get(who);
  if (known !== undefined) return known;
  try {
    const saved = localStorage.getItem(place(who));
    return saved && /^\d$/.test(saved) ? Number(saved) : null;
  } catch { return null; }
}
export function stayIn(who: string, land: number) {
  picked.set(who, land);
  try { localStorage.setItem(place(who), String(land)); } catch { /* Private browsing: the choice lasts for this visit. */ }
}
