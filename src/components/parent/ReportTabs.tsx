"use client";

import { useState, type ReactNode } from "react";
import { PagedFlow } from "@/components/app/PagedFlow";
import { ViewTabs } from "@/components/app/ViewTabs";

/** Splits a child's report into parts, each with pages to swipe through. */
export function ReportTabs({ parts }: { parts: { id: string; label: string; content: ReactNode }[] }) {
  const [view, setView] = useState(parts[0].id);
  return (
    <>
      <ViewTabs label="Parts of this report" tabs={parts} value={view} onChange={setView} />
      {/* Every part stays on the page, so an unsaved goal is not lost when you look elsewhere. */}
      {parts.map((part) => (
        <div key={part.id} hidden={part.id !== view} className="report-part">
          <PagedFlow label={part.label}>{part.content}</PagedFlow>
        </div>
      ))}
    </>
  );
}
