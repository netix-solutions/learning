'use client';
import { useEffect, useRef } from 'react';
import { FitBox } from '@/components/app/FitBox';
import Image from 'next/image';
import { cannons } from '@/lib/particles';
import { playSound } from '@/lib/sound';
import type { RewardDiscovery } from '@/lib/reward-discovery';

const THEMES = {
  train: { color: '#5cd3ff', action: 'All aboard!' },
  dinosaurs: { color: '#66e3a4', action: 'A new adventure!' },
  bakery: { color: '#ff9cc2', action: 'Fresh for your shelf!' },
  characters: { color: '#b9a5ff', action: 'This is your picture now!' },
};
export function RewardDiscoveryDialog({ discovery, onClose, onVisit }: { discovery: RewardDiscovery; onClose: () => void; onVisit: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const theme = THEMES[discovery.theme];
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    playSound('purchase');
    cannons(70);
    return () => { element?.close(); };
  }, []);
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="reward-discovery-title" aria-describedby="reward-discovery-description" className="app-dialog reward-discovery-dialog"><FitBox hug min={0.5} className="dialog-fit" innerClassName="reward-discovery-inner">
    <div className="reward-discovery-stage relative isolate overflow-hidden" style={{ backgroundColor: theme.color }}>
      <span className="sun-rays-spin" aria-hidden="true" />
      <p className="headline relative px-4 pt-7 text-center text-4xl">{discovery.firstOfKind ? 'New discovery!' : 'Another favorite!'}</p>
      <div className="reward-discovery-art relative mx-auto h-40 w-[85%] sm:h-48"><Image src={discovery.image} alt="" fill priority unoptimized={discovery.theme === 'characters'} sizes="380px" className="object-contain" /></div>
      <p className="relative pb-5 text-center text-lg font-semibold">{theme.action}</p>
    </div>
    <div className="p-5 text-center sm:p-6">
      <h2 id="reward-discovery-title" className="font-display text-2xl font-extrabold">{discovery.name}</h2>
      <p id="reward-discovery-description" className="mt-2 text-slate-600">It’s in your collection. You have <strong>{discovery.balance} tokens</strong> left.</p>
      <p className="mt-4 text-sm font-bold text-slate-700">{discovery.unique} of {discovery.total} {discovery.collectionLabel} in your collection</p>
      <div aria-hidden="true" className="mt-2 h-3.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${discovery.total ? discovery.unique / discovery.total * 100 : 0}%`, backgroundColor: theme.color }} /></div>
      <button autoFocus onClick={onVisit} className="mt-5 min-h-14 w-full rounded-2xl bg-[var(--action)] px-4 py-3 text-lg font-bold text-white">{discovery.destination}</button>
      <button onClick={onClose} className="mt-2 min-h-12 w-full rounded-2xl px-4 py-3 font-bold text-slate-600 hover:bg-slate-50">Keep shopping</button>
    </div>
  </FitBox></dialog>;
}
