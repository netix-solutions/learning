"use client";

import { useState } from "react";
import Link from "next/link";
import {
  priceForKids,
  formatCents,
  BASE_PRICE_CENTS,
  EXTRA_PRICE_CENTS,
  TRIAL_DAYS,
} from "@/lib/billing";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/Avatar";

const KID_FACES = ["fox", "panda", "koala", "lion", "tiger", "frog"];

/**
 * Interactive price sheet: pick how many kids and watch the monthly price build
 * up — $4 for the first, +$2 each after.
 */
export function PriceCalculator({ max = 6 }: { max?: number }) {
  const [kids, setKids] = useState(1);
  const price = priceForKids(kids);

  return (
    <div className="price-card">
      <h2 className="price-question">How many kids?</h2>
      <div className="price-kids">
        {Array.from({ length: max }).map((_, i) => {
          const n = i + 1;
          return (
            <button
              key={n}
              onClick={() => setKids(n)}
              aria-label={`${n} ${n === 1 ? "kid" : "kids"}`}
              aria-pressed={n === kids}
              data-on={n <= kids}
            >
              <Avatar id={KID_FACES[i % KID_FACES.length]} className="h-full w-full" />
            </button>
          );
        })}
      </div>

      <p className="price-figure">
        <span key={price} className="animate-pop inline-block">
          {formatCents(price)}
        </span>
        <span className="price-per">/mo</span>
      </p>
      <p className="price-note">
        {kids === 1
          ? "for 1 kid, everything included"
          : `for ${kids} kids: ${formatCents(BASE_PRICE_CENTS)} for the first + ${formatCents(EXTRA_PRICE_CENTS)} each for ${kids - 1} more`}
      </p>

      <Link href="/signup" className="cta">
        Start your {TRIAL_DAYS}-day free trial
        <Icon name="right" size={24} />
      </Link>
      <p className="price-small">No charge today, cancel anytime</p>
    </div>
  );
}
