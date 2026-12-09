#!/usr/bin/env node
/**
 * Synthesizes 100% original, rights-clean audio assets into docs/video/rebuild/gen/
 * directly modeling src/client/game/harborAudio.ts (no third-party or unknown-rights assets).
 *
 * Outputs:
 *   - r4_sfx.wav      (frame-locked to r4_marks.json: Wave 1..N, held beat heartbeat, Tipped finale, ScoreCard coins)
 *   - sfx_hook.wav    (soft warm lantern chime for Hook)
 *   - sfx_tap.wav     (soft wood tap for R1 Play click)
 *   - sfx_detent40.wav(exact harborAudio.ts detent(40) pluck for R2)
 *   - sfx_saved.wav   (exact harborAudio.ts saved() signature for R3)
 *   - sfx_reset.wav   (soft filtered wind/tide breath for Reset card)
 *   - sfx_end.wav     (warm final bell resolution for End card)
 *   - pad_bed.wav     (60s ultra-gentle warm harmonic pad + soft shoreline wash, zero aliasing)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GEN = path.join(HERE, 'gen');
const SR = 48000;
const TWO_PI = Math.PI * 2;
const SCALE = [196, 220, 246.94, 293.66, 329.63, 392, 440, 493.88, 587.33, 659.25, 783.99];
const LADDER = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 987.77, 1174.66, 1318.51, 1567.98];

fs.mkdirSync(GEN, { recursive: true });

function makeBuffers(durSec) {
  const n = Math.round(SR * durSec);
  return { n, L: new Float64Array(n), R: new Float64Array(n) };
}

function strike(buf, startSec, hz, length, level, instrument, pan = 0) {
  const { n, L, R } = buf;
  const wood = instrument === 'wood';
  const partials = instrument === 'bell' ? [1, 2.39, 3.01] : [1, wood ? 2.8 : 2.01];
  const gL = Math.cos(((pan + 1) * Math.PI) / 4);
  const gR = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let pi = 0; pi < partials.length; pi++) {
    const ratio = partials[pi];
    const tail = length / (1 + pi * 0.75);
    const pitch = hz * ratio;
    const amp = level / (1 + pi * 3.6);
    const atk = wood ? 0.008 : 0.018;
    const i0 = Math.max(0, Math.floor(startSec * SR));
    const i1 = Math.min(n, Math.ceil((startSec + tail + 0.03) * SR));
    let phase = 0;
    for (let i = i0; i < i1; i++) {
      const t = i / SR - startSec;
      if (t < 0) continue;
      const f = wood && t < 0.021 ? pitch * Math.pow(1.22, 1 - t / 0.021) : pitch;
      phase += (TWO_PI * f) / SR;
      const wave = wood && pi === 0 ? (2 / Math.PI) * Math.asin(Math.sin(phase)) : Math.sin(phase);
      const env = t < atk ? t / atk : Math.exp(-((t - atk) / Math.max(0.01, tail - atk)) * 5.2);
      const s = wave * amp * env;
      L[i] += s * gL;
      R[i] += s * gR;
    }
  }
}

function pluck(buf, startSec, hz, level) {
  const { n, L, R } = buf;
  [1, 2].forEach((ratio, idx) => {
    const tail = 0.18 / (1 + idx);
    const amp = level / (1 + idx * 2.5);
    const i0 = Math.max(0, Math.floor(startSec * SR));
    const i1 = Math.min(n, Math.ceil((startSec + tail + 0.02) * SR));
    let phase = 0;
    for (let i = i0; i < i1; i++) {
      const t = i / SR - startSec;
      if (t < 0) continue;
      phase += (TWO_PI * hz * ratio) / SR;
      const wave = idx === 0 ? (2 / Math.PI) * Math.asin(Math.sin(phase)) : Math.sin(phase);
      const env = t < 0.008 ? t / 0.008 : Math.exp(-((t - 0.008) / Math.max(0.01, tail - 0.008)) * 5.0);
      const s = wave * amp * env;
      L[i] += s;
      R[i] += s;
    }
  });
}

function swell(buf, startSec, hz, length, level) {
  const { n, L, R } = buf;
  for (const detune of [-6, 7]) {
    const f = hz * Math.pow(2, detune / 1200);
    const i0 = Math.max(0, Math.floor(startSec * SR));
    const i1 = Math.min(n, Math.ceil((startSec + length + 0.06) * SR));
    let phase = 0;
    for (let i = i0; i < i1; i++) {
      const t = i / SR - startSec;
      if (t < 0) continue;
      phase += (TWO_PI * f) / SR;
      // Smooth sine-warmed triangle to keep harmonics mellow
      const tri = (2 / Math.PI) * Math.asin(Math.sin(phase)) * 0.45 + Math.sin(phase) * 0.55;
      const atk = length * 0.35;
      const env = t < atk ? t / atk : Math.exp(-((t - atk) / (length - atk)) * 4.2);
      const s = tri * level * env;
      L[i] += s * (detune < 0 ? 1.05 : 0.95);
      R[i] += s * (detune < 0 ? 0.95 : 1.05);
    }
  }
}

function breath(buf, startSec, length, level, centerHz) {
  const { n, L, R } = buf;
  const i0 = Math.max(0, Math.floor(startSec * SR));
  const i1 = Math.min(n, Math.ceil((startSec + length) * SR));
  let seed = 4219;
  let lp1 = 0;
  let lp2 = 0;
  const alpha = Math.min(0.95, (TWO_PI * centerHz) / SR);
  for (let i = i0; i < i1; i++) {
    const t = i / SR - startSec;
    const norm = Math.max(0, Math.min(1, t / length));
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const white = seed / 2147483648 - 1;
    lp1 += alpha * (white - lp1);
    lp2 += alpha * 0.35 * (lp1 - lp2);
    const band = lp1 - lp2;
    const env = norm < 0.3 ? norm / 0.3 : Math.pow(1 - (norm - 0.3) / 0.7, 2);
    const s = band * level * env;
    L[i] += s;
    R[i] += s;
  }
}

function lowpass2600(buf) {
  // Simple single-pole warmth filter (~2600 Hz) matching harborAudio.ts
  const a = 1 - Math.exp((-TWO_PI * 2600) / SR);
  let zL = 0;
  let zR = 0;
  for (let i = 0; i < buf.n; i++) {
    zL += a * (buf.L[i] - zL);
    zR += a * (buf.R[i] - zR);
    buf.L[i] = zL;
    buf.R[i] = zR;
  }
}

function writeWav(filePath, buf, gain = 1.0, fadeTailSec = 0.08) {
  const { n, L, R } = buf;
  const fadeSamples = Math.round(fadeTailSec * SR);
  const fadeStart = Math.max(0, n - fadeSamples);
  const pcm = Buffer.alloc(44 + n * 4);
  pcm.write('RIFF', 0);
  pcm.writeUInt32LE(36 + n * 4, 4);
  pcm.write('WAVE', 8);
  pcm.write('fmt ', 12);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(2, 22);
  pcm.writeUInt32LE(SR, 24);
  pcm.writeUInt32LE(SR * 4, 28);
  pcm.writeUInt16LE(4, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36);
  pcm.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const fade = i >= fadeStart ? (n - i) / Math.max(1, n - fadeStart) : 1;
    const l = Math.tanh(L[i] * gain) * 0.85 * fade;
    const r = Math.tanh(R[i] * gain) * 0.85 * fade;
    pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 32767))), 44 + i * 4);
    pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 32767))), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, pcm);
}

function buildR4Sfx() {
  const marksPath = path.join(HERE, 'r4_marks.json');
  const marks = JSON.parse(fs.readFileSync(marksPath, 'utf8'));
  const dur = marks.durationSec || 16.2;
  const buf = makeBuffers(dur);

  // Ensure Wave 1 (personal: true) at ~0.65s is present even if DOM observer started right on Wave 1
  const waves = [...marks.waves];
  if (!waves.some((w) => w.step === 1)) {
    waves.unshift({ step: 1, personal: true, tSec: 0.65 });
  }
  for (const w of waves) {
    const hz = SCALE[Math.min(8, Math.max(0, w.step - 1))];
    const inst = w.step >= 8 ? 'bell' : 'glass';
    const pan = ((w.step % 5) - 2) * 0.12;
    strike(buf, w.tSec, hz / 2, 0.11, 0.085, 'wood', pan);
    strike(buf, w.tSec + 0.025, hz, 0.22 + 0.025 * Math.min(w.step, 7), 0.10, inst, pan);
    if (w.step >= 3) strike(buf, w.tSec + 0.145, hz * 2, 0.16, 0.032, 'glass', -pan);
    if (w.personal) {
      strike(buf, w.tSec + 0.045, 783.99, 0.21, 0.06, 'glass', 0.15);
      strike(buf, w.tSec + 0.14, 987.77, 0.24, 0.05, 'glass', 0.15);
      strike(buf, w.tSec + 0.30, 1174.66, 0.36, 0.04, 'glass', 0.15);
    }
  }

  // Heartbeat held beat
  const tHold = marks.tHoldSec ?? 3.23;
  strike(buf, tHold, 55, 0.32, 0.15, 'glass');
  strike(buf, tHold + 0.20, 49, 0.38, 0.12, 'glass');

  // Tipped finale & warm swell
  const ft = marks.tTippedSec ?? 6.10;
  strike(buf, ft, 65.41, 0.58, 0.15, 'wood');
  swell(buf, ft + 0.04, 196, 2.6, 0.048);
  swell(buf, ft + 0.18, 293.66, 2.4, 0.034);
  strike(buf, ft, 196, 0.72, 0.10, 'bell');
  strike(buf, ft, 392, 0.48, 0.10, 'glass');
  strike(buf, ft + 0.095, 493.88, 0.52, 0.085, 'glass');
  strike(buf, ft + 0.255, 587.33, 0.62, 0.075, 'bell');
  strike(buf, ft + 0.45, 783.99, 0.85, 0.07, 'glass');
  strike(buf, ft + 0.45, 392, 0.80, 0.06, 'bell');

  // ScoreCard coin ticks (quiet, warm)
  const tOpen = marks.tScoreOpenSec ?? 7.11;
  for (let k = 0; k < 5; k++) {
    strike(buf, tOpen + 0.12 + k * 0.10, SCALE[Math.min(10, 4 + (k % 7))], 0.07, 0.034, 'glass', 0.1);
  }

  lowpass2600(buf);
  writeWav(path.join(GEN, 'r4_sfx.wav'), buf, 1.4, 0.35);
}

function buildUiCues() {
  // Hook soft single lantern chime
  {
    const b = makeBuffers(2.6);
    strike(b, 0.08, 392.0, 0.8, 0.09, 'glass', -0.15);
    strike(b, 0.22, 587.33, 1.4, 0.08, 'bell', 0.15);
    lowpass2600(b);
    writeWav(path.join(GEN, 'sfx_hook.wav'), b, 1.3, 0.25);
  }
  // R1 soft wooden click
  {
    const b = makeBuffers(0.35);
    strike(b, 0.02, 493.88, 0.11, 0.07, 'wood');
    strike(b, 0.04, 783.99, 0.14, 0.045, 'glass');
    lowpass2600(b);
    writeWav(path.join(GEN, 'sfx_tap.wav'), b, 1.3, 0.05);
  }
  // R2 detent(40)
  {
    const b = makeBuffers(0.45);
    pluck(b, 0.02, LADDER[4], 0.10);
    lowpass2600(b);
    writeWav(path.join(GEN, 'sfx_detent40.wav'), b, 1.3, 0.05);
  }
  // R3 saved() signature
  {
    const b = makeBuffers(1.2);
    strike(b, 0.02, 98, 0.32, 0.12, 'wood');
    strike(b, 0.02, 196, 0.08, 0.09, 'wood');
    strike(b, 0.055, 392, 0.22, 0.09, 'glass');
    strike(b, 0.15, 493.88, 0.25, 0.08, 'glass');
    strike(b, 0.31, 587.33, 0.45, 0.08, 'bell');
    lowpass2600(b);
    writeWav(path.join(GEN, 'sfx_saved.wav'), b, 1.3, 0.12);
  }
  // Reset soft breath + low bell
  {
    const b = makeBuffers(1.8);
    breath(b, 0.0, 1.0, 0.06, 550);
    strike(b, 0.18, 196.0, 1.1, 0.07, 'bell');
    lowpass2600(b);
    writeWav(path.join(GEN, 'sfx_reset.wav'), b, 1.3, 0.25);
  }
  // End card warm bell chord
  {
    const b = makeBuffers(3.2);
    strike(b, 0.05, 392.0, 1.2, 0.085, 'glass', -0.1);
    strike(b, 0.20, 493.88, 1.3, 0.07, 'glass', 0.1);
    strike(b, 0.38, 587.33, 1.8, 0.08, 'bell', 0);
    swell(b, 0.15, 196.0, 2.5, 0.035);
    lowpass2600(b);
    writeWav(path.join(GEN, 'sfx_end.wav'), b, 1.3, 0.4);
  }
}

function buildPadBed() {
  // 60s clean warm ambient pad + soft shoreline night wash (no aliasing, pure phase accumulation)
  const dur = 60.0;
  const buf = makeBuffers(dur);
  const notes = [
    // Cmaj9 gentle pad frequencies (Hz)
    { hz: 130.81, amp: 0.050, rate: 0.07, det: -3 },
    { hz: 196.00, amp: 0.036, rate: 0.09, det: 4 },
    { hz: 246.94, amp: 0.025, rate: 0.11, det: -5 },
    { hz: 293.66, amp: 0.018, rate: 0.06, det: 5 },
    { hz: 329.63, amp: 0.016, rate: 0.08, det: 2 },
  ];
  for (const note of notes) {
    const fL = note.hz * Math.pow(2, note.det / 1200);
    const fR = note.hz * Math.pow(2, -note.det / 1200);
    let pL = 0;
    let pR = 0;
    for (let i = 0; i < buf.n; i++) {
      const t = i / SR;
      pL += (TWO_PI * fL) / SR;
      pR += (TWO_PI * fR) / SR;
      const swellEnv = 0.65 + 0.35 * Math.sin(TWO_PI * note.rate * t);
      const fadeIn = Math.min(1, t / 2.2);
      const fadeOut = Math.min(1, (dur - t) / 2.5);
      const env = swellEnv * fadeIn * fadeOut;
      buf.L[i] += Math.sin(pL) * note.amp * env;
      buf.R[i] += Math.sin(pR) * note.amp * env;
    }
  }
  // Very subtle night harbor wave wash (lowpass smoothed pink-ish noise modulated by slow ocean swells)
  let seed = 7811;
  let washL = 0;
  let washR = 0;
  for (let i = 0; i < buf.n; i++) {
    const t = i / SR;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const n1 = seed / 2147483648 - 1;
    washL += 0.016 * (n1 - washL);
    washR += 0.015 * (n1 - washR);
    const crestL = Math.pow(0.5 + 0.5 * Math.sin(TWO_PI * 0.13 * t), 2.5);
    const crestR = Math.pow(0.5 + 0.5 * Math.sin(TWO_PI * 0.13 * t + 0.45), 2.5);
    const env = Math.min(1, t / 2.0) * Math.min(1, (dur - t) / 2.5);
    buf.L[i] += washL * (0.04 + 0.06 * crestL) * env;
    buf.R[i] += washR * (0.04 + 0.06 * crestR) * env;
  }
  lowpass2600(buf);
  writeWav(path.join(GEN, 'pad_bed.wav'), buf, 1.0, 1.0);
}

buildR4Sfx();
buildUiCues();
buildPadBed();
console.log('Synthesized all original audio assets in', GEN);
