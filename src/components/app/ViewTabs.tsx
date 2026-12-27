import type { CSSProperties } from "react";

/** A segmented control for switching between the parts of one screen. */
export function ViewTabs<Id extends string>({ tabs, value, onChange, label }: { tabs: readonly { id: Id; label: string }[]; value: Id; onChange: (id: Id) => void; label: string }) {
  return (
    <div className="view-tabs" role="group" aria-label={label} style={{ "--tab": tabs.findIndex((tab) => tab.id === value), "--tabs": tabs.length } as CSSProperties}>
      <span className="view-tabs-pill" aria-hidden="true" />
      {tabs.map((tab) => (
        <button key={tab.id} type="button" aria-pressed={tab.id === value} onClick={() => onChange(tab.id)}>{tab.label}</button>
      ))}
    </div>
  );
}
