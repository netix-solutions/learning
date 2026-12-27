"use client";

import { PreKPicture } from "@/components/prek/PreKPicture";
import { Icon } from "@/components/ui/Icon";
import { sayPictures, type PreKChoice } from "@/lib/prek";

export function ChoicePicture({ choice }: { choice: PreKChoice }) {
  if (choice.scene) return <PreKPicture spec={choice.scene} />;
  if (choice.symbol) return <span className="prek-symbol">{choice.symbol}</span>;
  return <>
    {choice.pictures.length > 0 && <span className="prek-pictures" data-count={choice.pictures.length}>{choice.pictures.map((p, i) => <span key={i} className="prek-emoji">{p}</span>)}</span>}
    {choice.caption && <span className="prek-caption">{choice.caption}</span>}
  </>;
}

/**
 * Big picture answers. One tap answers: there is nothing to select and then confirm.
 * After a miss the right one glows, and touching it moves on, so every question ends
 * on the right answer.
 */
export function PreKTiles({ choices, answer, selected, heard = -1, disabled, onPick, onNext }: {
  choices: PreKChoice[];
  /** The right answer, once the child has answered. */
  answer: number | null;
  selected: number | null;
  /** The answer being read out now. */
  heard?: number;
  disabled: boolean;
  onPick: (choice: number) => void;
  onNext: () => void;
}) {
  // Groups and wide drawings need a whole row; single pictures sit side by side.
  const wide = choices.some((c) => c.pictures.length > 3 || c.scene?.startsWith("bar:"));
  return <div className="quiz-choices prek-choices" data-layout={wide ? "rows" : "side"} data-count={choices.length}>
    {choices.map((choice, i) => {
      const right = answer === i;
      const state = answer === null ? "" : right ? (selected === i ? "is-right answer-correct" : "is-right prek-look") : i === selected ? "is-wrong" : "is-quiet";
      return <button key={i} type="button" data-heard={heard === i} className={`answer-tile prek-tile ${state}`}
        disabled={disabled || (answer !== null && !right)}
        aria-label={`${choice.name || sayPictures(choice.pictures)}${right ? ", the answer" : ""}`}
        onClick={() => (answer === null ? onPick(i) : onNext())}>
        <ChoicePicture choice={choice} />
        {right && <Icon name="check" size={34} className="prek-check" />}
      </button>;
    })}
  </div>;
}
