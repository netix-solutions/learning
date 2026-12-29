import { audioSettings } from "@/lib/audio-settings";
import { getAudioContext } from "@/lib/sound";
import { speechState } from "@/lib/speech";

/** The hum of the engine: two soft tones that rise with the speed. Quiet enough to talk over. */
export class Motor {
  private nodes: { low: OscillatorNode; high: OscillatorNode; tone: BiquadFilterNode; loud: GainNode } | null = null;
  private start() {
    const context = getAudioContext();
    if (!context || context.state !== "running") return null;
    const low = context.createOscillator();
    const high = context.createOscillator();
    const tone = context.createBiquadFilter();
    const loud = context.createGain();
    low.type = "sawtooth";
    high.type = "triangle";
    tone.type = "lowpass";
    tone.Q.value = 0.6;
    loud.gain.value = 0;
    low.connect(tone);
    high.connect(tone);
    tone.connect(loud).connect(context.destination);
    low.start();
    high.start();
    return { low, high, tone, loud };
  }
  /** `speed` and `push` run from 0 to 1. */
  run(speed: number, push: number, turbo: boolean) {
    const on = audioSettings().effects && !document.hidden;
    if (!this.nodes) { if (!on || !push) return; this.nodes = this.start(); if (!this.nodes) return; }
    const { low, high, tone, loud } = this.nodes;
    const now = loud.context.currentTime;
    // Climbs through four gears.
    const gear = Math.min(3, Math.floor(speed * 4));
    const note = 46 + gear * 11 + (speed * 4 - gear) * 34 + (turbo ? 26 : 0);
    low.frequency.setTargetAtTime(note, now, 0.06);
    high.frequency.setTargetAtTime(note * 2.01, now, 0.06);
    tone.frequency.setTargetAtTime(240 + speed * 620 + push * 180 + (turbo ? 500 : 0), now, 0.08);
    const quiet = speechState().status === "playing" ? 0.3 : 1;
    loud.gain.setTargetAtTime(on ? (0.012 + speed * 0.02 + push * 0.014) * quiet : 0, now, 0.1);
  }
  hush() { const { nodes } = this; if (nodes) nodes.loud.gain.setTargetAtTime(0, nodes.loud.context.currentTime, 0.05); }
  stop() {
    const { nodes } = this;
    this.nodes = null;
    if (!nodes) return;
    const end = nodes.loud.context.currentTime + 0.25;
    nodes.loud.gain.setTargetAtTime(0, nodes.loud.context.currentTime, 0.05);
    nodes.low.stop(end);
    nodes.high.stop(end);
    nodes.low.onended = () => { nodes.loud.disconnect(); nodes.tone.disconnect(); };
  }
}
