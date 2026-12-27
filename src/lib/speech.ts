// Shared ElevenLabs playback. Recorded lesson clips play immediately; other
// text uses the server route. Never substitute the operating system voice.
import { forSpeech } from "@/lib/speech-text";
export { forSpeech } from "@/lib/speech-text";

type Listener = () => void;
export type SpeechState = { id: string | null; status: "idle" | "loading" | "playing" | "error"; message: string | null };
const IDLE: SpeechState = { id: null, status: "idle", message: null };
let state: SpeechState = IDLE;
const listeners = new Set<Listener>();
let currentAudio: HTMLAudioElement | null = null;
let pending: AbortController | null = null;
let token = 0;
let lastRequest: { id: string; texts: string[]; onPart?: (part: number) => void; audioSrc?: string; auto?: boolean } | null = null;

export function speechSupported(): boolean { return typeof window !== "undefined"; }
export function speechState(): SpeechState { return state; }
export function serverSpeechState(): SpeechState { return IDLE; }
export function speakingId(): string | null { return state.status === "loading" || state.status === "playing" ? state.id : null; }
export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function publish(next: SpeechState) { state = next; for (const listener of listeners) listener(); }

const audioCache = new Map<string, string>();
const CACHE_MAX = 40;
function cacheGet(text: string): string | undefined {
  const url = audioCache.get(text);
  if (url) { audioCache.delete(text); audioCache.set(text, url); }
  return url;
}
function cachePut(text: string, url: string) {
  audioCache.set(text, url);
  if (audioCache.size > CACHE_MAX) {
    const key = audioCache.keys().next().value;
    if (key !== undefined) {
      const old = audioCache.get(key);
      audioCache.delete(key);
      if (old) URL.revokeObjectURL(old);
    }
  }
}
function invalidateCache(text: string) {
  const url = audioCache.get(text);
  if (url) URL.revokeObjectURL(url);
  audioCache.delete(text);
}
function haltPlayback() {
  pending?.abort();
  pending = null;
  if (currentAudio) {
    currentAudio.onended = currentAudio.onerror = currentAudio.onplaying = null;
    currentAudio.pause();
    currentAudio = null;
  }
}

function fail(id: string, myToken: number, message: string) {
  if (token !== myToken) return;
  haltPlayback();
  publish({ id, status: "error", message });
}

/** One element for the whole visit. iPads only let a page start sound on its own
 *  with an element that a tap has already played, so the first tap unlocks it. */
let player: HTMLAudioElement | null = null;
const SILENCE = `data:audio/wav;base64,UklGRlQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YTABAACA${"gICA".repeat(101)}`;
function getPlayer() { return (player ??= new Audio()); }
export function unlockSpeech() {
  if (!speechSupported() || player) return;
  const audio = getPlayer();
  audio.src = SILENCE;
  // Refused: forget the element, so the next tap tries again.
  void audio.play().catch((error: unknown) => { if (error instanceof Error && error.name === "NotAllowedError" && currentAudio !== audio) player = null; });
}

async function load(text: string, signal: AbortSignal): Promise<string> {
  const cached = cacheGet(text);
  if (cached) return cached;
  const res = await fetch("/api/tts", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }), signal,
  });
  if (!res.ok) throw new Error("Voice service unavailable");
  const blob = await res.blob();
  if (!blob.size || !blob.type.startsWith("audio/")) throw new Error("Invalid audio");
  if (signal.aborted) throw new Error("Cancelled");
  const url = URL.createObjectURL(blob);
  cachePut(text, url);
  return url;
}

/** Plays the clips one after another. `onPart` hears which one is playing. */
async function playEleven(id: string, texts: string[], myToken: number, audioSrc?: string, onPart?: (part: number) => void) {
  let urls: (string | undefined)[] = audioSrc ? [audioSrc] : texts.map(cacheGet);
  if (urls.some(url => !url)) {
    const controller = new AbortController();
    pending = controller;
    const timeout = window.setTimeout(() => controller.abort(), 25_000);
    try {
      // Fetched together, so there is no gap between the clips.
      urls = await Promise.all(texts.map(text => load(text, controller.signal)));
    } finally {
      window.clearTimeout(timeout);
      if (pending === controller) pending = null;
    }
  }
  if (token !== myToken) return;
  const audio = getPlayer();
  currentAudio = audio;
  const playPart = (part: number): Promise<void> => {
    audio.src = urls[part]!;
    audio.onplaying = () => {
      if (token !== myToken) return;
      publish({ id, status: "playing", message: null });
      onPart?.(part);
    };
    audio.onended = () => {
      if (token !== myToken) return;
      if (part + 1 < urls.length) {
        void playPart(part + 1).catch(() => fail(id, myToken, "The voice could not load. Tap Retry voice to try again."));
        return;
      }
      currentAudio = null;
      publish(IDLE);
    };
    audio.onerror = () => {
      if (token !== myToken) return;
      if (!audioSrc) invalidateCache(texts[part]);
      fail(id, myToken, "The voice could not load. Tap Retry voice to try again.");
    };
    return audio.play();
  };
  // For a recorded or cached clip, play() runs inside the user's tap, before
  // any await. If autoplay is blocked, Retry voice is another real gesture.
  await playPart(0);
}

export function speak(id: string, text: string, audioSrc?: string) { speakInTurn(id, [text], undefined, audioSrc); }
/** `auto` marks a voice that starts without a tap. A browser that refuses it gets no
 *  error message: the voice waits for the child's first tap, wherever it lands. */
export function speakInTurn(id: string, texts: string[], onPart?: (part: number) => void, audioSrc?: string, auto = false) {
  if (!speechSupported()) return;
  haltPlayback();
  const myToken = ++token;
  const cleaned = texts.map(forSpeech).filter(Boolean);
  if (!cleaned.length) { publish(IDLE); return; }
  lastRequest = { id, texts: cleaned, onPart, audioSrc, auto };
  publish({ id, status: "loading", message: null });
  void playEleven(id, cleaned, myToken, audioSrc, onPart).catch((error: unknown) => {
    const blocked = error instanceof Error && error.name === "NotAllowedError";
    if (blocked && auto && token === myToken) {
      haltPlayback();
      player = null;
      publish(IDLE);
      // Anything the tap itself starts or stops takes the voice's place.
      window.addEventListener("click", () => setTimeout(() => { if (token === myToken) retrySpeech(); }), { once: true });
      return;
    }
    fail(id, myToken, blocked ? "Tap Retry voice to start the narration." : "The voice is unavailable right now. Tap Retry voice, or keep reading.");
  });
}
export function retrySpeech() {
  if (lastRequest) speakInTurn(lastRequest.id, lastRequest.texts, lastRequest.onPart, lastRequest.audioSrc, lastRequest.auto);
}
export function stop() {
  ++token;
  haltPlayback();
  lastRequest = null;
  publish(IDLE);
}
