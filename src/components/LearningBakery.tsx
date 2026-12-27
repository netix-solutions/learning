'use client';
import { BakeryPlay } from '@/components/BakeryPlay';
import { RewardItemControls } from '@/components/RewardItemControls';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { buyBakeryTreat } from '@/app/actions/train';
import { EarnTokens, RewardShop, RewardWorld, WorldPanel, WorldScene } from '@/components/RewardWorld';
import { PageControls } from '@/components/app/PageControls';
import type { TrainState } from '@/lib/train';

export function LearningBakery({ initial, preview = false, onChange }: { initial: TrainState; preview?: boolean; onChange: (state: TrainState) => void }) {
  const [state, setState] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [page, setPage] = useState(0);
  const [view, setView] = useState<'world' | 'shop'>('world');
  const requests = useRef<Record<string, string>>({});
  const collection = state.treats ?? [];
  const pages = Math.max(1, Math.ceil(collection.length / 6));
  const shownPage = Math.min(page, pages - 1);
  async function buy(id: string) {
    if (busy) return;
    setBusy(true); setMessage('');
    const request = requests.current[id] ?? crypto.randomUUID();
    requests.current[id] = request;
    try {
      const item = state.bakeryCatalog!.find(d => d.id === id)!;
      const next = preview ? { ...state, balance: state.balance - item.price, spent: state.spent + item.price, treats: [...collection, { id: request, treatId: item.id, pricePaid:item.price }] } : await buyBakeryTreat(id, request);
      setState(next); onChange(next);  delete requests.current[id];
      setPage(Math.floor(((next.treats?.length ?? 1) - 1) / 6));
      setMessage(`${item.name} added to your bakery shelf!`);
    } catch { setMessage('Your purchase could not be confirmed. Tap the same buy button to retry safely.'); }
    finally { setBusy(false); }
  }
  const shown = collection.slice(shownPage * 6, shownPage * 6 + 6);
  return <RewardWorld theme="bakery" label="My bakery shelf" title="My little bakery" subtitle={collection.length ? `${collection.length} ${collection.length === 1 ? 'treat' : 'treats'} collected` : 'Your shelves are ready.'} balance={state.balance} message={message} view={view} onView={setView} tabs={[{ id: 'world', label: 'My shelf' }, { id: 'shop', label: 'Shop' }]}>
    {view === 'world' ? <div className="world-view">
      <WorldScene ratio={1.5} backdrop="/images/bakery/bakery-shelf.webp" role="region" aria-label="Your collection. Tap an item to move or sell it.">
        <Image src="/images/bakery/bakery-shelf.webp" alt="" fill unoptimized loading="eager" sizes="(max-width: 768px) 100vw, 740px" className="object-cover" />
        <div className="reward-interactive-scene">{shown.map((d, i) => <div key={d.id} data-collected-treat className="absolute" style={{ left: `${6 + (i % 3) * 31}%`, bottom: i < 3 ? '53%' : '19%', width: '26%', height: '26%' }}><Image src={`/images/bakery/${d.treatId}.webp`} alt="" fill sizes="(max-width: 768px) 32vw, 240px" className="pointer-events-none object-contain object-bottom" style={{ transform: d.treatId === 'croissant' ? 'translateY(9%)' : undefined }} /><RewardItemControls state={state} kind="bakery" purchase={d.id} preview={preview} busy={busy} onBusy={setBusy} onChange={next => { setMessage(''); setState(next); onChange(next); }} onMessage={setMessage} /></div>)}</div>
        {!collection.length && <p className="world-empty">Your first donut costs 5 tokens</p>}
      </WorldScene>
      <WorldPanel>
        {pages > 1 && <PageControls label="My shelf" index={shownPage} count={pages} onGo={setPage} />}
        <BakeryPlay state={state} />
        {collection.length > 0 ? <p className="world-tip">Tap an item to move it, or sell it back for half its tokens.</p> : <button onClick={() => setView('shop')} className="btn-pop bg-[var(--wash)] px-5">Visit the shop</button>}
        <EarnTokens />
      </WorldPanel>
    </div> : <RewardShop label="My shelf shop" items={(state.bakeryCatalog ?? []).map(d => ({
      id: d.id, name: d.name, price: `${d.price} tokens`, owned: collection.some(p => p.treatId === d.id), disabled: busy || state.balance < d.price, onBuy: () => buy(d.id),
      button: state.balance < d.price ? `${d.price - state.balance} more to go` : 'Buy treat', buttonLabel: `Buy ${d.name} for ${d.price} tokens`,
      art: <Image src={`/images/bakery/${d.id}.webp`} alt="" fill sizes="(max-width: 640px) 160px, 230px" className="object-contain" />,
    }))} />}
  </RewardWorld>;
}
