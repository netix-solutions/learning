'use client';
import { TrainRide } from '@/components/TrainRide';
import { playSound } from '@/lib/sound';
import { RewardItemControls } from '@/components/RewardItemControls';
import { RewardReveal } from '@/components/RewardReveal';
import { useRef, useState } from 'react';
import { Token } from '@/components/ui/Art';
import { Icon } from '@/components/ui/Icon';
import Link from 'next/link';
import Image from 'next/image';
import { buyTrainCar, buyTrainEngine, chooseTrainEngine } from '@/app/actions/train';
import { TrainArt } from '@/components/TrainArt';
import { RecordedNarration } from '@/components/LessonNarration';
import { HOME_NARRATION } from '@/lib/home-narration';
import { experienceFor } from '@/lib/grade-experience';
import type { Grade } from '@/lib/types';
import type { TrainState, TrainEngineId } from '@/lib/train';
export function LearningTrain({initial,grade,full=false,preview=false,onChange}:{initial:TrainState;grade:Grade|null;full?:boolean;preview?:boolean;onChange?:(state:TrainState)=>void}) {
 const [state,setState]=useState(initial);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
 function update(next:TrainState){setMessage('');setState(next);onChange?.(next);}
 const requests=useRef<Record<string,string>>({});const experience=experienceFor(grade);const strip=useRef<HTMLDivElement>(null);
 async function buy(car:string){if(busy)return;setBusy(true);setMessage('');const request=requests.current[car]??crypto.randomUUID();requests.current[car]=request;
  try{const item=state.catalog.find(c=>c.id===car)!;const next=preview?{...state,balance:state.balance-item.price,spent:state.spent+item.price,cars:[...state.cars,{id:request,carId:item.id,position:state.cars.length+1,pricePaid:item.price}]}:await buyTrainCar(car,request);update(next);delete requests.current[car];setMessage(`${item.name} added to your train!`);requestAnimationFrame(()=>strip.current?.scrollTo({left:strip.current.scrollWidth,behavior:'auto'}));}
  catch{setMessage('Your purchase could not be confirmed. Tap the same buy button to retry safely.');}finally{setBusy(false);}}
 async function engineAction(engine:TrainEngineId){
  if(busy)return;setBusy(true);setMessage('');
  const owned=engine==='engine'||state.engines?.includes(engine);
  const item=state.engineCatalog?.find(e=>e.id===engine);
  const request=requests.current[engine]??crypto.randomUUID();requests.current[engine]=request;
  try {
   let next:TrainState;
   if(preview){if(!owned&&(!item||state.balance<item.price))throw new Error('Not enough tokens');next=owned?{...state,activeEngine:engine}:{...state,activeEngine:engine,engines:[...(state.engines??[]),engine],enginePurchases:[...(state.enginePurchases??[]),{id:request,engineId:engine,pricePaid:item!.price}],balance:state.balance-item!.price,spent:state.spent+item!.price};}
   else next=owned?await chooseTrainEngine(engine):await buyTrainEngine(engine,request);
   update(next);if(owned)playSound('move');delete requests.current[engine];setMessage(`${item?.name??'Classic steam engine'} is leading your train!`);
   strip.current?.scrollTo({left:0,behavior:'auto'});
  }catch{setMessage('Your engine change could not be confirmed. Tap the same button to retry safely.');}finally{setBusy(false);}
 }

 return <section aria-label="My learning train" className="reward-world" data-world="train">
  <div className="reward-world-heading"><div><h2 className="headline">All aboard!</h2><p>{state.cars.length?`${state.cars.length} ${state.cars.length===1?'car':'cars'} in your train`:'Your engine is ready.'}</p></div><div className="token-balance"><Token size={34}/><span><strong aria-label={`${state.balance} tokens`}>{state.balance}</strong><span>tokens</span></span></div></div>
  <div style={{background:experience.sky}} className="relative pt-8"><Image src="/images/dinosaurs/railway.webp" alt="" fill unoptimized loading="eager" sizes="(max-width: 768px) 100vw, 740px" className="object-cover" style={{filter:experience.setting==='night'?'brightness(.65)':undefined}}/><div ref={strip} tabIndex={0} role="region" aria-label="Your train. Scroll sideways to see every car." className="train-car-strip relative flex min-w-0 gap-1 overflow-x-auto px-4 pb-3 focus-visible:outline-2 focus-visible:outline-sky-700">
   <div className="relative w-44 shrink-0 sm:w-52"><TrainArt kind={state.activeEngine??"engine"} friendly={experience.earlyReader}/><p data-active-engine={state.activeEngine??"engine"} className="rounded-full bg-white/95 px-2 py-1 text-center text-xs font-bold text-slate-700">{state.engineCatalog?.find(e=>e.id===state.activeEngine)?.name??"Classic steam engine"}</p>{full&&state.enginePurchases?.filter(p=>p.engineId===state.activeEngine).map(p=><RewardItemControls key={p.id} state={state} kind="engines" purchase={p.id} preview={preview} busy={busy} onBusy={setBusy} onChange={update} onMessage={setMessage}/>)}</div>
   {state.cars.map((car,i)=><div key={car.id} data-train-car={car.id} className="relative w-44 shrink-0 rounded-xl p-1 sm:w-52"><TrainArt kind={car.carId}/><span className="block rounded-full bg-white/95 px-2 py-1 text-center text-xs font-bold text-slate-700">Car {i+1}</span>{full&&<RewardItemControls state={state} kind="train" purchase={car.id} preview={preview} busy={busy} onBusy={setBusy} onChange={update} onMessage={setMessage}/>}</div>)}
   {!state.cars.length&&<div className="my-6 grid w-40 shrink-0 place-items-center rounded-2xl border-2 border-dashed border-slate-400 bg-white/60 p-4 text-center font-bold text-slate-600">Your first car goes here</div>}
  </div></div>
  {full&&<TrainRide state={state}/>}
  <div className="p-5 sm:px-7"><div className="flex items-center gap-3"><p className="flex-1 text-base leading-relaxed text-slate-700">Try a question: <strong>1 token.</strong><br/>Finish a lesson: <strong>5 tokens.</strong><br/><span className="text-sm">Mistakes count, too. All reward shops share these tokens.</span></p><RecordedNarration id="home:train" text={HOME_NARRATION['home:train']} label="Hear how my train works"/></div>
   {full&&<p className="mt-4 text-sm text-slate-600">Tap a car to show its move and sell buttons. Sell back for half the tokens you paid.</p>}
   {message&&<p role="status" className="mt-4 rounded-xl bg-sky-50 p-3 font-bold text-sky-900">{message}</p>}
   {!full?<Link href="/train" className="btn-pop mt-6 bg-slate-800 px-6 text-white">Build my train <Icon name="right" size={20}/></Link>:<>{state.engineCatalog&&<div><h3 className="shop-title">Choose your engine</h3><p className="mt-1 text-slate-600">Switch engines anytime. Sell an engine back for half its original token price. Your cars stay with you.</p><div className="shop-grid">{state.engineCatalog.map(engine=>{const owned=engine.id==='engine'||state.engines?.includes(engine.id);const active=(state.activeEngine??'engine')===engine.id;return <div key={engine.id} className={`shop-card ${active?'is-active':''}`}><div className="relative"><RewardReveal owned={!!owned}><TrainArt kind={engine.id}/></RewardReveal>{state.enginePurchases?.filter(p=>p.engineId===engine.id).map(p=><RewardItemControls key={p.id} state={state} kind="engines" purchase={p.id} preview={preview} busy={busy} onBusy={setBusy} onChange={update} onMessage={setMessage}/>)}</div><h4>{engine.name}</h4><p className="shop-price"><Token size={22}/>{engine.id==='engine'?'Free':owned?'Unlocked':`${engine.price} tokens`}</p><button disabled={busy||active||(!owned&&state.balance<engine.price)} onClick={()=>engineAction(engine.id)} aria-label={owned?`Use ${engine.name}`:`Buy ${engine.name} for ${engine.price} tokens`} className="shop-buy">{active?'Leading your train':owned?'Use engine':state.balance<engine.price?`${engine.price-state.balance} more to go`:'Unlock engine'}</button></div>;})}</div></div>}<h3 className="shop-title">Choose your next car</h3><p className="mt-1 text-slate-600">Buy a car and it joins your train. You can collect more than one.</p><div className="shop-grid">{state.catalog.map(car=><div key={car.id} className="shop-card"><RewardReveal owned={state.cars.some(p=>p.carId===car.id)}><TrainArt kind={car.id}/></RewardReveal><h4>{car.name}</h4><p className="shop-price"><Token size={22}/>{car.price} tokens</p><button disabled={busy||state.balance<car.price} onClick={()=>buy(car.id)} aria-label={`Buy ${car.name} for ${car.price} tokens`} className="shop-buy">{state.balance<car.price?`${car.price-state.balance} more to go`:'Buy car'}</button></div>)}</div><Link href="/practice/daily" className="btn-pop mt-6 bg-slate-800 px-6 text-white">Practice for more tokens <Icon name="right" size={20}/></Link></>}
  </div>
 </section>;
}
