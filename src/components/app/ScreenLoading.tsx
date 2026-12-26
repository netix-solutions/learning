/** Shown the moment a tab is tapped, in the shape of the screen that is on its way. */
export function ScreenLoading({ label, kid = true }: { label: string; kid?: boolean }) {
  return (
    <main className={`app-screen screen-loading ${kid ? "grade-home kid-page" : "wrap parent-page"}`} role="status">
      <span className="sr-only">{label}</span>
      <div className="skeleton" />
      <div className="skeleton is-tall" />
      <div className="skeleton-row"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div>
    </main>
  );
}
