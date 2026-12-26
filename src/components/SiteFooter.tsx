import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import {
  SUPPORT_PHONE,
  SUPPORT_PHONE_TEL,
  SUPPORT_EMAIL,
  SUPPORT_URL,
} from "@/lib/contact";

/** App-wide footer for public and parent pages. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="site-footer-grid">
          <div className="max-w-sm">
            <BrandLogo href="/" onDark />
            <p className="mt-4 text-[17px] leading-relaxed">
              Little practice. Big discoveries. Playful K–5 learning in math, reading
              &amp; science.
            </p>
          </div>
          <div>
            <h2>Support, 24/7</h2>
            <a href={`tel:${SUPPORT_PHONE_TEL}`} className="footer-phone">{SUPPORT_PHONE}</a>
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">Help center</a>
          </div>
          <div>
            <h2>Explore</h2>
            <Link href="/kids">Kids log in</Link>
            <Link href="/login">Parents log in</Link>
            <Link href="/about">About</Link>
            <Link href="/pricing">Pricing</Link>
          </div>
          <div>
            <h2>The details</h2>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Use</Link>
            <Link href="/music-credits">Music &amp; sound credits</Link>
          </div>
        </div>
        <div className="site-footer-end">
          <p>
            © {new Date().getFullYear()}{" "}
            <a href="https://netixsolutions.com" target="_blank" rel="noopener noreferrer">Netix Solutions, LLC</a>. All rights reserved.
          </p>
          <p>Made in America</p>
        </div>
      </div>
    </footer>
  );
}
