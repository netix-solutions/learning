import Link from "next/link";
import { SunBook } from "@/components/ui/Art";

function Wordmark({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return <span className={`brand-wordmark whitespace-nowrap leading-none ${onDark ? "text-white" : "text-[var(--ink)]"} ${className}`}>SunSharp</span>;
}

/** The sun-and-book emblem beside the wordmark. `onDark` is for ink backgrounds. */
export function BrandLogo({
  variant = "compact",
  href = "/",
  onDark = false,
}: {
  variant?: "compact" | "full";
  href?: string | null;
  onDark?: boolean;
}) {
  if (variant === "full") {
    return (
      <div className="flex flex-col items-center gap-3">
        <SunBook className="h-24 w-24 sm:h-28 sm:w-28" />
        <Wordmark className="text-4xl sm:text-5xl" onDark={onDark} />
      </div>
    );
  }

  const inner = (
    <span className="flex items-center gap-2">
      <SunBook className="h-10 w-10 shrink-0" />
      <Wordmark className="text-2xl" onDark={onDark} />
    </span>
  );

  return href ? <Link href={href} className="brand-link inline-flex min-h-11 items-center">{inner}</Link> : inner;
}
