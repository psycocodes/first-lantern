#!/usr/bin/env node
/**
 * Generates First Lantern README & social media assets directly from the built client (dist/client):
 *   - docs/media/result-animation-5s.mp4   (exact 5.0s, 1920x1080 30fps H.264 + soft original game-synth audio)
 *   - docs/media/result-animation-5s.webp  (lightweight inline README preview of the same 5.0s clip)
 *   - docs/media/first-lantern-banner.png  (1280x540 branded README banner on the live sunset Harbor)
 *   - docs/media/gallery/01-splash.png, 02-choose-threshold.png, 03-cascade-result-desktop.png, 04-cascade-result-mobile.png
 *
 * Usage: node docs/media/generate-media.mjs
 * Requires: built dist/client (`npm run build`), Chrome/Chromium, playwright-core, ffmpeg.
 */
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const DIST = path.join(REPO, 'dist/client');
const GALLERY = path.join(HERE, 'gallery');
const FONTS_DIR = path.join(REPO, 'src/client/game/fonts');
const LANTERN_SVG = fs.readFileSync(path.join(REPO, 'src/client/game/lantern.svg'), 'utf8');
const PIX_B64 = fs.readFileSync(path.join(FONTS_DIR, 'pixelify-sans.woff2')).toString('base64');
const JER_B64 = fs.readFileSync(path.join(FONTS_DIR, 'jersey10-latin.woff2')).toString('base64');

function resolvePlaywright() {
  if (process.env.PLAYWRIGHT_PATH) return require(process.env.PLAYWRIGHT_PATH);
  for (const pkg of ['playwright-core', 'playwright']) {
    try {
      return require(pkg);
    } catch {}
  }
  const bunCache = path.join(os.homedir(), '.bun/install/cache');
  if (fs.existsSync(bunCache)) {
    const dirs = fs.readdirSync(bunCache).filter((d) => d.startsWith('playwright-core@')).sort().reverse();
    if (dirs.length) return require(path.join(bunCache, dirs[0]));
  }
  throw new Error('Could not find playwright-core or playwright; set PLAYWRIGHT_PATH.');
}

function resolveChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  for (const p of ['/opt/google/chrome/chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']) {
    if (fs.existsSync(p)) return p;
  }
  const msCache = path.join(os.homedir(), '.cache/ms-playwright');
  if (fs.existsSync(msCache)) {
    const dirs = fs.readdirSync(msCache).filter((d) => d.startsWith('chromium-')).sort().reverse();
    for (const d of dirs) {
      const bin = path.join(msCache, d, 'chrome-linux/chrome');
      if (fs.existsSync(bin)) return bin;
    }
  }
  return undefined;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
};

function startStaticServer() {
  if (!fs.existsSync(path.join(DIST, 'game.html'))) {
    throw new Error(`Missing built client in ${DIST}. Run "npm run build" first.`);
  }
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    const rel = u.pathname === '/' ? 'game.html' : u.pathname.replace(/^\/+/, '');
    const file = path.resolve(DIST, rel);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => {
    srv.listen(0, '127.0.0.1', () => resolve({ srv, baseUrl: `http://127.0.0.1:${srv.address().port}` }));
  });
}

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
}

/**
 * Synthesizes a 5.000s 48kHz stereo WAV using the exact WebAudio instrument model
 * from src/client/game/harborAudio.ts (100% original procedural synthesis).
 */
function writeOriginalScoreAudio(wavPath, events) {
  const sr = 48000;
  const dur = 5.0;
  const nSamples = Math.round(sr * dur);
  const L = new Float64Array(nSamples);
  const R = new Float64Array(nSamples);
  const TWO_PI = Math.PI * 2;
  const scale = [196, 220, 246.94, 293.66, 329.63, 392, 440, 493.88, 587.33, 659.25, 783.99];

  function strike(startSec, hz, length, level, instrument) {
    const wood = instrument === 'wood';
    const partials = instrument === 'bell' ? [1, 2.39, 3.01] : [1, wood ? 2.8 : 2.01];
    for (let pi = 0; pi < partials.length; pi++) {
      const ratio = partials[pi];
      const tail = length / (1 + pi * 0.75);
      const pitch = hz * ratio;
      const amp = level / (1 + pi * 3.6);
      const atk = wood ? 0.008 : 0.018;
      const i0 = Math.max(0, Math.floor(startSec * sr));
      const i1 = Math.min(nSamples, Math.ceil((startSec + tail + 0.02) * sr));
      let phase = 0;
      for (let i = i0; i < i1; i++) {
        const t = i / sr - startSec;
        if (t < 0) continue;
        const f = wood && t < 0.021 ? pitch * Math.pow(1.22, 1 - t / 0.021) : pitch;
        phase += (TWO_PI * f) / sr;
        const wave =
          wood && pi === 0
            ? (2 / Math.PI) * Math.asin(Math.sin(phase))
            : Math.sin(phase);
        const env =
          t < atk
            ? t / atk
            : Math.exp(-((t - atk) / Math.max(0.01, tail - atk)) * 5.2);
        const s = wave * amp * env;
        L[i] += s;
        R[i] += s;
      }
    }
  }

  function swell(startSec, hz, length, level) {
    for (const detune of [-6, 7]) {
      const f = hz * Math.pow(2, detune / 1200);
      const i0 = Math.max(0, Math.floor(startSec * sr));
      const i1 = Math.min(nSamples, Math.ceil((startSec + length + 0.05) * sr));
      for (let i = i0; i < i1; i++) {
        const t = i / sr - startSec;
        if (t < 0) continue;
        const tri = (2 / Math.PI) * Math.asin(Math.sin(TWO_PI * f * t));
        const atk = length * 0.35;
        const env = t < atk ? t / atk : Math.exp(-((t - atk) / (length - atk)) * 4.2);
        const s = tri * level * env;
        L[i] += s * (detune < 0 ? 1.05 : 0.95);
        R[i] += s * (detune < 0 ? 0.95 : 1.05);
      }
    }
  }

  // Wave chimes across the cascade phase
  for (const w of events.waves) {
    const hz = scale[Math.min(8, Math.max(0, w.step - 1))];
    strike(w.t, hz / 2, 0.11, 0.09, 'wood');
    strike(w.t + 0.025, hz, 0.22 + 0.02 * Math.min(w.step, 7), 0.10, 'glass');
    if (w.step >= 3) strike(w.t + 0.145, hz * 2, 0.16, 0.032, 'glass');
    if (w.personal) {
      strike(w.t + 0.045, 783.99, 0.21, 0.06, 'glass');
      strike(w.t + 0.14, 987.77, 0.24, 0.05, 'glass');
      strike(w.t + 0.30, 1174.66, 0.36, 0.04, 'glass');
    }
  }

  // Heartbeat held beat
  strike(events.tHold, 55, 0.32, 0.15, 'glass');
  strike(events.tHold + 0.20, 49, 0.38, 0.12, 'glass');

  // Tipped finale & warm swell
  const ft = events.tTipped;
  strike(ft, 65.41, 0.55, 0.16, 'wood');
  swell(ft + 0.04, 196, 2.2, 0.05);
  swell(ft + 0.18, 293.66, 2.0, 0.035);
  strike(ft, 196, 0.72, 0.10, 'bell');
  strike(ft, 392, 0.48, 0.10, 'glass');
  strike(ft + 0.095, 493.88, 0.52, 0.085, 'glass');
  strike(ft + 0.255, 587.33, 0.62, 0.075, 'bell');
  strike(ft + 0.45, 783.99, 0.85, 0.07, 'glass');
  strike(ft + 0.45, 392, 0.80, 0.06, 'bell');

  // Soft count-up coin ticks
  for (let k = 0; k < 5; k++) {
    const ct = events.tScoreOpen + 0.12 + k * 0.10;
    strike(ct, scale[Math.min(10, 4 + (k % 7))], 0.07, 0.038, 'glass');
  }

  // Gentle master fade-out over the last 0.35s & soft limiter
  const fadeStart = nSamples - Math.round(0.35 * sr);
  const pcm = Buffer.alloc(44 + nSamples * 4);
  pcm.write('RIFF', 0);
  pcm.writeUInt32LE(36 + nSamples * 4, 4);
  pcm.write('WAVE', 8);
  pcm.write('fmt ', 12);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(2, 22);
  pcm.writeUInt32LE(sr, 24);
  pcm.writeUInt32LE(sr * 4, 28);
  pcm.writeUInt16LE(4, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36);
  pcm.writeUInt32LE(nSamples * 4, 40);

  for (let i = 0; i < nSamples; i++) {
    const fade = i >= fadeStart ? (nSamples - i) / (nSamples - fadeStart) : 1;
    const l = Math.tanh(L[i] * 1.4) * 0.72 * fade;
    const r = Math.tanh(R[i] * 1.4) * 0.72 * fade;
    pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 32767))), 44 + i * 4);
    pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 32767))), 44 + i * 4 + 2);
  }
  fs.writeFileSync(wavPath, pcm);
}

/**
 * 1) Captures the real running Cascade result reveal (Waves -> held beat -> Tipped -> ScoreCard)
 *    via CDP screencast at 1280x720 @ 1.5x (1920x1080) and maps beats to an exact 5.0s MP4 + WebP.
 */
async function generateResultClip(browser, baseUrl) {
  console.log('1/3 Capturing live Cascade result reveal (1920x1080)...');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fl-result-'));
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('lantern-coast-light', 'night');
      // Record exact DOM transition timestamps in performance.now() ms
      window.__flMarks = { waves: [] };
      const startObs = () => {
        let lastWave = '';
        const check = () => {
          const t = performance.now();
          const strip = document.querySelector('.tp-scene-strip')?.textContent || '';
          const m = strip.match(/Wave (\d+)/);
          if (m && m[1] !== lastWave) {
            lastWave = m[1];
            window.__flMarks.waves.push({
              step: Number(m[1]),
              t,
              personal: strip.includes('Your lantern'),
            });
          }
          if (!window.__flMarks.tHold && document.querySelector('.coast-vignette')) {
            window.__flMarks.tHold = t;
          }
          if (!window.__flMarks.tTipped && document.querySelector('.coast-stamp')) {
            window.__flMarks.tTipped = t;
          }
          if (!window.__flMarks.tScoreOpen && document.querySelector('.score-card[data-open="true"]')) {
            window.__flMarks.tScoreOpen = t;
          }
          if (!window.__flMarks.tScoreDone && document.querySelector('.score-card[data-done="true"]')) {
            window.__flMarks.tScoreDone = t;
          }
        };
        const obs = new MutationObserver(check);
        obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true });
      };
      if (document.body) startObs();
      else document.addEventListener('DOMContentLoaded', startObs);
    });

    await page.goto(`${baseUrl}/game.html?mock&state=replay`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.coast-controls button:has-text("Skip")');
    await page.locator('.coast-controls button', { hasText: 'Skip' }).click();
    await page.waitForSelector('.coast-controls button:has-text("Replay Cascade")');

    // Start CDP screencast before clicking Replay Cascade
    const client = await ctx.newCDPSession(page);
    const frames = [];
    let cdpEpoch = null;
    client.on('Page.screencastFrame', async (ev) => {
      if (cdpEpoch === null) cdpEpoch = ev.metadata.timestamp;
      frames.push({
        tCdp: ev.metadata.timestamp,
        buf: Buffer.from(ev.data, 'base64'),
      });
      await client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {});
    });
    await client.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
    await page.waitForTimeout(120);

    // Sync CDP timestamp <-> performance.now() right when Replay Cascade starts
    const syncBefore = await page.evaluate(() => {
      window.__flMarks = { waves: [] };
      const btn = [...document.querySelectorAll('.coast-controls button')].find((b) =>
        b.textContent?.includes('Replay')
      );
      const tPerf = performance.now();
      btn.click();
      return { tPerf, tUnix: Date.now() / 1000 };
    });

    await page.waitForSelector('.score-card[data-done="true"]', { timeout: 15000 });
    await page.waitForTimeout(1600); // hold live harbor after score card completes
    await client.send('Page.stopScreencast');

    const marks = await page.evaluate(() => window.__flMarks);
    const perfNow = await page.evaluate(() => ({ p: performance.now(), u: Date.now() / 1000 }));
    await ctx.close();

    // Map performance.now() marks into CDP epoch timestamps
    // Note: CDP metadata.timestamp is Unix wall-clock seconds.
    const offsetSec = perfNow.u - perfNow.p / 1000;
    const toCdp = (perfMs) => offsetSec + perfMs / 1000;

    const tWave1 = toCdp(marks.waves[0]?.t ?? syncBefore.tPerf + 650);
    const tHold = toCdp(marks.tHold ?? syncBefore.tPerf + 5150);
    const tTipped = toCdp(marks.tTipped ?? syncBefore.tPerf + 5800);
    const tScoreDone = toCdp(marks.tScoreDone ?? syncBefore.tPerf + 8350);
    const tEndAvail = frames[frames.length - 1].tCdp;
    const tFinalEnd = Math.min(tEndAvail, tScoreDone + 1.45);

    console.log(`  captured ${frames.length} real frames:`, {
      waves: marks.waves.length,
      waveSpan: +(tHold - tWave1).toFixed(2),
      holdSpan: +(tTipped - tHold).toFixed(2),
      revealSpan: +(tScoreDone - tTipped).toFixed(2),
      finalHold: +(tFinalEnd - tScoreDone).toFixed(2),
    });

    // Piecewise time map -> exact 5.00s (150 frames @ 30fps)
    //   0.00..2.35s : Wave 1 .. Held beat .. Tipped! (uniform wave pacing with natural surge)
    //   2.35..3.60s : Tipped! -> ScoreCard complete (+10, +15, Total +25 pts, 3d streak)
    //   3.60..5.00s : 1.40s clean readable result hold with live harbor animation
    const OUT_TIP = 2.35;
    const OUT_DONE = 3.60;
    const OUT_TOTAL = 5.00;

    function mapOutToReal(tOut) {
      if (tOut <= OUT_TIP) {
        return tWave1 + (tOut / OUT_TIP) * (tTipped - tWave1);
      }
      if (tOut <= OUT_DONE) {
        return tTipped + ((tOut - OUT_TIP) / (OUT_DONE - OUT_TIP)) * (tScoreDone - tTipped);
      }
      return tScoreDone + ((tOut - OUT_DONE) / (OUT_TOTAL - OUT_DONE)) * (tFinalEnd - tScoreDone);
    }

    function mapRealToOut(tReal) {
      if (tReal <= tTipped) return ((tReal - tWave1) / Math.max(0.01, tTipped - tWave1)) * OUT_TIP;
      if (tReal <= tScoreDone) return OUT_TIP + ((tReal - tTipped) / Math.max(0.01, tScoreDone - tTipped)) * (OUT_DONE - OUT_TIP);
      return OUT_DONE + ((tReal - tScoreDone) / Math.max(0.01, tFinalEnd - tScoreDone)) * (OUT_TOTAL - OUT_DONE);
    }

    const FPS = 30;
    const totalOutFrames = Math.round(OUT_TOTAL * FPS); // 150
    const frameDir = path.join(tmpDir, 'out_frames');
    fs.mkdirSync(frameDir, { recursive: true });

    let idx = 0;
    for (let f = 0; f < totalOutFrames; f++) {
      const target = mapOutToReal(f / FPS);
      while (idx + 1 < frames.length && frames[idx + 1].tCdp <= target) idx++;
      // Pick whichever of idx or idx+1 is closer to target timestamp
      let pick = frames[idx];
      if (idx + 1 < frames.length && Math.abs(frames[idx + 1].tCdp - target) < Math.abs(pick.tCdp - target)) {
        pick = frames[idx + 1];
      }
      fs.writeFileSync(path.join(frameDir, `f${String(f).padStart(4, '0')}.png`), pick.buf);
    }

    // Build synchronized original game-synth audio WAV
    const audioWav = path.join(tmpDir, 'audio.wav');
    writeOriginalScoreAudio(audioWav, {
      waves: marks.waves.map((w) => ({ step: w.step, personal: w.personal, t: Math.max(0.04, mapRealToOut(toCdp(w.t))) })),
      tHold: mapRealToOut(tHold),
      tTipped: OUT_TIP,
      tScoreOpen: mapRealToOut(toCdp(marks.tScoreOpen ?? (marks.tTipped + 1000))),
    });

    const outMp4 = path.join(HERE, 'result-animation-5s.mp4');
    runFfmpeg([
      '-framerate', String(FPS),
      '-i', path.join(frameDir, 'f%04d.png'),
      '-i', audioWav,
      '-vf', 'scale=1920:1080,format=yuv420p',
      '-c:v', 'libx264', '-crf', '18', '-preset', 'medium',
      '-c:a', 'aac', '-ar', '48000', '-b:a', '160k',
      '-t', '5.000',
      '-movflags', '+faststart',
      outMp4,
    ]);
    console.log('  wrote', outMp4);

    // Lightweight inline animated WebP preview for GitHub README (< ~1.5MB)
    const outWebp = path.join(HERE, 'result-animation-5s.webp');
    runFfmpeg([
      '-i', outMp4,
      '-vf', 'fps=12,scale=840:-1:flags=lanczos',
      '-c:v', 'libwebp', '-lossless', '0', '-q:v', '78', '-compression_level', '5',
      '-loop', '0', '-an',
      outWebp,
    ]);
    console.log('  wrote', outWebp);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/**
 * 2) Generates docs/media/first-lantern-banner.png (1280x540) from the live sunset Harbor
 *    canvas + current pixel-lantern branding (src/client/game/lantern.svg + Pixelify Sans).
 */
async function generateBanner(browser, baseUrl) {
  console.log('2/3 Rendering README banner (1280x540)...');
  const W = 1280;
  const H = 540;
  const ctx = await browser.newContext({ viewport: { width: W, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('lantern-coast-light', 'sunset'));
  await page.goto(`${baseUrl}/game.html?mock&state=pivotal`, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas.tp-harbor');
  await page.addStyleTag({
    content: `
      header, nav, .tp-scene-title, .coast-tide, .coast-outcome,
      .tp-foot, .tp-note, .return-today, .tp-primary, .coast-yours,
      .coast-vignette, dialog, .tp-help, .tp-game::before { display: none !important; }
      .tp-game { padding: 0 !important; margin: 0 !important; }
    `,
  });
  await page.waitForTimeout(800);
  const harborDataUrl = await page.evaluate(() => {
    const cv = document.querySelector('canvas.tp-harbor');
    return cv.toDataURL('image/png');
  });
  await ctx.close();

  const bPage = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await bPage.setContent(`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face {
  font-family: 'Pixelify Sans';
  src: url(data:font/woff2;base64,${PIX_B64}) format('woff2');
  font-weight: 400 700;
}
* { box-sizing: border-box; }
html, body {
  margin: 0; width: ${W}px; height: ${H}px; overflow: hidden;
  background: #0e2435; font-family: 'Pixelify Sans', monospace;
}
.bg {
  position: absolute;
  left: -6px; top: -64px;
  width: ${W + 10}px; height: auto;
  image-rendering: pixelated;
}
.scrim {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(7,20,38,0.88) 0%, rgba(10,27,48,0.68) 38%, rgba(8,22,40,0.08) 72%, rgba(7,20,38,0.28) 100%);
}
.lockup {
  position: absolute; top: 28px; left: 0; right: 0;
  display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px;
}
.brand {
  display: inline-flex; align-items: center; gap: 16px;
  color: #fff1b7;
  font: 700 88px/1 'Pixelify Sans', monospace;
  letter-spacing: -0.03em;
  text-shadow: 0 4px #9c572f, 4px 7px #162238;
}
.logo { width: 76px; height: 76px; }
.logo svg { display: block; width: 100%; height: 100%; shape-rendering: crispEdges; }
.tagline {
  margin: 0;
  font: 600 38px/1.15 'Pixelify Sans', monospace;
  color: #fff4d6;
  text-shadow: 0 3px #102538;
}
</style>
</head>
<body>
  <img class="bg" src="${harborDataUrl}" alt="">
  <div class="scrim"></div>
  <div class="lockup">
    <div class="brand">
      <div class="logo">${LANTERN_SVG}</div>
      <span>First Lantern</span>
    </div>
    <p class="tagline">A daily crowd threshold game inside a Reddit post.</p>
  </div>
</body>
</html>`, { waitUntil: 'load' });
  await bPage.evaluate(() => document.fonts.ready);
  const bannerPath = path.join(HERE, 'first-lantern-banner.png');
  await bPage.screenshot({ path: bannerPath });
  await bPage.close();
  console.log('  wrote', bannerPath);
}

/**
 * 2b) Generates docs/media/first-lantern-cover.png (1920x1080 16:9) from the live sunset Harbor
 *     canvas + current pixel-lantern E wordmark (clean cover with no HUD).
 */
async function generateCover(browser, baseUrl) {
  console.log('Rendering cover image (1920x1080)...');
  const W = 1920;
  const H = 1080;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('lantern-coast-light', 'sunset'));
  await page.goto(`${baseUrl}/game.html?mock&state=pivotal`, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas.tp-harbor');
  await page.addStyleTag({
    content: `
      header, nav, .tp-scene-title, .coast-tide, .coast-outcome,
      .tp-foot, .tp-note, .return-today, .tp-primary, .coast-yours,
      .coast-vignette, dialog, .tp-help, .tp-game::before { display: none !important; }
      .tp-game { padding: 0 !important; margin: 0 !important; }
    `,
  });
  await page.waitForTimeout(800);
  const harborDataUrl = await page.evaluate(() => {
    const cv = document.querySelector('canvas.tp-harbor');
    return cv.toDataURL('image/png');
  });
  await ctx.close();

  const cPage = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await cPage.setContent(`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face {
  font-family: 'Pixelify Sans';
  src: url(data:font/woff2;base64,${PIX_B64}) format('woff2');
  font-weight: 400 700;
}
* { box-sizing: border-box; }
html, body {
  margin: 0; width: ${W}px; height: ${H}px; overflow: hidden;
  background: #0e2435; font-family: 'Pixelify Sans', monospace;
}
.bg {
  position: absolute;
  left: -8px; top: 0;
  width: ${W + 12}px; height: ${H}px;
  object-fit: cover;
  image-rendering: pixelated;
}
.scrim {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(7,20,38,0.48) 0%, transparent 34%);
}
.brand {
  position: absolute; top: 48px; left: 50%; transform: translateX(-50%);
  white-space: nowrap;
  display: inline-flex; align-items: center; gap: 24px;
  color: #fff1b7;
  font: 700 138px/1 'Pixelify Sans', monospace;
  letter-spacing: -0.03em;
  text-shadow: 0 6px #9c572f, 6px 11px #162238;
}
.logo { width: 120px; height: 120px; }
.logo svg { display: block; width: 100%; height: 100%; shape-rendering: crispEdges; }
</style>
</head>
<body>
  <img class="bg" src="${harborDataUrl}" alt="">
  <div class="scrim"></div>
  <div class="brand">
    <div class="logo">${LANTERN_SVG}</div>
    <span>First Lantern</span>
  </div>
</body>
</html>`, { waitUntil: 'load' });
  await cPage.evaluate(() => document.fonts.ready);
  const coverPath = path.join(HERE, 'first-lantern-cover.png');
  await cPage.screenshot({ path: coverPath });
  await cPage.close();
  console.log('  wrote', coverPath);
}

/**
 * 3) Captures clean current-UI gallery screenshots into docs/media/gallery/.
 */
async function generateGallery(browser, baseUrl) {
  console.log('3/3 Capturing current UI gallery screenshots...');
  fs.mkdirSync(GALLERY, { recursive: true });

  // 01-splash.png (desktop inline splash, 1280x720)
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.goto(`${baseUrl}/splash.html?mock`, { waitUntil: 'networkidle' });
    await p.waitForSelector('.tp-primary');
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(GALLERY, '01-splash.png') });
    await ctx.close();
  }

  // 02-choose-threshold.png (desktop picker at 40%, 1280x720)
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.addInitScript(() => localStorage.setItem('lantern-coast-light', 'night'));
    await p.goto(`${baseUrl}/game.html?mock&state=choose`, { waitUntil: 'networkidle' });
    await p.waitForSelector('input#threshold');
    await p.locator('input#threshold').focus();
    await p.keyboard.press('ArrowLeft'); // 50% -> 40%
    await p.waitForTimeout(450);
    await p.screenshot({ path: path.join(GALLERY, '02-choose-threshold.png') });
    await ctx.close();
  }

  // 03-cascade-result-desktop.png (desktop Tipped + Pivotal score card, 1280x720)
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.addInitScript(() => localStorage.setItem('lantern-coast-light', 'night'));
    await p.goto(`${baseUrl}/game.html?mock&state=pivotal`, { waitUntil: 'networkidle' });
    await p.waitForSelector('.score-card[data-done="true"]');
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(GALLERY, '03-cascade-result-desktop.png') });
    await ctx.close();
  }

  // 04-cascade-result-mobile.png (mobile 390x780 @ 2x)
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    await p.addInitScript(() => localStorage.setItem('lantern-coast-light', 'night'));
    await p.goto(`${baseUrl}/game.html?mock&state=pivotal`, { waitUntil: 'networkidle' });
    await p.waitForSelector('.score-card[data-done="true"]');
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(GALLERY, '04-cascade-result-mobile.png') });
    await ctx.close();
  }
  console.log('  wrote gallery PNGs in', GALLERY);
}

async function main() {
  const { chromium } = resolvePlaywright();
  const executablePath = resolveChrome();
  const { srv, baseUrl } = await startStaticServer();
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--headless=new', '--disable-gpu-sandbox'],
  });
  try {
    if (process.argv.includes('--cover-only')) {
      await generateCover(browser, baseUrl);
    } else {
      await generateResultClip(browser, baseUrl);
      await generateBanner(browser, baseUrl);
      await generateCover(browser, baseUrl);
      await generateGallery(browser, baseUrl);
    }
    console.log('All media assets generated.');
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
