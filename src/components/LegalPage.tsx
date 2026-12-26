import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

/**
 * Shared chrome for the legal pages (Privacy Policy, Terms of Use).
 * Renders the brand header and a readable, document-style content column.
 */
export function LegalPage({
  title,
  effectiveDate,
  children,
}: {
  title: string;
  effectiveDate: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6">
      <header className="mb-8 flex items-center justify-between">
        <BrandLogo href="/" />
        <Link href="/" className="btn-pop bg-white px-5">Home</Link>
      </header>

      <article className="card-fun px-6 py-8 sm:px-10 sm:py-10">
        <h1 className="headline text-4xl sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Effective date: {effectiveDate}
        </p>

        <div className="legal-prose mt-6">{children}</div>
      </article>
    </main>
  );
}
