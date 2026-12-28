"use client";

import { useState } from "react";
import Link from "next/link";
import { priceForKids, formatCents, BASE_PRICE_CENTS, EXTRA_PRICE_CENTS, MAX_KIDS, TRIAL_DAYS } from "@/lib/billing";
import { Icon } from "@/components/ui/Icon";

/** The price for a family: choose how many children, see the year, start the trial with that number filled in. */
export function PriceCalculator() {
  const [kids, setKids] = useState(1);
  const price = priceForKids(kids);

  return <div className="price-card">
    <p className="price-figure" aria-live="polite">{formatCents(price)}<span className="price-per"> a year</span></p>
    <p className="price-note">{kids === 1 ? "for your family account and one child" : `${formatCents(BASE_PRICE_CENTS)} with your first child, ${formatCents(EXTRA_PRICE_CENTS)} for each of the other ${kids - 1}`}</p>
    <div className="price-kids">
      <button type="button" onClick={() => setKids(kids - 1)} disabled={kids <= 1} aria-label="Fewer children"><Icon name="minus" size={26} /></button>
      <p><strong>{kids}</strong> {kids === 1 ? "child" : "children"}</p>
      <button type="button" onClick={() => setKids(kids + 1)} disabled={kids >= MAX_KIDS} aria-label="More children"><Icon name="plus" size={26} /></button>
    </div>
    <Link href={`/signup?kids=${kids}`} className="cta">Start your free trial<Icon name="right" size={24} /></Link>
    <p className="price-small">Free for {TRIAL_DAYS} days. Your card isn’t charged until the trial ends, and you can cancel anytime.</p>
  </div>;
}

/** The same card while SunSharp is free. */
export function FreeCard() {
  return <div className="price-card">
    <p className="price-figure">Free</p>
    <p className="price-note">for a limited time, for every child in your family</p>
    <Link href="/signup" className="cta">Create a free account<Icon name="right" size={24} /></Link>
    <p className="price-small">No credit card needed.</p>
  </div>;
}
