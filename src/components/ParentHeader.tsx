import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { SignOutButton } from "@/components/SignOutButton";

/** The bar across every parent page. Leave `current` out during onboarding, when there is nowhere else to go. */
export function ParentHeader({ current, tools }: { current?: "family" | "billing"; tools?: ReactNode }) {
  return (
    <header className="parent-header">
      <div className="wrap parent-header-inner">
        <BrandLogo href={current ? "/parent" : null} />
        {current && (
          <nav aria-label="Parent pages">
            <Link href="/parent" aria-current={current === "family" ? "page" : undefined}>
              My family
            </Link>
            <Link href="/parent/billing" aria-current={current === "billing" ? "page" : undefined}>
              Plan &amp; billing
            </Link>
          </nav>
        )}
        <div className="parent-header-tools">
          {tools}
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
