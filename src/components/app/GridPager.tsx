"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PageControls } from "./PageControls";
import { usePages } from "./usePages";

const CONTROLS = 48;
type Shape = { cols: number; rows: number };

/**
 * A grid that never runs off the screen: it works out how many tiles fit, fills
 * the space with them, and puts the rest on pages you swipe to.
 */
export function GridPager({
  items,
  label,
  minWidth,
  minHeight,
  maxCols = 8,
  maxRows = 8,
  maxHeight,
  gap = 12,
  aspect = 0.85,
  resetKey = "",
  title,
  stretchLast = false,
  className = "",
}: {
  items: { key: string; node: ReactNode }[];
  label: string;
  minWidth: number;
  minHeight: number;
  maxCols?: number;
  maxRows?: number;
  /** Stops a tile from stretching into a tower when there are only a few. */
  maxHeight?: number;
  gap?: number;
  /** Preferred width ÷ height of a tile, when everything fits and there is a choice. */
  aspect?: number;
  /** Change this to jump back to the first page, for example after a filter. */
  resetKey?: string;
  /** Shown above the tiles, with the page buttons beside it instead of below. */
  title?: ReactNode;
  stretchLast?: boolean;
  className?: string;
}) {
  const body = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [shape, setShape] = useState<Shape | null>(null);
  const total = items.length;
  const titled = Boolean(title);

  useLayoutEffect(() => {
    const element = body.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      const most = (space: number, tile: number, limit: number) => Math.max(1, Math.min(limit, Math.floor((space + gap) / (tile + gap))));
      const maxC = most(width, minWidth, maxCols);
      const maxR = most(height, minHeight, maxRows);
      let next: Shape = { cols: maxC, rows: most(titled ? height : height - CONTROLS, minHeight, maxRows) };
      // Everything fits: pick the arrangement whose tiles have the nicest shape.
      let best = Infinity;
      for (let cols = 1; cols <= maxC; cols++) {
        const rows = Math.ceil(total / cols);
        if (rows > maxR || !total) continue;
        const tile = ((width + gap) / cols - gap) / Math.min(maxHeight ?? Infinity, (height + gap) / rows - gap);
        const score = Math.abs(Math.log(tile / aspect)) + ((cols * rows - total) / total) * 0.8;
        if (score < best) { best = score; next = { cols, rows }; }
      }
      setShape((old) => (old && old.cols === next.cols && old.rows === next.rows ? old : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [total, minWidth, minHeight, maxCols, maxRows, maxHeight, gap, aspect, titled]);

  const perPage = shape ? shape.cols * shape.rows : total || 1;
  const pages = Array.from({ length: Math.max(1, Math.ceil(total / perPage)) }, (_, page) => items.slice(page * perPage, (page + 1) * perPage));
  const { index, go } = usePages(strip, pages.length, gap);
  useEffect(() => { strip.current?.scrollTo({ left: 0, behavior: "instant" }); }, [resetKey]);

  // With everything on one page, the last tile stretches over any empty places.
  const spare = stretchLast && shape && pages.length === 1 ? shape.cols * shape.rows - total : 0;
  const controls = pages.length > 1 && <PageControls index={index} count={pages.length} onGo={go} label={label} />;

  return (
    <div className={`pager grid-pager ${className}`} data-ready={shape ? "true" : undefined}>
      {title && <div className="pager-title">{title}{controls}</div>}
      <div ref={body} className="pager-body">
        <div ref={strip} className="pager-strip" data-pager role="group" aria-label={label} style={{ gap }}>
          {pages.map((page, number) => (
            <div
              key={number}
              className="grid-pager-page"
              style={{
                gap,
                gridTemplateColumns: `repeat(${shape?.cols ?? 1}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${shape?.rows ?? 1}, minmax(0, ${maxHeight ? `${maxHeight}px` : "1fr"}))`,
              }}
            >
              {page.map((item, i) => (
                <div key={item.key} className="grid-pager-cell" style={i === total - 1 && spare ? { gridColumn: `span ${spare + 1}` } : undefined}>{item.node}</div>
              ))}
            </div>
          ))}
        </div>
        {!title && controls}
      </div>
    </div>
  );
}
