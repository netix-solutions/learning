import type { ScienceObservation } from "./science-observation";
export type Grade = "PK" | "K" | "1" | "2" | "3" | "4" | "5";
export const GRADES: Grade[] = ["PK", "K", "1", "2", "3", "4", "5"];

/** Friendly label for a grade: "Pre-K", "Grade K", "Grade 3", … */
export function gradeLabel(g: string | null | undefined): string {
  if (!g) return "";
  if (g === "PK") return "Pre-K";
  return `Grade ${g}`;
}

export type Role = "parent" | "student";

export type Profile = {
  id: string;
  role: Role;
  display_name: string;
  username: string | null;
  grade: Grade | null;
  avatar: string;
  xp: number;
  streak_count: number;
  last_active_date: string | null;
  created_at: string;
};

export type Subject = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  sort: number;
};

export type PracticeQuestion = {
  id: string;
  subject_id: string;
  grade: Grade;
  prompt: string;
  choices: string[];
  standard: string | null;
  xp: number;
  // Defaults to "mcq" for the thousands of existing rows.
  kind?: QuestionKind | null;
  payload?: QuestionPayload | null;
  // Adaptive engine extras (present when served by get_adaptive_questions).
  skill?: string | null;
  focus?: "new" | "review" | "practice" | "stretch" | null;
  difficulty?: number;
  target_difficulty?: number;
};

/** How a question is answered. "mcq" is the classic pick-one-button. */
export type QuestionKind =
  | "mcq"
  | "truefalse"
  | "match"
  | "order"
  | "categorize"
  | "numberline"
  | "tapword";

/**
 * Public, answer-free display data for the non-mcq kinds (pre-shuffled so items
 * never appear in answer order). `null`/absent for mcq + truefalse, which use
 * `choices`. The correct answer is withheld server-side — see record_attempt.
 */
export type QuestionPayload = {
  numberLine?: import('./number-line').NumberLineProblem;
  observation?: ScienceObservation;
  observationQuestion?: string;
  tokens?: string[]; // tapword
  items?: string[]; // order
  label?: string; // order
  buckets?: string[]; // categorize
  left?: string[]; // match
  right?: string[]; // match / categorize
};

/**
 * What the kid submits, normalized per kind:
 *   mcq / truefalse / tapword — the chosen index (number)
 *   order      — item indices in the arranged order
 *   categorize — a bucket index for each item (item order fixed)
 *   match      — the right-index paired to each left item
 *   numberline — [direction (1 or -1), positive number of spaces]
 */
export type SubmittedAnswer = number | number[];

export type AttemptResult = {
  attempt_id?: string;
  support_used?: boolean;
  is_correct: boolean;
  correct_index: number;
  /** Generic correct answer for the new kinds (number for index-kinds, array otherwise). */
  correct: SubmittedAnswer | null;
  explanation: string | null;
  xp_earned: number;
  /** This answer's place in the current run of correct answers (1 = first). */
  combo?: number;
  /** Bonus points included in xp_earned for keeping the run going. */
  combo_bonus?: number;
  /** True when a streak shield was consumed to bridge a missed day. */
  shield_used?: boolean;
  new_xp: number;
  new_streak: number;
  new_badges: { id: string; name: string; emoji: string; description: string }[];
};

export type StudentSummary = {
  profile: {
    id: string;
    role: Role;
    display_name: string;
    grade: Grade | null;
    avatar: string;
    xp: number;
    streak_count: number;
    last_active_date: string | null;
  };
  totals: { attempts: number; correct: number; accuracy: number };
  subjects: {
    subject_id: string;
    name: string;
    emoji: string;
    color: string;
    attempts: number;
    correct: number;
  }[];
  badges: {
    id: string;
    name: string;
    emoji: string;
    description: string;
    earned_at: string;
  }[];
  recent: {
    subject_id: string;
    is_correct: boolean;
    xp_earned: number;
    created_at: string;
  }[];
};

/**
 * One row from the get_skill_mastery() RPC — a single fine-grained skill for a
 * student. NOTE: `accuracy` is a 0–1 fraction (and PostgREST may serialize the
 * numeric as a string), so derive any percentage/threshold from the integer
 * `correct` / `attempts` fields instead of trusting this column.
 */
export type SkillMastery = {
  skill: string;
  attempts: number;
  correct: number;
  accuracy: number | string | null;
  last_correct: boolean;
  last_practiced: string | null;
  state: "not_started" | "learning" | "mastered";
};

export type ChildOverview = {
  id: string;
  display_name: string;
  username: string | null;
  grade: Grade | null;
  avatar: string;
  xp: number;
  streak_count: number;
  last_active_date: string | null;
  total_attempts: number;
  total_correct: number;
  badge_count: number;
};

/**
 * Fun avatar choices for kids. These are SVG avatar ids — see the
 * `<Avatar>` component / `AVATAR_DEFS` in `src/components/Avatar.tsx` for the
 * illustrations. Re-exported from there so there's a single source of truth.
 */
export { AVATAR_IDS as AVATARS, DEFAULT_AVATAR, FREE_AVATARS } from "@/components/Avatar";

/** Map a subject color key to a tailwind gradient + accent classes. */
export const SUBJECT_THEME: Record<
  string,
  { gradient: string; ring: string; text: string; soft: string }
> = {
  blue: {
    gradient: "from-sky-400 to-blue-500",
    ring: "ring-blue-300",
    text: "text-blue-700",
    soft: "bg-blue-50",
  },
  purple: {
    gradient: "from-fuchsia-400 to-purple-500",
    ring: "ring-purple-300",
    text: "text-purple-700",
    soft: "bg-purple-50",
  },
  green: {
    gradient: "from-emerald-400 to-green-500",
    ring: "ring-emerald-300",
    text: "text-emerald-700",
    soft: "bg-emerald-50",
  },
  orange: {
    gradient: "from-amber-400 to-orange-500",
    ring: "ring-orange-300",
    text: "text-orange-700",
    soft: "bg-orange-50",
  },
  teal: {
    gradient: "from-teal-400 to-cyan-500",
    ring: "ring-teal-300",
    text: "text-teal-700",
    soft: "bg-teal-50",
  },
  red: {
    gradient: "from-rose-400 to-red-500",
    ring: "ring-red-300",
    text: "text-red-700",
    soft: "bg-red-50",
  },
  indigo: {
    gradient: "from-indigo-400 to-violet-500",
    ring: "ring-indigo-300",
    text: "text-indigo-700",
    soft: "bg-indigo-50",
  },
};

export function subjectTheme(color: string) {
  return SUBJECT_THEME[color] ?? SUBJECT_THEME.blue;
}

export type SkillProgress = {
  skill:string; attempts:number; independent_attempts:number; independent_correct:number;
  supported_attempts:number; unknown_support_attempts:number; recent_accuracy:number|string|null;
  last_practiced:string|null; target_difficulty:number; max_difficulty:number;
  state:'not_started'|'building'|'support'|'secure';
};
