"use client";

import { useParams } from "next/navigation";
import { DriftShapes } from "@/components/app/DriftShapes";
import { SubjectArt } from "@/components/ui/Art";
import { SunBuddy } from "@/components/ui/SunBuddy";

/** The moment between picking a subject and its first question. Also the route's loading screen, so the two look like one. */
export function PracticeLoading({ subject }: { subject?: string }) {
  const params = useParams<{ subject?: string }>();
  const id = subject ?? params?.subject ?? "daily";
  return (
    <main data-subject={id} className="app-screen practice-state practice-loading" role="status">
      <DriftShapes subject={id} />
      {id === "daily" ? <SunBuddy mood="joy" className="practice-loading-art" /> : <SubjectArt subject={id} className="practice-loading-art is-object" />}
      <p>Getting questions ready<span className="loading-dots" aria-hidden="true"><i /><i /><i /></span></p>
    </main>
  );
}
