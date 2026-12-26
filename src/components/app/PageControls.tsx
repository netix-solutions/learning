import { Icon } from "@/components/ui/Icon";

/** Arrows and dots under anything that swipes sideways. */
export function PageControls({ index, count, onGo, label }: { index: number; count: number; onGo: (page: number) => void; label: string }) {
  return (
    <div className="page-controls" role="group" aria-label={`${label}: pages`}>
      <button type="button" aria-label="Previous page" disabled={index === 0} onClick={() => onGo(index - 1)}><Icon name="left" size={20} /></button>
      {count <= 8
        ? <span className="page-dots" aria-hidden="true">{Array.from({ length: count }, (_, i) => <span key={i} data-on={i === index} />)}</span>
        : <span className="page-count" aria-hidden="true">{index + 1} of {count}</span>}
      <span className="sr-only" role="status">Page {index + 1} of {count}</span>
      <button type="button" aria-label="Next page" disabled={index >= count - 1} onClick={() => onGo(index + 1)}><Icon name="right" size={20} /></button>
    </div>
  );
}
