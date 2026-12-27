import type { ReactNode } from "react";
import { QuestionPicture } from "@/components/visuals/QuestionPicture";
import type { CoachPicture, ColumnWork, CountOff, DotGroups, Lines, Passage, SplitArea } from "@/lib/coach";

/** Puts a yellow box around the part the child still has to find. */
function withBlanks(text: string): ReactNode[] {
  return text.split(/((?<=^|[\s/])\?(?=$|[\s/])|_{2,})/).map((part, i) => (i % 2 ? <span key={i} className="coach-blank">{part === "?" ? "?" : ""}</span> : part));
}

function Written({ v }: { v: Lines }) {
  // Several short things to look at sit side by side. Working goes line by line.
  const chips = !v.point && v.lines.length > 2 && v.lines.every((line) => line.length <= 14);
  return (
    <div className={chips ? "coach-chips" : "coach-lines"} data-long={v.lines.some((line) => line.length > 26) || undefined}>
      {v.lines.map((line, i) => <p key={i} data-now={(v.point && i === v.lines.length - 1) || undefined}>{withBlanks(line)}</p>)}
    </div>
  );
}

function Column({ v }: { v: ColumnWork }) {
  return (
    <div className="coach-column" style={{ gridTemplateColumns: `auto repeat(${v.answer.length}, minmax(0, auto))` }}>
      <span />
      {v.above.map((small, i) => <small key={i} data-now={v.active === i || undefined}>{small}</small>)}
      {v.rows.map((row, r) => (
        <div key={r} className="coach-column-row">
          <span className="coach-column-op">{r === v.rows.length - 1 ? v.op : ""}</span>
          {row.map((digit, i) => (
            <span key={i} data-now={v.active === i || undefined} data-lent={(r === 0 && v.lent[i]) || undefined}>
              {r === 0 && v.given[i] && <i>1</i>}{digit}
            </span>
          ))}
        </div>
      ))}
      <hr />
      <span />
      {v.answer.map((digit, i) => <span key={i} data-now={v.active === i || undefined}>{digit === "?" ? <span className="coach-blank">?</span> : digit}</span>)}
    </div>
  );
}

function Dots({ v }: { v: DotGroups }) {
  const part = (count: number, label: string, tone: string) => count > 0 && (
    <div className="coach-dots-part" data-tone={tone}>
      <div>{Array.from({ length: count }, (_, row) => <p key={row}>{Array.from({ length: v.each }, (_, i) => <i key={i} />)}</p>)}</div>
      {label && <strong>{withBlanks(label)}</strong>}
    </div>
  );
  // Many small groups read better standing side by side than in a long, thin stack.
  const across = v.first + v.rest > 6 && v.each < v.first + v.rest;
  return <div className="coach-dots" data-across={across || undefined}>{part(v.first, v.firstLabel, "first")}{part(v.rest, v.restLabel, "rest")}</div>;
}

function Area({ v }: { v: SplitArea }) {
  const total = v.parts.reduce((sum, part) => sum + part.size, 0);
  return (
    <div className="coach-area">
      <span className="coach-area-side">{v.side}</span>
      <div>
        {v.parts.map((part, i) => (
          // A tiny ones part still needs room for its label.
          <div key={i} style={{ flexGrow: Math.max(part.size / total, 0.24) }}>
            <span>{part.size}</span>
            <strong>{withBlanks(part.value)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function Count({ v }: { v: CountOff }) {
  return (
    <div className="coach-count">
      {Array.from({ length: v.total }, (_, i) => <span key={i} data-done={i < v.tagged || undefined}>{v.item}<b>{i < v.tagged ? i + 1 : ""}</b></span>)}
    </div>
  );
}

function Reading({ v }: { v: Passage }) {
  return <p className="coach-passage">{v.before}{v.key && <mark>{v.key}</mark>}{v.key && " "}{v.after}</p>;
}

/** The picture for one step. The sentence beside it says the same thing, so it is hidden from screen readers unless it has words of its own. */
export function CoachPictureView({ v }: { v: CoachPicture }) {
  switch (v.kind) {
    case "passage": return <Reading v={v} />;
    case "lines": return <Written v={v} />;
    case "column": return <div aria-hidden="true"><Column v={v} /></div>;
    case "dot-groups": return <div aria-hidden="true"><Dots v={v} /></div>;
    case "split-area": return <div aria-hidden="true"><Area v={v} /></div>;
    case "count-off": return <div aria-hidden="true"><Count v={v} /></div>;
    default: return <div className="question-visual"><QuestionPicture v={v} /></div>;
  }
}
