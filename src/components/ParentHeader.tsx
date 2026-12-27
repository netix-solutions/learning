import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { Icon } from "@/components/ui/Icon";
import { isNativeRequest } from "@/lib/native-request";
import { SignOutButton } from "@/components/SignOutButton";

/** The bar across every parent page. In the iPhone and iPad app, "Account" stands in for the plan and prices. Leave `current` out during onboarding, when there is nowhere else to go. */
export async function ParentHeader({ current }: { current?: "family" | "billing" | "account" }) {
  const native = await isNativeRequest();
  return (
    <header className="parent-header">
      <div className="wrap parent-header-inner">
        <BrandLogo href={current ? "/parent" : null} />
        {current && (
          <nav aria-label="Parent pages">
            <Link href="/parent" aria-current={current === "family" ? "page" : undefined}>
              <Icon name="smile" />
              My family
            </Link>
            {native ? (
              <Link href="/parent/account" aria-current={current === "account" ? "page" : undefined}>
                <Icon name="user" />
                Account
              </Link>
            ) : (
              <Link href="/parent/billing" aria-current={current === "billing" || current === "account" ? "page" : undefined}>
                <Icon name="card" />
                Plan &amp; billing
              </Link>
            )}
          </nav>
        )}
        <div className="parent-header-tools">
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
