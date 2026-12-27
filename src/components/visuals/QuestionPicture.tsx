import dynamic from "next/dynamic";
import { memo } from "react";
import { mathVisual } from "@/lib/question-visuals/math";
import { topicVisual } from "@/lib/question-visuals/topics";
import type { MathVisual, QuestionVisual, TopicVisual, VisualQuestion } from "@/lib/question-visuals/types";
import { MathPicture } from "./MathPictures";
import { SciencePicture } from "./SciencePictures";
import { SocialPicture } from "./SocialPictures";

// The map outlines are large, so they only load when a map question comes up.
const MapPicture = dynamic(() => import("./MapPictures"), { loading: () => <div style={{ height: 180 }} /> });

const MAPS = new Set(["world", "usa", "florida", "compass-rose", "globe", "map-key"]);
const SOCIAL = new Set(["market", "swap", "choice", "branches", "levels", "bill", "flag", "traffic-light", "timeline", "strip"]);
const SCIENCE = new Set(["picture", "plant", "cycle", "chain", "shadow", "moon", "moon-orbit", "solar", "earth-light", "sky", "thermometers", "tool", "weather-days", "rain-weeks", "particles", "mass", "water-cycle", "cold-glass", "magnets", "magnet-pull", "tug", "push", "circuit", "heat", "body", "soil"]);

/** Draws the picture that goes with a question. */
export function QuestionPicture({ v }: { v: QuestionVisual }) {
  if (MAPS.has(v.kind)) return <MapPicture v={v as TopicVisual} />;
  if (SOCIAL.has(v.kind)) return <SocialPicture v={v as TopicVisual} />;
  if (SCIENCE.has(v.kind)) return <SciencePicture v={v as TopicVisual} />;
  return <MathPicture v={v as MathVisual} />;
}

/** The picture under a question, or nothing when words and numbers are enough. */
export const QuestionArt = memo(function QuestionArt({ question }: { question: VisualQuestion }) {
  const visual = mathVisual(question) ?? topicVisual(question);
  return visual && <div className="question-visual"><QuestionPicture v={visual} /></div>;
});
