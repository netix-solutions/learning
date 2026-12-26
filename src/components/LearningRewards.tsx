'use client';
import { RewardDiscoveryDialog } from '@/components/RewardDiscoveryDialog';
import { rewardDiscovery, type RewardDiscovery } from '@/lib/reward-discovery';
import { setRewardMusicTheme } from '@/lib/audio-settings';
import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { chooseRewardTheme, getMyTrain } from '@/app/actions/train';
import { LearningBakery } from '@/components/LearningBakery';
import { LearningGarden } from '@/components/LearningGarden';
import { LearningDinosaurs } from '@/components/LearningDinosaurs';
import { LearningTrain } from '@/components/LearningTrain';
import type { GardenProgress } from '@/lib/garden';
import type { TrainState, RewardTheme } from '@/lib/train';
import type { Grade } from '@/lib/types';
const WORLDS: { theme: RewardTheme; label: string; art: string }[] = [
 { theme:'garden', label:'Garden', art:'/images/garden/sunflower.webp' },
 { theme:'train', label:'Train', art:'/images/train/engine.webp' },
 { theme:'dinosaurs', label:'Dinosaurs', art:'/images/dinosaurs/triceratops.webp' },
 { theme:'bakery', label:'Bakery', art:'/images/bakery/cupcake.webp' },
];
const subscribe = () => () => {};
export function LearningRewards({grade,initialGarden=null,initialTrain,full=false,preview=false}:{grade:Grade|null;initialGarden?:GardenProgress|null;initialTrain?:TrainState;full?:boolean;preview?:boolean}) {
 const root = useRef<HTMLDivElement>(null);
 const [discovery,setDiscovery]=useState<RewardDiscovery|null>(null);
 const ready=useSyncExternalStore(subscribe,()=>true,()=>false);
 const [train,setTrain]=useState<TrainState|null>(initialTrain??null);const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [retry,setRetry]=useState(0);
 useEffect(()=>{if(initialTrain)return;let active=true;getMyTrain().then(data=>{if(active){setTrain(data);setError('');}}).catch(()=>{if(active)setError('Your rewards could not load. Please try again.');});return()=>{active=false;};},[initialTrain,retry]);
 const musicTheme=train?.theme;
 useEffect(()=>{if(full&&musicTheme)setRewardMusicTheme(musicTheme);},[full,musicTheme]);
 function update(next:TrainState) {
  if(full&&train){const added=rewardDiscovery(train,next);if(added)setDiscovery(added);}
  setTrain(next);
 }
 function closeDiscovery(){
  const name=discovery?.name;
  setDiscovery(null);
  requestAnimationFrame(()=>{
   const button=Array.from(root.current?.querySelectorAll<HTMLButtonElement>('button[aria-label]')??[]).find(button=>!button.disabled&&button.getAttribute('aria-label')?.startsWith(`Buy ${name} for `));
   const fallback=root.current?.querySelector<HTMLElement>('.train-car-strip, .reward-scene-scroll');
   (button??fallback)?.focus({preventScroll:true});
  });
 }
 function visitCollection(){
  setDiscovery(null);
  requestAnimationFrame(()=>{
   const scene=root.current?.querySelector<HTMLElement>('.train-car-strip, .reward-scene-scroll');
   scene?.focus({preventScroll:true});
   scene?.scrollIntoView({block:'center',behavior:'instant'});
  });
 }
 async function choose(theme:RewardTheme){if(busy||!train)return;setBusy(true);setError('');try{setTrain(preview?{...train,theme}:await chooseRewardTheme(theme));}catch{setError('Your choice did not save. Please try again.');}finally{setBusy(false);}}
 return <div ref={root} data-silent-click className="min-w-0" data-rewards-ready={ready}>{!full&&<h2 className="reward-heading">My rewards</h2>}<div className="reward-tabs" role="group" aria-label="Choose your reward theme">{WORLDS.map(world=><button key={world.theme} data-world={world.theme} disabled={!ready||busy||!train} aria-pressed={train?.theme===world.theme} onClick={()=>choose(world.theme)}><Image src={world.art} alt="" width={64} height={64} unoptimized/><span>{world.label}</span></button>)}</div>
 {error&&<p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-slate-700">{error}{!train&&<button onClick={()=>setRetry(n=>n+1)} className="ml-2 min-h-12 font-bold underline">Retry</button>}</p>}
 {!train&&!error&&<p role="status" className="mt-4 text-slate-600">Opening your rewards…</p>}
 {train?.theme==='train'&&<LearningTrain key={train.theme} initial={train} grade={grade} full={full} preview={preview} onChange={update}/>}
 {train?.theme==='dinosaurs'&&<LearningDinosaurs initial={train} full={full} preview={preview} onChange={update}/>}
 {train?.theme==='bakery'&&<LearningBakery initial={train} full={full} preview={preview} onChange={update}/>}
 {train?.theme==='garden'&&<LearningGarden grade={grade} initial={initialGarden} full={full}/>}
 {full&&train&&<p className="mt-4 text-sm text-slate-600">Switch themes any time. Your flowers, train cars, dinosaurs, and bakery treats stay saved. All reward shops share your token balance.</p>}
 {discovery&&<RewardDiscoveryDialog key={discovery.purchaseId} discovery={discovery} onClose={closeDiscovery} onVisit={visitCollection}/>}
 </div>;
}
