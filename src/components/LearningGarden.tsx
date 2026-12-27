"use client";
import { useEffect, useState } from "react";
import { Icon } from '@/components/ui/Icon';
import Link from "next/link";
import Image from "next/image";
import { getMyGarden } from "@/app/actions/garden";
import { experienceFor } from "@/lib/grade-experience";
import type { Grade } from "@/lib/types";
import type { GardenProgress } from "@/lib/garden";
import { RewardWorld, WorldPanel, WorldScene } from "@/components/RewardWorld";
import { PageControls } from "@/components/app/PageControls";

import { GardenFlowerHunt } from '@/components/GardenFlowerHunt';
import { GARDEN_FLOWERS, flowersInPatch } from '@/lib/garden-flowers';
export function GardenScene({ flowers, grade }: { flowers: number; grade?: Grade | null }) {
  const experience = experienceFor(grade);
  const visible = flowersInPatch(flowers);
  const night = experience.setting === 'night';
  return <WorldScene ratio={2} backdrop="/images/garden/garden-bed.webp" role="img" aria-label={flowers ? `A garden patch with ${visible} growing flowers` : "A sunny garden ready for your first flower"}>
    <Image src="/images/garden/garden-bed.webp" alt="" fill unoptimized loading="eager" sizes="(max-width: 768px) 100vw, 740px" className="object-cover" style={{ filter: night ? 'brightness(.62) saturate(.65)' : undefined }} />
    {night && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-indigo-950/20" />}
    {Array.from({ length: visible }, (_, i) => {
      const back = i < 5;
      return <div key={i} data-garden-flower className="absolute" style={{ left: `${6 + (i % 5) * 17 + (back ? 0 : 4)}%`, bottom: back ? '25%' : '9%', width: '16%', height: back ? '49%' : '58%', zIndex: back ? 1 : 2 }}>
        <Image src={`/images/garden/${GARDEN_FLOWERS[i % GARDEN_FLOWERS.length].id}.webp`} alt="" fill sizes="(max-width: 768px) 16vw, 120px" className="pointer-events-none object-contain object-bottom" style={{ filter: night ? 'brightness(.86)' : undefined }} />
      </div>;
    })}
    {visible === 0 && <div className="absolute bottom-[12%] left-[41%] h-[34%] w-[18%]"><Image src="/images/garden/sprout.webp" alt="" fill sizes="120px" className="object-contain object-bottom" /></div>}
  </WorldScene>;
}
export function LearningGarden({ initial, grade }: { initial: GardenProgress | null; grade?: Grade | null }) {
  const experience = experienceFor(grade);
  const [progress, setProgress] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<'world' | 'hunt'>('world');
  const [selectedPatch, setSelectedPatch] = useState<number | null>(null);
  useEffect(() => {
    if (initial) return;
    let active = true;
    getMyGarden().then(value => { if (active) { setProgress(value); setFailed(!value); } }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [initial]);
  if (!progress) return <section className="reward-world items-center justify-center p-6 text-center text-slate-700" role="status">{failed ? <>Your garden could not load. Your learning is still saved. <Link href="/garden" className="font-bold underline">Open my garden</Link></> : "Opening your garden…"}</section>;
  const { flowers, questionsTowardFlower } = progress;
  const patchCount = Math.max(1, Math.ceil(flowers / 10));
  const patch = Math.min(selectedPatch ?? patchCount, patchCount);
  const shownFlowers = patch < patchCount ? 10 : flowers;
  return <RewardWorld theme="garden" label="My learning garden" title={experience.gardenName} subtitle={flowers === 0 ? "Your first flower is on its way" : `${flowers} ${flowers === 1 ? "flower" : "flowers"} grown`} message="" view={view} onView={setView} tabs={flowers > 0 ? [{ id: 'world', label: 'My garden' }, { id: 'hunt', label: 'Flower hunt' }] : [{ id: 'world', label: 'My garden' }]}>
    {view === 'hunt' ? <GardenFlowerHunt key={patch} flowers={shownFlowers} /> : <div className="world-view">
      <GardenScene grade={grade} flowers={shownFlowers} />
      <WorldPanel>
        {patchCount > 1 && <PageControls label="Garden patches" index={patch - 1} count={patchCount} onGo={page => setSelectedPatch(page + 1)} />}
        <p className="garden-goal font-bold">Finish a lesson or try 5 questions to grow a flower.</p>
        <div className="garden-steps" role="img" aria-label={`${questionsTowardFlower} of 5 questions toward your next flower`}>
          {Array.from({ length: 5 }, (_, i) => <span key={i} data-on={i < questionsTowardFlower}>{i < questionsTowardFlower ? <Icon name="check" size={20} /> : i + 1}</span>)}
        </div>
        <p className="world-tip">{5 - questionsTowardFlower} more {5 - questionsTowardFlower === 1 ? "question" : "questions"} for your next flower. Mistakes count, too.</p>
        <Link href="/practice/daily" className="btn-pop bg-sky-700 px-5 text-white">Practice and grow <Icon name="right" size={20} /></Link>
      </WorldPanel>
    </div>}
  </RewardWorld>;
}
