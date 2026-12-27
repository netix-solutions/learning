import type { CSSProperties } from "react";

const SHAPES: Record<string, string[]> = {
  math: ["+", "×", "7", "−", "3", "÷", "=", "5"],
  reading: ["a", "B", "c", "?", "D", "e", "“", "g"],
  history: ["XI", "IV", "?", "V", "X", "II", "!", "IX"],
  economics: ["$", "¢", "+", "%", "$", "=", "¢", "+"],
};
// Left edge (%), size, seconds to cross, and how far along each one starts.
const PLACES = [[4, 74, 27, 0.1], [17, 46, 21, 0.62], [30, 92, 33, 0.35], [43, 54, 24, 0.86], [55, 70, 29, 0.2], [67, 44, 20, 0.5], [79, 88, 34, 0.74], [91, 58, 25, 0.02], [11, 62, 30, 0.45], [49, 40, 19, 0.3], [73, 60, 26, 0.95], [86, 42, 22, 0.42]];

/** Quiet shapes that rise behind a colored screen, a shade lighter than the color itself. */
export function DriftShapes({ subject = "" }: { subject?: string }) {
  const glyphs = SHAPES[subject];
  return (
    <div className="drift-shapes" aria-hidden="true">
      {PLACES.map(([left, size, seconds, start], i) => (
        <span key={i} data-shape={glyphs ? "glyph" : ["ring", "dot", "square"][i % 3]} style={{ left: `${left}%`, "--size": `${size}px`, "--time": `${seconds}s`, "--start": start, "--turn": i % 2 ? 1 : -1 } as CSSProperties}>
          {glyphs?.[i % glyphs.length]}
        </span>
      ))}
    </div>
  );
}
