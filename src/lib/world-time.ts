/**
 * How long a child can still play in My World. A round of practice gives more. The
 * database keeps the clock and holds the numbers (world_time in supabase/migrations).
 */
export type WorldTime = {
  /** Seconds left to play. On the screen, rounded up to whole minutes until the last one. */
  left: number;
  /** Seconds one round of practice gives. */
  perRound: number;
  /** Right answers until the next time is given, and how many make a round. */
  need: number;
  round: number;
};
/** Null when the clock can't be read. The world is then open without a limit. */
export function readWorldTime(data: unknown): WorldTime | null {
  const time = data as WorldTime | null;
  return Number.isFinite(time?.left) ? time : null;
}
export const minutes = (seconds: number) => { const count = Math.max(1, Math.round(seconds / 60)); return `${count} ${count === 1 ? "minute" : "minutes"}`; };
/** What gives more time, in words a child knows. */
export const moreTimeWords = ({ need, round, perRound }: WorldTime) =>
  need < round ? `${need} more right ${need === 1 ? "answer" : "answers"} and you can play again!` : `Do a practice round to play for ${minutes(perRound)} more!`;
