import type { CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { CHEST_EVERY, nextFind, nextFindWords, STEP_POINTS, type Progress } from "@/lib/journey";

/** The way to the next chest or land, filling up with every right answer: no reading needed. */
export function TrailPips({ progress }: { progress: Progress }) {
  const { left, find } = nextFind(progress.steps);
  const done = CHEST_EVERY - left + progress.part / STEP_POINTS;
  return <span className="trail-pips" role="img" aria-label={nextFindWords(progress)}>
    {Array.from({ length: CHEST_EVERY }, (_, i) => <i key={i} data-on={i + 1 <= done} style={{ "--fill": `${Math.round(Math.max(0, Math.min(1, done - i)) * 100)}%` } as CSSProperties} />)}
    <Icon name={progress.gate ? "lock" : find.kind === "land" ? "world" : "gift"} size={24} />
  </span>;
}
