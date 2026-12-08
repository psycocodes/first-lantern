import { useSyncExternalStore } from 'react';
import type { Light } from './townTime';
let ctx: AudioContext | undefined,
  master: GainNode | undefined,
  wind: AudioBufferSourceNode | undefined,
  enabled = false,
  lastDetent = -1000;
const listeners = new Set<() => void>(),
  playing = new Set<OscillatorNode>();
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
export function silenceNotes() {
  for (const n of playing) {
    try {
      n.stop();
    } catch {}
  }
  playing.clear();
}
export function hush() {
  silenceNotes();
  if (wind) {
    wind.stop();
    wind.disconnect();
    wind = undefined;
  }
}
export function mute() {
  const old = ctx;
  ctx = undefined;
  master = undefined;
  enabled = false;
  hush();
  if (old) void old.close().catch(() => {});
  notify();
}
export async function toggleSound() {
  if (ctx) {
    mute();
    return;
  }
  try {
    const next = new AudioContext();
    ctx = next;
    const gain = next.createGain();
    gain.gain.value = 0.38;
    gain.connect(next.destination);
    master = gain;
    await next.resume();
    if (next === ctx) {
      enabled = true;
      notify();
    }
  } catch {
    mute();
  }
}
export function ambience(time: Light) {
  if (wind) {
    wind.stop();
    wind.disconnect();
    wind = undefined;
  }
  if (!ctx || !master || !enabled || document.hidden) return;
  const c = ctx;
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
    data = buffer.getChannelData(0);
  let prev = 0,
    seed = 341;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    prev = 0.969 * prev + (seed / 2147483648 - 1) * 0.031;
    data[i] =
      prev *
      (time === 'night' ? 0.034 : time === 'sunset' ? 0.05 : 0.066) *
      Math.sin((Math.PI * i) / data.length) ** 2;
  }
  const source = c.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.playbackRate.value = time === 'night' ? 0.64 : time === 'sunset' ? 0.82 : 1.08;
  source.connect(master);
  source.start();
  wind = source;
}
function note(hz: number, delay: number, length: number, volume: number, wood = false) {
  if (!enabled || !ctx || !master || ctx.state !== 'running' || document.hidden) return;
  const tone = ctx.createOscillator(),
    env = ctx.createGain(),
    at = ctx.currentTime + delay;
  tone.type = wood ? 'triangle' : 'sine';
  tone.frequency.value = hz;
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(volume, at + 0.009);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  tone.connect(env);
  env.connect(master);
  playing.add(tone);
  tone.onended = () => {
    playing.delete(tone);
    tone.disconnect();
    env.disconnect();
  };
  tone.start(at);
  tone.stop(at + length + 0.01);
}
export function detent() {
  if (performance.now() - lastDetent < 38) return;
  lastDetent = performance.now();
  note(187, 0, 0.045, 0.095, true);
}
export function saved() {
  note(174, 0, 0.08, 0.11, true);
  note(524, 0.072, 0.19, 0.065);
}
export function wave(step: number, personal: boolean, material: string) {
  const hz = [262, 294, 330, 392, 440][(step - 1) % 5] ?? 262;
  note(hz, 0, step === 1 ? 0.09 : 0.16, 0.1, material === 'barn' || step === 1);
  if (personal) {
    note(587, 0.04, 0.13, 0.065);
    note(784, 0.12, 0.1, 0.048);
  }
}
export function finale(tipped: boolean) {
  if (tipped) {
    note(392, 0, 0.6, 0.105);
    note(494, 0.045, 0.52, 0.065);
    note(587, 0.095, 0.51, 0.055);
  } else {
    note(294, 0, 0.23, 0.075, true);
    note(330, 0.11, 0.3, 0.055);
  }
}
