"use client";

import { useState, type ReactNode } from "react";
import { FitBox } from "@/components/app/FitBox";
import { GridPager } from "@/components/app/GridPager";
import { ViewTabs } from "@/components/app/ViewTabs";

/** The family screen: one card per child, with "Add a child" on its own page. */
export function FamilyBoard({ heading, cards, addChild, adding = false }: { adding?: boolean; heading: ReactNode; cards: { key: string; node: ReactNode }[]; addChild: ReactNode }) {
  const [view, setView] = useState<"kids" | "add">(cards.length && !adding ? "kids" : "add");
  return (
    <>
      <div className="parent-top">
        <div className="min-w-0">{heading}</div>
        {cards.length > 0 && (
          <ViewTabs label="My family" tabs={[{ id: "kids", label: "My kids" }, { id: "add", label: "Add a child" }]} value={view} onChange={setView} />
        )}
      </div>
      {view === "kids" && cards.length > 0 ? (
        <GridPager
          label="My kids"
          minWidth={330}
          minHeight={196}
          maxHeight={430}
          maxCols={2}
          aspect={1.5}
          gap={14}
          items={cards.map(({ key, node }) => ({ key, node: <FitBox className="child-fit" min={0.5}>{node}</FitBox> }))}
        />
      ) : (
        <FitBox min={0.5} className="add-child-fit">{addChild}</FitBox>
      )}
    </>
  );
}
