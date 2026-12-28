'use client';
import { useSyncExternalStore } from 'react';
import { audioSettings, serverAudioSettings, setAudioEnabled, subscribeAudioSettings } from '@/lib/audio-settings';
import { unlockAudio } from '@/lib/sound';
import { Icon } from '@/components/ui/Icon';

/** One tap turns the background music on or off, on this device, until it is tapped again. */
export function MusicSwitch() {
  const { music } = useSyncExternalStore(subscribeAudioSettings, audioSettings, serverAudioSettings);
  return <button type="button" data-music-switch aria-pressed={music} aria-label="Music" title={music ? 'Music is on' : 'Music is off'}
    onClick={() => { unlockAudio(); setAudioEnabled('music', !music); }} className="practice-tool music-switch">
    <Icon name={music ? 'music' : 'musicOff'} size={26} /><span aria-hidden="true">{music ? 'Music on' : 'Music off'}</span>
  </button>;
}
