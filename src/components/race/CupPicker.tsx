"use client";

import type { CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { WorldDialog } from "@/components/world/WorldDialog";
import { CUPS } from "@/lib/race/parts";

/** Which race to drive. Winning one opens the next. */
export function CupPicker({ won, onPick, onClose }: { won: number; onPick: (cup: number) => void; onClose: () => void }) {
  return <WorldDialog title="Pick a race" className="race-cup-dialog" say="Pick a race. When you win a cup, the next one opens. Each cup is a little faster." onClose={onClose}>
    <div className="race-cups">{CUPS.map((cup, i) => <button key={cup.name} type="button" disabled={i > won} onClick={() => onPick(i)} style={{ "--cup": cup.color } as CSSProperties}
      aria-label={i > won ? `${cup.name}, locked. Win the ${CUPS[i - 1].name} first.` : `${cup.name}${i < won ? ", won" : ""}`}>
      <Trophy locked={i > won} />
      <strong>{cup.name}</strong>
      <span>{i < won ? <><Icon name="check" size={20} /> You won!</> : i > won ? <><Icon name="lock" size={18} /> Win {CUPS[i - 1].name}</> : "Race now"}</span>
    </button>)}</div>
  </WorldDialog>;
}
export function Trophy({ locked = false }: { locked?: boolean }) {
  return <svg viewBox="0 0 64 64" className="race-trophy" data-locked={locked || undefined} aria-hidden="true">
    <path d="M17 14H8c0 11 4 17 12 18M47 14h9c0 11-4 17-12 18" fill="none" stroke="var(--cup)" strokeWidth="5" strokeLinecap="round" />
    <path d="M15 7h34v14c0 13-7 20-17 20S15 34 15 21Z" fill="var(--cup)" /><path d="M21 12h5v11c0 6 1 9 3 12-6-2-8-8-8-14Z" fill="#fff" opacity=".45" />
    <path d="M28 40h8v8h-8zM20 47h24v9H20z" fill="var(--cup)" /><path d="M20 52h24v4H20z" opacity=".18" />
  </svg>;
}
