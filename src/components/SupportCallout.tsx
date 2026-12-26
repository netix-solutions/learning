import {
  SUPPORT_PHONE,
  SUPPORT_PHONE_TEL,
  SUPPORT_EMAIL,
  SUPPORT_URL,
} from "@/lib/contact";
import { Icon } from "@/components/ui/Icon";

/** "Call us anytime", with the phone number first. Numbers come from `@/lib/contact`. */
export function SupportCallout({ showEmail = false }: { showEmail?: boolean }) {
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
      <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
        Visit our help center
      </a>
    </div>
  );
}
