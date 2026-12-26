/** A segmented control for switching between the parts of one screen. */
export function ViewTabs<Id extends string>({ tabs, value, onChange, label }: { tabs: readonly { id: Id; label: string }[]; value: Id; onChange: (id: Id) => void; label: string }) {
  return (
    <div className="view-tabs" role="group" aria-label={label}>
      {tabs.map((tab) => (
        <button key={tab.id} type="button" aria-pressed={tab.id === value} onClick={() => onChange(tab.id)}>{tab.label}</button>
      ))}
    </div>
  );
}
