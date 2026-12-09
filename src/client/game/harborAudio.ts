import { useSyncExternalStore } from 'react';
import type { Light } from './townTime';

let ctx: AudioContext | undefined;
let master: GainNode | undefined;
let shore: AudioBufferSourceNode | undefined;
let enabled = false;
let lastDetent = -1000;
const listeners = new Set<() => void>();
const voices = new Map<OscillatorNode, 'control' | 'replay'>();
const soundscapes = new Map<Light, AudioBuffer>();
const turn = Math.PI * 2;
const scale = [196, 220, 246.94, 293.66, 329.63, 392, 440, 493.88, 587.33, 659.25, 783.99];

function audioConstructor() {
  return (
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  );
}
export function soundAvailable() {
  return typeof audioConstructor() === 'function';
}
const listen = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
function notify() {
  listeners.forEach((f) => f());
}
export function useSound() {
  return useSyncExternalStore(listen, () => enabled);
}
export function silenceNotes(replayOnly = false) {
  for (const [tone, owner] of voices) {
    if (replayOnly && owner === 'control') continue;
    tone.stop();
    voices.delete(tone);
  }
}
function stopShore() {
  if (!shore) return;
  shore.stop();
  shore.disconnect();
  shore = undefined;
}
export function hush() {
  silenceNotes();
  stopShore();
}
export function mute() {
  const old = ctx;
  enabled = false;
  hush();
  ctx = undefined;
  master = undefined;
  soundscapes.clear();
  if (old) void old.close().catch(() => {});
  notify();
}
export async function toggleSound() {
  if (ctx) {
    mute();
    return;
  }
  const Audio = audioConstructor();
  if (!Audio) return;
  let next: AudioContext | undefined;
  try {
    next = new Audio();
    ctx = next;
    const gain = next.createGain();
    gain.gain.value = 0.3;
    // Roll off the glassy top end so chimes sound like lanterns, not alarms.
    const warmth = next.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 2600;
    warmth.Q.value = 0.4;
    // A gentle ceiling keeps layered personal/Wave accents from getting sharp.
    const ceiling = next.createDynamicsCompressor();
    ceiling.threshold.value = -12;
    ceiling.knee.value = 12;
    ceiling.ratio.value = 4;
    ceiling.attack.value = 0.003;
    ceiling.release.value = 0.18;
    gain.connect(warmth);
    warmth.connect(ceiling);
    ceiling.connect(next.destination);
    master = gain;
    await next.resume();
    if (next !== ctx) return;
    enabled = true;
    notify();
  } catch {
    if (ctx === next) mute();
  }
}

// A pair of swells reaches the two sides of the quay at different times.
// Bake one short, seamless stereo bed per sky instead of scheduling timers.
function shoreline(c: AudioContext, light: Light) {
  const cached = soundscapes.get(light);
  if (cached) return cached;
  const rate = 16000,
    seconds = 9;
  const buffer = c.createBuffer(2, rate * seconds, rate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    let foam = 0,
      wash = 0,
      seed = 7811 + 61 * channel;
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate,
        phase = (t * turn) / seconds;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      wash += 0.038 * (noise - wash);
      foam += 0.31 * (noise - foam);
      const crest = (0.5 + 0.5 * Math.sin(phase * 2 + channel * 0.48 + 0.65 * Math.sin(phase))) ** 3;
      // Low wash only: the bright foam layer read as static on phone speakers.
      let sound = wash * (0.06 + 0.08 * crest) + (foam - wash) * 0.012 * crest;
      if (light === 'night') {
        // Two brief trills six seconds apart, high and distant in the right channel.
        const beat = Math.max(0, Math.cos(phase * 2 + 0.8)) ** 20;
        sound =
          sound * 0.58 +
          (channel ? 0.009 : 0.004) *
            beat *
            Math.sin(turn * 2680 * t) *
            (0.5 + 0.5 * Math.sin(turn * 16 * t));
      } else if (light === 'day') {
        // A far gull glides down twice per loop.
        const call = (t + channel * 0.04) % (seconds / 2),
          glide = call < 0.32 ? Math.sin((Math.PI * call) / 0.32) : 0;
        sound += 0.006 * glide * Math.sin(turn * (1500 - 900 * call) * call);
      } else if (light === 'sunset') {
        // A loose ring on a mooring line, heard twice each loop.
        const strike = (t + channel * 0.018) % (seconds / 2);
        const tail = (1 - Math.exp(-strike * 75)) * Math.exp(-strike * 3.8);
        sound += 0.014 * tail * (Math.sin(turn * 392 * strike) + 0.3 * Math.sin(turn * 939 * strike));
      }
      const seam = Math.min(1, i / 160, (samples.length - 1 - i) / 160);
      samples[i] = sound * seam;
    }
  }
  soundscapes.set(light, buffer);
  return buffer;
}
export function ambience(time: Light) {
  stopShore();
  if (!ctx || !master || !enabled || document.hidden) return;
  shore = ctx.createBufferSource();
  shore.buffer = shoreline(ctx, time);
  shore.loop = true;
  const bed = ctx.createGain();
  bed.gain.value = 0.55;
  shore.connect(bed);
  bed.connect(master);
  shore.start();
}

type Instrument = 'wood' | 'glass' | 'bell';
function strike(
  hz: number,
  delay: number,
  length: number,
  level: number,
  instrument: Instrument,
  owner: 'control' | 'replay' = 'control'
) {
  if (!enabled || !ctx || !master || ctx.state !== 'running' || document.hidden) return;
  const c = ctx,
    output = master,
    at = c.currentTime + delay;
  const wood = instrument === 'wood';
  // Wood drops in pitch almost immediately. A swung bell keeps its two inharmonic partials.
  const partials = instrument === 'bell' ? [1, 2.39, 3.01] : [1, wood ? 2.8 : 2.01];
  partials.forEach((ratio, i) => {
    const oscillator = c.createOscillator(),
      envelope = c.createGain();
    const tail = length / (1 + i * 0.75),
      pitch = hz * ratio;
    oscillator.type = wood && i === 0 ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(pitch * (wood ? 1.22 : 1), at);
    if (wood) oscillator.frequency.exponentialRampToValueAtTime(pitch, at + 0.021);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(level / (1 + i * 3.6), at + (wood ? 0.008 : 0.018));
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + tail);
    oscillator.connect(envelope);
    envelope.connect(output);
    voices.set(oscillator, owner);
    oscillator.onended = () => {
      voices.delete(oscillator);
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(at);
    oscillator.stop(at + tail + 0.015);
  });
}
// Major pentatonic ladder from G4: each 10% detent is the next rung up, at one fixed loudness.
const ladder = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 987.77, 1174.66, 1318.51, 1567.98];
export function detent(value = 50) {
  const now = performance.now();
  if (now - lastDetent < 35) return;
  lastDetent = now;
  const step = Math.max(0, Math.min(10, Math.round(value / 10)));
  pluck(ladder[step]!, 0, 0.09);
  if (step === 0 || step === 10) pluck(ladder[step]! * 2, 0.03, 0.025);
}
// Short bright-but-soft pluck: fundamental plus a quieter octave, ~8ms attack, ~180ms tail.
function pluck(hz: number, delay: number, level: number) {
  if (!enabled || !ctx || !master || ctx.state !== 'running' || document.hidden) return;
  const c = ctx,
    at = c.currentTime + delay;
  [1, 2].forEach((ratio, i) => {
    const oscillator = c.createOscillator(),
      envelope = c.createGain(),
      tail = 0.18 / (1 + i);
    oscillator.type = i === 0 ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(hz * ratio, at);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(level / (1 + i * 2.5), at + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + tail);
    oscillator.connect(envelope);
    envelope.connect(master!);
    voices.set(oscillator, 'control');
    oscillator.onended = () => {
      voices.delete(oscillator);
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(at);
    oscillator.stop(at + tail + 0.015);
  });
}
export function navigateTo(history: boolean) {
  strike(history ? 587.33 : 392, 0, 0.12, 0.075, 'wood');
  strike(history ? 392 : 587.33, 0.062, 0.18, 0.062, 'glass');
}
// The same three-note lantern signature returns when the whole Crowd tips.
export function saved() {
  strike(98, 0, 0.32, 0.14, 'wood');
  strike(196, 0, 0.08, 0.1, 'wood');
  strike(392, 0.035, 0.22, 0.10, 'glass');
  strike(493.88, 0.13, 0.25, 0.09, 'glass');
  strike(587.33, 0.29, 0.42, 0.085, 'bell');
}
export function wave(step: number, personal: boolean, material: string) {
  const hz = scale[Math.min(8, Math.max(0, step - 1))]!;
  const instrument = material === 'bell' || material === 'clock' ? 'bell' : 'glass';
  strike(hz / 2, 0, 0.11, 0.1, 'wood', 'replay');
  strike(hz, 0.025, 0.22 + 0.025 * Math.min(step, 7), 0.105, instrument, 'replay');
  // A light offbeat answer adds momentum without another background loop.
  if (step >= 3) strike(hz * 2, 0.145, 0.16, 0.035, 'glass', 'replay');
  if (personal) {
    strike(783.99, 0.045, 0.21, 0.065, 'glass', 'replay');
    strike(987.77, 0.14, 0.24, 0.055, 'glass', 'replay');
    strike(1174.66, 0.30, 0.36, 0.045, 'glass', 'replay');
  }
}
export function finale(tipped: boolean) {
  if (tipped) {
    strike(196, 0, 0.72, 0.10, 'bell', 'replay');
    strike(392, 0, 0.48, 0.105, 'glass', 'replay');
    strike(493.88, 0.095, 0.52, 0.09, 'glass', 'replay');
    strike(587.33, 0.255, 0.62, 0.08, 'bell', 'replay');
    strike(783.99, 0.45, 0.85, 0.075, 'glass', 'replay');
    strike(392, 0.45, 0.8, 0.065, 'bell', 'replay');
  } else {
    strike(392, 0, 0.28, 0.075, 'wood', 'replay');
    strike(329.63, 0.16, 0.34, 0.06, 'glass', 'replay');
    strike(293.66, 0.37, 0.62, 0.065, 'glass', 'replay');
  }
}

// A filtered breath of noise: paper, sails, a lantern catching.
function breath(delay: number, length: number, level: number, hz: number) {
  if (!enabled || !ctx || !master || ctx.state !== 'running' || document.hidden) return;
  const c = ctx,
    at = c.currentTime + delay,
    buffer = c.createBuffer(1, Math.ceil(c.sampleRate * length), c.sampleRate),
    data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const source = c.createBufferSource(),
    band = c.createBiquadFilter(),
    envelope = c.createGain();
  source.buffer = buffer;
  band.type = 'bandpass';
  band.frequency.value = hz;
  band.Q.value = 0.8;
  envelope.gain.setValueAtTime(0.0001, at);
  envelope.gain.exponentialRampToValueAtTime(level, at + length * 0.3);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(band);
  band.connect(envelope);
  envelope.connect(master);
  source.onended = () => envelope.disconnect();
  source.start(at);
}
// A slow two-voice swell under the finale so a Tipped night lands warm instead of bright.
function swell(hz: number, delay: number, length: number, level: number) {
  if (!enabled || !ctx || !master || ctx.state !== 'running' || document.hidden) return;
  const c = ctx,
    at = c.currentTime + delay;
  for (const detune of [-6, 7]) {
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'triangle';
    o.frequency.value = hz;
    o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(level, at + length * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g);
    g.connect(master);
    voices.set(o, 'replay');
    o.onended = () => {
      voices.delete(o);
      g.disconnect();
    };
    o.start(at);
    o.stop(at + length + 0.05);
  }
}
export function pageTurn() {
  breath(0, 0.22, 0.05, 1800);
  strike(392, 0.12, 0.14, 0.035, 'wood');
}
export function skipAhead() {
  breath(0, 0.3, 0.04, 900);
}
export function coin(i: number) {
  strike(scale[Math.min(10, 4 + (i % 7))]!, 0, 0.07, 0.04, 'glass');
}
export function landing(tipped: boolean) {
  if (tipped) {
    strike(65.41, 0, 0.6, 0.16, 'wood', 'replay');
    swell(196, 0.05, 2.4, 0.05);
    swell(293.66, 0.2, 2.2, 0.035);
    breath(0, 0.5, 0.03, 600);
  } else {
    swell(146.83, 0, 2, 0.035);
    breath(0.1, 0.9, 0.025, 400);
  }
}
// Held beat before the verdict: a soft low lub-dub, sine partials only so nothing clicks.
export function heartbeat() {
  strike(55, 0, 0.32, 0.13, 'glass', 'replay');
  strike(49, 0.2, 0.38, 0.1, 'glass', 'replay');
}
