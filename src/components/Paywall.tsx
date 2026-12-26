"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SwitchToParentButton } from "@/components/SwitchToParentButton";
import { SignOutButton } from "@/components/SignOutButton";
import { Icon } from "@/components/ui/Icon";
import { Sun } from "@/components/ui/Art";
import { SupportCallout } from "@/components/SupportCallout";

/**
 * A blocking overlay shown when the family's subscription isn't active (trial
 * ended, no active plan). It covers the page so content can't be used until the
 * parent subscribes.
 *
 * The paid boundary that actually matters — kids' practice — is enforced
 * server-side (see the practice route + getStudentEntitlement); this overlay is
 * the friendly, app-wide nudge that funnels parents to checkout.
 *
 * Only rendered by the /home and /parent layouts when entitlement is locked, so
 * `show` is implicit. The parent variant self-suppresses on /parent/billing so
 * the page they need in order to subscribe always stays reachable.
 */
export function Paywall({ role }: { role: "parent" | "student" }) {
  const pathname = usePathname();
  if (role === "parent" && pathname?.startsWith("/parent/billing")) return null;

  return (
    <div className="p-scrim" role="dialog" aria-modal="true" aria-labelledby="paywall-title">
      <div className="p-dialog animate-pop">
        <Sun className="p-dialog-art" />
        {role === "parent" ? (
          <>
            <h2 id="paywall-title">Your free trial has ended</h2>
            <p>
              Subscribe to keep your learners going all summer, from{" "}
              <strong>$4/mo</strong>. Their progress is saved and waiting!
            </p>
            <Link href="/parent/billing" className="p-button my-6 w-full">
              See plans &amp; subscribe
              <Icon name="right" />
            </Link>
            <SupportCallout />
          </>
        ) : (
          <>
            <h2 id="paywall-title">Time to ask a grown-up!</h2>
            <p>
              Your learning is paused. A grown-up can unlock it from their
              account. Don&apos;t worry, everything you earned is saved!
            </p>
            {/* Escape routes so the kid isn't stuck: a grown-up can take over
                this device (parent password), or sign out to log in fresh. */}
            <div className="mt-6 flex flex-wrap gap-2">
              <SwitchToParentButton />
              <SignOutButton />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
