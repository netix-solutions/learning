// What SunSharp costs: $10 a year for the first child, plus $4 a year for each
// extra child. In Stripe this is one yearly "graduated tiered" price, with the
// subscription quantity = number of kids:
//   tier 1 (up to 1):   flat_amount = 1000
//   tier 2 (up to inf): unit_amount = 400
// Change both together (STRIPE_PRICE_ID points at the Stripe price).
//
// Billing always lives on the PARENT account, never on a child record, in
// keeping with the app's COPPA posture.

export const BASE_PRICE_CENTS = 1000; // first kid, per year
export const EXTRA_PRICE_CENTS = 400; // each additional kid, per year
export const TRIAL_DAYS = 7;
export const MAX_KIDS = 10; // most kids on one account

/** Yearly price (in cents) for a given number of kids. */
export function priceForKids(kids: number): number {
  if (kids <= 0) return 0;
  return BASE_PRICE_CENTS + EXTRA_PRICE_CENTS * (kids - 1);
}

/** "$10", "$3.27" */
export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

/** A whole number of kids an account can have, from anything a person or link sends. */
export function kidsFrom(value: unknown): number {
  const kids = Math.floor(Number(value));
  return Number.isFinite(kids) ? Math.min(MAX_KIDS, Math.max(1, kids)) : 1;
}

/** Adding a child mid-year costs the share of the yearly extra that is left. */
export function restOfYearCents(periodEnd: string | null, now = Date.now()): number {
  if (!periodEnd) return EXTRA_PRICE_CENTS;
  const left = (new Date(periodEnd).getTime() - now) / (365 * 86_400_000);
  return Math.round(EXTRA_PRICE_CENTS * Math.min(1, Math.max(0, left)));
}

// Stripe statuses where a plan exists but its payment did not go through.
export const UNPAID_STATUSES = ["past_due", "unpaid", "incomplete"];
