"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import grade from "@/assets/world/view-grade.webp";
import plan from "@/assets/world/view-plan.webp";
import skills from "@/assets/world/view-skills.webp";
import trends from "@/assets/world/view-trends.webp";

const VIEWS: { title: string; copy: string; picture: StaticImageData; alt: string }[] = [
  { title: "What to practice next", copy: "Short ideas to do together, chosen from their recent answers.", picture: plan, alt: "The Plan page for a sample child: comparing fractions and the water cycle, each with a short tip" },
  { title: "Whether it’s working", copy: "The last two weeks beside the two before. Answers they got alone are kept apart from answers with help.", picture: trends, alt: "The Trends page for a sample child, comparing two 14-day periods" },
  { title: "Where they’re strong", copy: "Growing strengths, skills that need a little support, and a way to help at home.", picture: skills, alt: "The Skills page for a sample child, with growing strengths and one skill that needs support" },
  { title: "How it fits their grade", copy: "What children are expected to learn this year, subject by subject, and how yours is doing.", picture: grade, alt: "The Grade page for a sample child, with goals in math, reading and science" },
];

/** Real pages of the parent dashboard, one at a time. */
export function ParentViews() {
  const [at, setAt] = useState(0);
  return <div className="views">
    <ul className="views-list">{VIEWS.map(({ title, copy }, i) => <li key={title}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><strong>{title}</strong><span>{copy}</span></button></li>)}</ul>
    <div className="views-screen">{VIEWS.map(({ title, picture, alt }, i) => <Image key={title} src={picture} alt={alt} hidden={i !== at} sizes="(max-width: 960px) 92vw, 760px" />)}</div>
  </div>;
}
