import Link from "next/link";
import { FitBox } from "@/components/app/FitBox";
import { Icon } from "@/components/ui/Icon";
import { Sun } from "@/components/ui/Art";

/** Shown to a kid when their family's subscription isn't active (billing on). */
export function PracticeLocked() {
  return (
    <main className="app-screen practice-state">
      <FitBox className="px-6 py-4" innerClassName="flex flex-col items-center text-center">
      <Sun className="h-36 w-36" />
      <h1 className="headline mt-6 max-w-lg text-4xl">
        Ask a grown-up to unlock SunSharp
      </h1>
      <p className="mt-3 text-lg">
        A parent needs an active subscription so you can keep playing and
        learning. Your progress is saved!
      </p>
      <Link
        href="/home"
        className="btn-pop mt-6 bg-sky-700 px-6 text-white"
      >
        <Icon name="left" size={20} /> Back home
      </Link>
      </FitBox>
    </main>
  );
}
