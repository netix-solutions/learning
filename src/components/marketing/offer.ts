import { BASE_PRICE_CENTS, EXTRA_PRICE_CENTS, TRIAL_DAYS, formatCents } from "@/lib/billing";

const first = formatCents(BASE_PRICE_CENTS);
const extra = formatCents(EXTRA_PRICE_CENTS);

/** What the public pages say about money, in one place. Charging is switched on and off in the admin screens. */
export const offerFor = (billingOn: boolean) => billingOn ? {
  cta: "Start your free trial",
  short: `Free for ${TRIAL_DAYS} days, then ${first} a year for one child.`,
  full: `Free for ${TRIAL_DAYS} days, then ${first} a year for one child and ${extra} a year for each extra child. Cancel anytime.`,
  faqs: [
    { q: "How much does it cost?", a: `${first} a year covers your family account and one child. Each extra child is ${extra} a year. Every subject, the whole 3D world and the parent dashboard are included.` },
    { q: "How does the free trial work?", a: `You add a card and get ${TRIAL_DAYS} days free. Your card isn’t charged until the trial ends. Cancel during the trial and you pay nothing.` },
    { q: "Does it renew?", a: "It renews every year until you cancel. You can cancel anytime in Plan & billing, and your plan keeps working until the paid year ends." },
    { q: "Can I add a child later?", a: `Yes. A child added in the middle of a paid year costs a share of the ${extra} for the time left.` },
    { q: "I have a code. Where does it go?", a: "Type it in when you create your account." },
  ],
} : {
  cta: "Create a free account",
  short: "Free for a limited time. No card needed.",
  full: "Free for a limited time. No credit card needed.",
  faqs: [
    { q: "How much does it cost?", a: "SunSharp is free for a limited time, with no credit card needed. Every subject, the whole 3D world and the parent dashboard are included." },
    { q: "What happens when it’s no longer free?", a: "You’ll hear from us first, and you’ll only be charged if you choose to continue." },
    { q: "Can I add more than one child?", a: "Yes. Each child gets their own login, grade and place in the 3D world." },
  ],
};
