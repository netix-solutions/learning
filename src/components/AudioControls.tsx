'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { audioSettings, initializeAudioSettings, serverAudioSettings, setAudioEnabled, subscribeAudioSettings } from '@/lib/audio-settings';
import { unlockAudio } from '@/lib/sound';
import { Icon } from '@/components/ui/Icon';
/** `children` adds rows under the sound switches, for example signing out on small screens. */
export function AudioControls({ label = 'Sound settings', children }: { label?: string; children?: React.ReactNode }) {
  const settings = useSyncExternalStore(subscribeAudioSettings, audioSettings, serverAudioSettings);
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(initializeAudioSettings, []);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  return <details ref={menu} className="audio-controls relative">
    <summary aria-label={label}>
      <Icon name="sound" size={24} />
    </summary>
    <div className="audio-panel">
      <p className="px-2 py-1 font-bold">Sound settings</p>
      {(['music', 'effects'] as const).map(kind => <button key={kind} type="button" aria-pressed={settings[kind]} onClick={() => { unlockAudio(); setAudioEnabled(kind, !settings[kind]); }} className="mt-2 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 font-bold text-slate-800"><span>{kind === 'music' ? 'Music' : 'Sound effects'}</span><span className={settings[kind] ? 'text-emerald-700' : 'text-slate-500'}>{settings[kind] ? 'On' : 'Off'}</span></button>)}
      <Link onClick={() => { if (menu.current) menu.current.open = false; }} href="/music-credits" className="mt-2 flex min-h-11 items-center px-2 text-sm font-bold text-sky-800 underline">Music & sound credits</Link>
      {children && <div className="audio-panel-more">{children}</div>}
    </div>
  </details>;
}
