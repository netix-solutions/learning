import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CountUp } from '@/components/app/CountUp';
import { FitBox } from '@/components/app/FitBox';
import { GridPager } from '@/components/app/GridPager';
import { ViewTabs } from '@/components/app/ViewTabs';
import { RecordedNarration } from '@/components/LessonNarration';
import { RewardReveal } from '@/components/RewardReveal';
import { Icon } from '@/components/ui/Icon';
import { Token } from '@/components/ui/Art';
import { HOME_NARRATION } from '@/lib/home-narration';
import type { RewardTheme } from '@/lib/train';

/** The shared frame of every reward world: its title, token balance and the switch between the world and its shop. */
export function RewardWorld<View extends string>({ theme, label, title, subtitle, balance, message, tabs, view, onView, children }: {
  theme: RewardTheme; label: string; title: string; subtitle: string; balance?: number; message: string;
  tabs: readonly { id: View; label: string }[]; view: View; onView: (view: View) => void; children: ReactNode;
}) {
  const id = `home:${theme}`;
  return <section aria-label={label} className="reward-world" data-world={theme}>
    <header className="reward-world-heading">
      <div className="min-w-0 flex-1"><h2 className="headline">{title}</h2><p>{subtitle}</p></div>
      <RecordedNarration id={id} text={HOME_NARRATION[id]} label="Hear how this world works" />
      {balance !== undefined && <div className="token-balance" key={balance}><Token size={30} /><span className="sr-only">Tokens: </span><strong><CountUp value={balance} /></strong></div>}
      {tabs.length > 1 && <ViewTabs label="Look at" tabs={tabs} value={view} onChange={onView} />}
    </header>
    <div className="reward-world-body" key={view}>{children}</div>
    {message && <p role="status" key={message} className="world-toast">{message}</p>}
  </section>;
}

/** A picture with things placed on it: as large as the space allows, always in proportion. */
export function WorldScene({ ratio, backdrop, children, ...rest }: { ratio: number; /** The same picture, spread softly over any space beside the scene. */ backdrop?: string; children: ReactNode; role?: string; 'aria-label'?: string }) {
  return <div className="world-scene" style={{ '--ratio': ratio } as CSSProperties}>{backdrop && <Image src={backdrop} alt="" fill unoptimized className="world-backdrop" />}<div className="world-scene-fit" {...rest}>{children}</div></div>;
}

/** What sits beside (or under) the scene: things to do, and how to earn more. */
export function WorldPanel({ children }: { children: ReactNode }) {
  return <FitBox hug min={0.6} className="world-panel" innerClassName="world-panel-inner">{children}</FitBox>;
}

export function EarnTokens() {
  return <div className="world-earn">
    <p>Try a question: <strong>1 token.</strong> Finish a lesson: <strong>5 tokens.</strong> Mistakes count, too.</p>
    <Link href="/practice/daily" className="btn-pop bg-sky-700 px-5 text-white">Earn tokens <Icon name="right" size={20} /></Link>
  </div>;
}

export type ShopItem = { id: string; name: string; art: ReactNode; owned: boolean; price: string; button: string; buttonLabel: string; disabled: boolean; active?: boolean; onBuy: () => void; controls?: ReactNode };
export function RewardShop({ label, items, minHeight = 150, maxRows }: { label: string; items: ShopItem[]; minHeight?: number; maxRows?: number }) {
  return <GridPager className="reward-shop" label={label} minWidth={122} minHeight={minHeight} maxHeight={330} maxCols={6} maxRows={maxRows} aspect={0.82} gap={10} items={items.map(item => ({ key: item.id, node:
    <div className={`shop-card ${item.active ? 'is-active' : ''}`}>
      <div className="shop-art"><RewardReveal owned={item.owned}>{item.art}</RewardReveal>{item.controls}</div>
      <h3>{item.name}</h3>
      <p className="shop-price"><Token size={20} />{item.price}</p>
      <button disabled={item.disabled} onClick={item.onBuy} aria-label={item.buttonLabel} className="shop-buy">{item.button}</button>
    </div> }))} />;
}
