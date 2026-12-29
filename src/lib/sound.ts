// Small, locally hosted cues made with ElevenLabs and prepared by scripts/prepare-audio.py. The context is also shared with background
// music so one user gesture unlocks the mix on iPad and other mobile browsers.
import { audioSettings, initializeAudioSettings, setAudioEnabled, subscribeAudioSettings } from '@/lib/audio-settings';
import { speechState } from '@/lib/speech';
const SOURCES = {
  click: '/sounds/tap.wav', page: '/sounds/page-turn.wav', correct: '/sounds/correct.wav', wrong: '/sounds/wrong.wav',
  quizStart: '/sounds/ready.wav', win: '/sounds/win.wav', star: '/sounds/sparkle.wav', chest: '/sounds/chest.wav',
  hop: '/sounds/hop.wav', gate: '/sounds/gate.wav', pop: '/sounds/pop.wav', boing: '/sounds/boing.wav', whoosh: '/sounds/whoosh.wav',
  splash: '/sounds/splash.wav', bell: '/sounds/bell.wav', whistle: '/sounds/whistle.wav', chug: '/sounds/chug.wav',
  roar: '/sounds/roar.wav', rocket: '/sounds/rocket.wav',
  cast: '/sounds/cast.wav', poof: '/sounds/poof.wav', bubbles: '/sounds/bubbles.wav', frost: '/sounds/frost.wav',
  frog: '/sounds/frog.wav', unlock: '/sounds/unlock.wav', firework: '/sounds/firework.wav',
} as const;
export type SoundName = keyof typeof SOURCES;
const VOLUMES: Record<SoundName, number> = {
  click: .16, page: .2, correct: .5, wrong: .3, quizStart: .34, win: .5, star: .26, chest: .46, hop: .22, gate: .46,
  pop: .32, boing: .34, whoosh: .3, splash: .34, bell: .34, whistle: .32, chug: .22, roar: .36, rocket: .4,
  cast: .3, poof: .34, bubbles: .34, frost: .32, frog: .36, unlock: .42, firework: .34,
};
/** Correct answers in a row climb a major scale, one step each, and stay at the top. */
const STREAK = [1, 1.122, 1.26, 1.335, 1.498];
/** Needed on every screen. The rest load when a child walks into the 3D world. */
const EVERYWHERE: SoundName[] = ['click', 'page', 'correct', 'wrong', 'quizStart', 'win', 'star', 'chest'];
let ctx: AudioContext | null = null;
const buffers: Partial<Record<SoundName, AudioBuffer>> = {};
const loading: Partial<Record<SoundName, Promise<AudioBuffer | undefined>>> = {};
const lastPlayed: Partial<Record<SoundName, number>> = {};
const active = new Set<AudioBufferSourceNode>();
let wired = false;
/** Sounds that may follow themselves quickly, in milliseconds. */
const GAPS: Partial<Record<SoundName, number>> = { click: 70, star: 70, hop: 90, pop: 90, cast: 160, bell: 110, firework: 180 };

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx || ctx.state === 'closed') ctx = new AC();
  return ctx;
}
export function unlockAudio() { const context = getAudioContext(); if (context?.state === 'suspended') void context.resume().catch(() => {}); }
function stopEffects() { active.forEach(source => { try { source.stop(); } catch { /* Already ended. */ } }); active.clear(); }
function wirePreferences() {
  initializeAudioSettings();
  if (wired || typeof window === 'undefined') return;
  wired = true;
  subscribeAudioSettings(() => { if (!audioSettings().effects) stopEffects(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopEffects(); });
}
async function ensureLoaded(name: SoundName): Promise<AudioBuffer | undefined> {
  if (buffers[name]) return buffers[name];
  if (loading[name]) return loading[name];
  const context = getAudioContext();
  if (!context) return;
  const promise = fetch(SOURCES[name]).then(response => {
    if (!response.ok) throw new Error('Sound unavailable');
    return response.arrayBuffer();
  }).then(data => context.decodeAudioData(data)).then(buffer => { buffers[name] = buffer; return buffer; }).catch(() => undefined).finally(() => { delete loading[name]; });
  loading[name] = promise;
  return promise;
}
export function preloadSounds(...names: SoundName[]) {
  wirePreferences();
  for (const name of names.length ? names : EVERYWHERE) void ensureLoaded(name);
}
export function setMuted(value: boolean) { setAudioEnabled('effects', !value); }
export function isMuted() { return !audioSettings().effects; }
export function playSound(name: SoundName, rate = 1) {
  wirePreferences();
  if (isMuted() || document.hidden) return;
  const context = getAudioContext();
  if (!context) return;
  const resumed = context.state === 'suspended' ? context.resume().catch(() => {}) : Promise.resolve();
  const requested = performance.now();
  if (requested - (lastPlayed[name] ?? -Infinity) < (GAPS[name] ?? 250)) return;
  lastPlayed[name] = requested;
  const play = (buffer: AudioBuffer | undefined) => {
    // Never play a late network response over another screen or after muting.
    if (!buffer || isMuted() || document.hidden || performance.now() - requested > 1500 || context.state !== 'running') return;
    const source = context.createBufferSource();
    source.buffer = buffer; source.playbackRate.value = Math.max(.8, Math.min(rate, 1.5));
    const gain = context.createGain();
    gain.gain.value = VOLUMES[name] * (speechState().status === 'playing' ? .35 : 1);
    source.connect(gain).connect(context.destination);
    active.add(source);
    source.onended = () => { active.delete(source); source.disconnect(); gain.disconnect(); };
    source.start();
  };
  if (buffers[name] && context.state === 'running') play(buffers[name]);
  else void Promise.all([ensureLoaded(name), resumed]).then(([buffer]) => play(buffer));
}
export function playClick() { playSound('click'); }
export function playCorrect(combo = 0) { playSound('correct', STREAK[Math.max(0, Math.min(combo, STREAK.length - 1))]); }
export function playWrong() { playSound('wrong'); }
export function playQuizStart() { playSound('quizStart'); }
export function playTally() { /* Token changes use visual feedback only. */ }
