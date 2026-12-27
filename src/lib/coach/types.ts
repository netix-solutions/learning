import type { QuestionVisual } from "../question-visuals/types";

/** Written work with the digits lined up in columns, left to right. "?" is for the child to find. */
export type ColumnWork = {
  kind: "column";
  op: "+" | "−";
  rows: string[][];
  /** Small digits above the top row: a carried ten, or what is left after lending one. */
  above: (string | null)[];
  /** Columns whose top digit was crossed out because it lent a ten. */
  lent: boolean[];
  /** Columns that were given ten more. */
  given: boolean[];
  active: number | null;
  answer: string[];
};
/** Lines of writing, like a teacher adds to a board. The last one can be pointed out. */
export type Lines = { kind: "lines"; lines: string[]; point?: boolean };
/** Equal groups as rows of dots, with the easy part and the rest in two colours. */
export type DotGroups = { kind: "dot-groups"; each: number; first: number; firstLabel: string; rest: number; restLabel: string };
/** A tall problem cut into easier rectangles. */
export type SplitArea = { kind: "split-area"; side: number; parts: { size: number; value: string }[] };
/** Things to count, with number tags on the ones counted so far. */
export type CountOff = { kind: "count-off"; item: string; total: number; tagged: number };
/** A passage with the part worth reading again. */
export type Passage = { kind: "passage"; before: string; key: string; after: string };

export type CoachPicture = QuestionVisual | ColumnWork | Lines | DotGroups | SplitArea | CountOff | Passage;
export type CoachStep = { say: string; show?: CoachPicture };

/**
 * What to teach after a miss. The steps work the question almost to the end
 * and leave the last move to the child, who then answers it again.
 */
export type CoachLesson = {
  /** What went wrong, only when the wrong answer itself shows it. */
  slip: string | null;
  steps: CoachStep[];
  /** One nudge for a second miss. */
  clue: string;
};
