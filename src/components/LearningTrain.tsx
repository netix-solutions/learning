'use client';
import { TrainRide } from '@/components/TrainRide';
import { playSound } from '@/lib/sound';
import { RewardItemControls } from '@/components/RewardItemControls';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { buyTrainCar, buyTrainEngine, chooseTrainEngine } from '@/app/actions/train';
import { TrainArt } from '@/components/TrainArt';
import { experienceFor } from '@/lib/grade-experience';
import { EarnTokens, RewardShop, RewardWorld, WorldPanel } from '@/components/RewardWorld';
import type { Grade } from '@/lib/types';
import type { TrainState, TrainEngineId } from '@/lib/train';
export function LearningTrain({initial,grade,preview=false,onChange}:{initial:TrainState;grade:Grade|null;preview?:boolean;onChange?:(state:TrainState)=>void}) {
 const [state,setState]=useState(initial);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [view,setView]=useState<'world'|'engines'|'cars'>('world');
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

 const controls=(kind:'engines'|'train',purchase:string)=><RewardItemControls key={purchase} state={state} kind={kind} purchase={purchase} preview={preview} busy={busy} onBusy={setBusy} onChange={update} onMessage={setMessage}/>;
 return <RewardWorld theme="train" label="My learning train" title="All aboard!" subtitle={state.cars.length?`${state.cars.length} ${state.cars.length===1?'car':'cars'} in your train`:'Your engine is ready.'} balance={state.balance} message={message} view={view} onView={setView} tabs={[{id:'world',label:'My train'},{id:'cars',label:'Cars'},{id:'engines',label:'Engines'}]}>
  {view==='world'&&<div className="world-view">
   <div className="world-scene train-scene" style={{background:experience.sky}}>
    <Image src="/images/dinosaurs/railway.webp" alt="" fill unoptimized loading="eager" sizes="(max-width: 768px) 100vw, 740px" className="object-cover" style={{filter:experience.setting==='night'?'brightness(.65)':undefined}}/>
    <div ref={strip} tabIndex={0} role="region" aria-label="Your train. Swipe sideways to see every car." className="train-car-strip">
     <div className="train-vehicle"><TrainArt kind={state.activeEngine??"engine"} friendly={experience.earlyReader}/><p data-active-engine={state.activeEngine??"engine"}>{state.engineCatalog?.find(e=>e.id===state.activeEngine)?.name??"Classic steam engine"}</p>{state.enginePurchases?.filter(p=>p.engineId===state.activeEngine).map(p=>controls('engines',p.id))}</div>
     {state.cars.map((car,i)=><div key={car.id} data-train-car={car.id} className="train-vehicle"><TrainArt kind={car.carId}/><p>Car {i+1}</p>{controls('train',car.id)}</div>)}
     {!state.cars.length&&<button onClick={()=>setView('cars')} className="train-first-car">Add your first car</button>}
    </div>
   </div>
   <WorldPanel><TrainRide state={state}/>{state.cars.length>0&&<p className="world-tip">Tap a car to move it, or sell it back for half its tokens.</p>}<EarnTokens/></WorldPanel>
  </div>}
  {view==='engines'&&<RewardShop label="Engines" items={(state.engineCatalog??[]).map(engine=>{const owned=engine.id==='engine'||!!state.engines?.includes(engine.id);const active=(state.activeEngine??'engine')===engine.id;return {
   id:engine.id,name:engine.name,owned,active,art:<TrainArt kind={engine.id}/>,controls:state.enginePurchases?.filter(p=>p.engineId===engine.id).map(p=>controls('engines',p.id)),
   price:engine.id==='engine'?'Free':owned?'Unlocked':`${engine.price} tokens`,disabled:busy||active||(!owned&&state.balance<engine.price),onBuy:()=>engineAction(engine.id),
   buttonLabel:owned?`Use ${engine.name}`:`Buy ${engine.name} for ${engine.price} tokens`,button:active?'Leading your train':owned?'Use engine':state.balance<engine.price?`${engine.price-state.balance} more to go`:'Unlock engine'};})}/>}
  {view==='cars'&&<RewardShop label="Train cars" items={state.catalog.map(car=>({id:car.id,name:car.name,owned:state.cars.some(p=>p.carId===car.id),art:<TrainArt kind={car.id}/>,price:`${car.price} tokens`,disabled:busy||state.balance<car.price,onBuy:()=>buy(car.id),buttonLabel:`Buy ${car.name} for ${car.price} tokens`,button:state.balance<car.price?`${car.price-state.balance} more to go`:'Buy car'}))}/>}
 </RewardWorld>;
}
