'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { audioSettings, initializeAudioSettings, serverAudioSettings, subscribeAudioSettings } from '@/lib/audio-settings';
import { LANDS } from '@/lib/journey';
import { musicFor } from '@/lib/music';
import { hereAtStart, hereNow, onJourney } from '@/lib/park/cues';
import { getAudioContext } from '@/lib/sound';
import { speechState, subscribe as subscribeSpeech } from '@/lib/speech';

/**
 * How loud the music is, from 0 to 1. It has to be heard on a phone's own speaker, and still
 * stay under a voice, the sound effects and a child's thinking.
 */
const LOUD = { play: 0.42, question: 0.24, voice: 0.045 };

/** One player survives navigation. A Web Audio gain controls iOS volume too. */
export function BackgroundMusic() {
  const path = usePathname();
  const settings = useSyncExternalStore(subscribeAudioSettings, audioSettings, serverAudioSettings);
  const player = useRef<HTMLAudioElement | null>(null);
  const here = useSyncExternalStore(onJourney, hereNow, hereAtStart);
  const track = musicFor(path, LANDS[here].id);
  const reading = path?.startsWith('/reading/') || path === '/book-preview';
  const quiet = path?.startsWith('/practice') || path?.startsWith('/learn') || path === '/quiz-preview';
  useEffect(initializeAudioSettings, []);
  useEffect(() => {
    const audio = player.current;
    if (!audio) return;
    return () => { audio.pause(); audio.removeAttribute('src'); audio.load(); };
  }, []);
  useEffect(() => {
    const audio = player.current;
    if (!audio) return;
    if (reading || !settings.music || !track) { audio.pause(); return; }
    let disposed = false;
    let gain: GainNode | null = null;
    // Reuse a media source across effects: a media element may only be connected once.
    const context = getAudioContext();
    if (!context) return;
    let connection = connections.get(audio);
    if (!connection) {
      const source = context.createMediaElementSource(audio);
      const node = context.createGain();
      node.gain.value = 0;
      source.connect(node).connect(context.destination);
      connection = { source, gain: node };
      connections.set(audio, connection);
    }
    gain = connection.gain;
    const mix = () => {
      const speaking = ['loading', 'playing'].includes(speechState().status);
      gain!.gain.setTargetAtTime(speaking ? LOUD.voice : quiet ? LOUD.question : LOUD.play, context.currentTime, 0.12);
    };
    const start = () => {
      if (disposed || document.hidden) return;
      // Only resume a context here after a user gesture; initial play may be blocked.
      if (context.state !== 'running') return;
      mix();
      void audio.play().catch(() => { /* A later gesture can retry. */ });
    };
    // Phones and iPads count the end of a tap as the go-ahead for sound, computers the start of a click.
    const gesture = () => {
      if (!audio.paused && context.state === 'running') return;
      void context.resume().then(start).catch(() => {});
    };
    const visibility = () => { if (document.hidden) audio.pause(); else start(); };
    const load = () => {
      const src = `/music/${track}.m4a`;
      if (audio.getAttribute('src') !== src) audio.src = src;
      audio.loop = true;
      start();
    };
    const unsubscribe = subscribeSpeech(mix);
    mix(); load();
    // A sound effect, or the return from a phone call, may wake the sound without a tap here.
    context.addEventListener('statechange', start);
    GESTURES.forEach((name) => window.addEventListener(name, gesture));
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true; audio.pause(); unsubscribe();
      context.removeEventListener('statechange', start);
      GESTURES.forEach((name) => window.removeEventListener(name, gesture));
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [track, settings.music, quiet, reading]);
  return <audio ref={player} preload="none" aria-hidden="true" data-background-music />;
}
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const;
const connections = new WeakMap<HTMLAudioElement, { source: MediaElementAudioSourceNode; gain: GainNode }>();
