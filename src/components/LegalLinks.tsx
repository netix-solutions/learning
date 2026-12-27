import Link from "next/link";
import { SUPPORT_PHONE, SUPPORT_PHONE_TEL } from "@/lib/contact";

/** The part of the website footer that every grown-up screen in the app still needs. */
export function LegalLinks() {
  return (
    <p className="legal-links">
      <a href={`tel:${SUPPORT_PHONE_TEL}`}>Help: {SUPPORT_PHONE}</a>
      <Link href="/support">Support</Link>
      <Link href="/privacy">Privacy</Link>
      <Link href="/terms">Terms</Link>
    </p>
  );
}
