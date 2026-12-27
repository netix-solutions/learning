import {
  SUPPORT_PHONE,
  SUPPORT_PHONE_TEL,
  SUPPORT_EMAIL,
} from "@/lib/contact";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/** "Call us anytime", with the phone number first. Numbers come from `@/lib/contact`. */
export function SupportCallout({ showEmail = false, helpLink = true }: { showEmail?: boolean; helpLink?: boolean }) {
  return (
    <div className="support-callout">
      <a
        href={`tel:${SUPPORT_PHONE_TEL}`}
        aria-label={`Call SunSharp support 24/7 at ${SUPPORT_PHONE}`}
        className="support-phone"
      >
        <Icon name="phone" size={30} />
        <span>
          <small>Call us anytime, 24/7</small>
          {SUPPORT_PHONE}
        </span>
      </a>
      {showEmail && <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>}
      {helpLink && <Link href="/support">Visit our help center</Link>}
    </div>
  );
}
