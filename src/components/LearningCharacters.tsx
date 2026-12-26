'use client';
import { useState } from 'react';
import { buyCharacter, wearCharacter } from '@/app/actions/train';
import { Avatar } from '@/components/Avatar';
import { EarnTokens, RewardShop, RewardWorld, WorldPanel, type ShopItem } from '@/components/RewardWorld';
import { playSound } from '@/lib/sound';
import type { Character, TrainState } from '@/lib/train';

/** Wooden toy characters a child buys once, keeps, and wears as their own picture. */
export function LearningCharacters({ initial, preview = false, onChange }: { initial: TrainState; preview?: boolean; onChange: (state: TrainState) => void }) {
  const [state, setState] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [view, setView] = useState<'world' | 'shop'>('world');
  const catalog = state.characterCatalog ?? [];
  const owned = state.characters ?? [];
  const wearing = state.wearing ?? null;
  const firstPicture = state.originalAvatar ?? 'fox';
  const current = catalog.find(c => c.id === wearing);

  async function change(action: () => Promise<TrainState>, done: string, failed: string, sound?: 'move') {
    if (busy) return;
    setBusy(true); setMessage('');
    try {
      const next = await action();
      setState(next); onChange(next); setMessage(done);
      if (sound) playSound(sound);
    } catch { setMessage(failed); }
    finally { setBusy(false); }
  }
  const buy = (c: Character) => change(
    async () => preview ? { ...state, balance: state.balance - c.price, spent: state.spent + c.price, characters: [...owned, c.id], wearing: c.id } : buyCharacter(c.id),
    `You are ${c.name} now!`, 'Your purchase could not be confirmed. Tap the same buy button to retry safely.');
  const wear = (c: Character | null) => change(
    async () => preview ? { ...state, wearing: c?.id ?? null } : wearCharacter(c?.id ?? null),
    c ? `You are ${c.name} now!` : 'Your first picture is back!', 'That change could not be saved. Please try again.', 'move');

  const wearable = (id: string, name: string, image: string, onWear: () => void): ShopItem => {
    const active = (wearing ?? 'first') === id;
    return {
      id, name, owned: true, active, disabled: busy || active, onBuy: onWear, price: 'Yours to keep',
      button: active ? 'This is you' : 'Be this one', buttonLabel: active ? `${name} is your picture` : `Wear ${name}`,
      art: <Avatar id={image} className="character-art" />,
    };
  };
  const mine = [...owned].reverse().flatMap(id => catalog.find(c => c.id === id) ?? []);

  return <RewardWorld theme="characters" label="My characters" title="Characters" balance={state.balance} message={message}
    subtitle={current ? `You are ${current.name}.` : owned.length ? `${owned.length} ${owned.length === 1 ? 'character' : 'characters'} collected` : 'Pick who you want to be.'}
    view={view} onView={setView} tabs={[{ id: 'world', label: 'My characters' }, { id: 'shop', label: 'Shop' }]}>
    {view === 'world' ? <div className="world-view">
      <RewardShop minHeight={190} label="My characters" items={[...mine.map(c => wearable(c.id, c.name, c.image, () => wear(c))), wearable('first', 'My first picture', firstPicture, () => wear(null))]} />
      <WorldPanel>
        {owned.length > 0 ? <p className="world-tip">Your character shows up on your home screen. Switch any time.</p> : <button onClick={() => setView('shop')} className="btn-pop bg-[var(--wash)] px-5">Visit the shop</button>}
        <EarnTokens />
      </WorldPanel>
    </div> : <RewardShop minHeight={190} maxRows={3} label="Character shop" items={catalog.map(c => owned.includes(c.id) ? wearable(c.id, c.name, c.image, () => wear(c)) : {
      id: c.id, name: c.name, price: `${c.price} tokens`, owned: false, disabled: busy || state.balance < c.price, onBuy: () => buy(c),
      button: state.balance < c.price ? `${c.price - state.balance} more to go` : 'Buy', buttonLabel: `Buy ${c.name} for ${c.price} tokens`,
      art: <Avatar id={c.image} className="character-art" />,
    })} />}
  </RewardWorld>;
}
