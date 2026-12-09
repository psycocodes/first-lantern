#!/usr/bin/env node
/**
 * Captures clean R4 local mock Cascade replay (docs/video/rebuild/in/r4.mp4 + r4_marks.json)
 * and renders the three branded editorial cards (hook.mp4, reset.mp4, end.mp4) into
 * docs/video/rebuild/gen/ using the running client (http://localhost:4173) or dist/client.
 */
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);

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

async function ensureServer(distDir, preferredUrl) {
  try {
    const res = await fetch(`${preferredUrl}/game.html`);
    if (res.ok) return { baseUrl: preferredUrl, close: async () => {} };
  } catch {}
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    const rel = u.pathname === '/' ? 'game.html' : u.pathname.replace(/^\/+/, '');
    const file = path.resolve(distDir, rel);
    if (!file.startsWith(distDir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  return {
    baseUrl: `http://127.0.0.1:${srv.address().port}`,
    close: () => new Promise((r) => srv.close(r)),
  };
}

const { chromium } = resolvePlaywright();

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const DIST = path.join(REPO, 'dist/client');
const IN_DIR = path.join(HERE, 'in');
const GEN = path.join(HERE, 'gen');
const PLATES = path.join(HERE, 'tmp_plates');
const FONTS_DIR = path.join(REPO, 'src/client/game/fonts');
const LANTERN_SVG = fs.readFileSync(path.join(REPO, 'src/client/game/lantern.svg'), 'utf8');
const PIX_B64 = fs.readFileSync(path.join(FONTS_DIR, 'pixelify-sans.woff2')).toString('base64');
const JER_B64 = fs.readFileSync(path.join(FONTS_DIR, 'jersey10-latin.woff2')).toString('base64');

const W = 1920;
const H = 1080;
const FPS = 30;
const CHROME = resolveChrome();

fs.mkdirSync(IN_DIR, { recursive: true });
fs.mkdirSync(GEN, { recursive: true });
fs.mkdirSync(PLATES, { recursive: true });

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
}

const FULL_CANVAS_CSS = `
  header, nav, .tp-scene-title, .coast-tide,
  .tp-foot, .tp-note, .return-today, .tp-primary, .coast-yours,
  .coast-vignette, dialog, .tp-help, .tp-game::before, .tp-splash::before {
    display: none !important;
  }
  .coast-outcome {
    position: fixed !important;
    inset: auto !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }
  .tp-game, .tp-splash {
    padding: 0 !important;
    margin: 0 !important;
  }
`;

async function captureR4MockReplay(browser, baseUrl) {
  console.log('1/4 Capturing real-time 1.0x mock R4 Cascade replay from', baseUrl);
  const frameDir = path.join(PLATES, 'r4_frames');
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('lantern-coast-light', 'night');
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

  const client = await ctx.newCDPSession(page);
  const frames = [];
  client.on('Page.screencastFrame', async (ev) => {
    frames.push({ tCdp: ev.metadata.timestamp, buf: Buffer.from(ev.data, 'base64') });
    await client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {});
  });
  await client.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
  await page.waitForTimeout(200);

  const syncStart = await page.evaluate(() => {
    window.__flMarks = { waves: [] };
    const btn = [...document.querySelectorAll('.coast-controls button')].find((b) =>
      b.textContent?.includes('Replay')
    );
    const tPerf = performance.now();
    btn.click();
    return { tPerf, tUnix: Date.now() / 1000 };
  });

  await page.waitForSelector('.score-card[data-done="true"]', { timeout: 20000 });
  // Hold live harbor for 7.5s after score card completes (leaves room for unhurried read + handle)
  await page.waitForTimeout(7500);
  await client.send('Page.stopScreencast');

  const marks = await page.evaluate(() => window.__flMarks);
  const perfNow = await page.evaluate(() => ({ p: performance.now(), u: Date.now() / 1000 }));
  await ctx.close();

  const offsetSec = perfNow.u - perfNow.p / 1000;
  const toCdp = (perfMs) => offsetSec + perfMs / 1000;

  const tStartCdp = toCdp(syncStart.tPerf);
  const tEndCdp = frames[frames.length - 1].tCdp;
  const rawDur = Math.max(12.0, tEndCdp - tStartCdp);
  const targetDur = Math.min(18.0, rawDur);
  const totalOutFrames = Math.round(targetDur * FPS);

  let idx = 0;
  for (let f = 0; f < totalOutFrames; f++) {
    const target = tStartCdp + f / FPS;
    while (idx + 1 < frames.length && frames[idx + 1].tCdp <= target) idx++;
    let pick = frames[idx];
    if (idx + 1 < frames.length && Math.abs(frames[idx + 1].tCdp - target) < Math.abs(pick.tCdp - target)) {
      pick = frames[idx + 1];
    }
    fs.writeFileSync(path.join(frameDir, `f${String(f).padStart(4, '0')}.png`), pick.buf);
  }

  const outMp4 = path.join(IN_DIR, 'r4.mp4');
  runFfmpeg([
    '-framerate', String(FPS),
    '-i', path.join(frameDir, 'f%04d.png'),
    '-vf', `scale=${W}:${H},format=yuv420p`,
    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium',
    '-movflags', '+faststart',
    outMp4,
  ]);

  const relMarks = {
    source: 'http://localhost:4173/game.html?mock&state=replay (night sky, 1280x720@1.5x)',
    durationSec: +(totalOutFrames / FPS).toFixed(3),
    waves: marks.waves.map((w) => ({
      step: w.step,
      personal: w.personal,
      tSec: +(toCdp(w.t) - tStartCdp).toFixed(3),
    })),
    tHoldSec: marks.tHold ? +(toCdp(marks.tHold) - tStartCdp).toFixed(3) : null,
    tTippedSec: marks.tTipped ? +(toCdp(marks.tTipped) - tStartCdp).toFixed(3) : null,
    tScoreOpenSec: marks.tScoreOpen ? +(toCdp(marks.tScoreOpen) - tStartCdp).toFixed(3) : null,
    tScoreDoneSec: marks.tScoreDone ? +(toCdp(marks.tScoreDone) - tStartCdp).toFixed(3) : null,
  };
  fs.writeFileSync(path.join(HERE, 'r4_marks.json'), JSON.stringify(relMarks, null, 2) + '\n');
  console.log('  wrote', outMp4, 'duration:', relMarks.durationSec, 's; marks:', relMarks);
}

async function captureHarborPlate(browser, { url, light, beforeCapture, captureMs, waitForTipMs, targetSec, outPath }) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H } });
  const page = await ctx.newPage();
  await page.addInitScript((sky) => localStorage.setItem('lantern-coast-light', sky), light);
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('canvas.tp-harbor');
  await page.addStyleTag({ content: FULL_CANVAS_CSS });
  await page.waitForTimeout(250);
  if (beforeCapture) await beforeCapture(page);

  const dataUrls = await page.evaluate(async ({ captureMs, waitForTipMs }) => {
    const cv = document.querySelector('canvas.tp-harbor');
    const out = [];
    const t0 = performance.now();
    let tipAt = null;
    while (true) {
      const now = performance.now();
      if (waitForTipMs) {
        if (!tipAt && document.querySelector('.coast-stamp')) tipAt = now;
        if (tipAt && now - tipAt >= waitForTipMs) break;
        if (now - t0 >= 12000) break;
      } else if (now - t0 >= captureMs) {
        break;
      }
      out.push(cv.toDataURL('image/webp', 1.0));
      await new Promise((r) => setTimeout(r, 95));
    }
    return out;
  }, { captureMs: captureMs || 0, waitForTipMs: waitForTipMs || 0 });

  await ctx.close();
  const frameDir = path.join(PLATES, path.basename(outPath, '.mp4'));
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });
  dataUrls.forEach((u, i) => {
    fs.writeFileSync(path.join(frameDir, `f${String(i).padStart(4, '0')}.webp`), Buffer.from(u.split(',')[1], 'base64'));
  });
  const srcFps = Math.max(1, dataUrls.length / targetSec);
  runFfmpeg([
    '-framerate', srcFps.toFixed(4),
    '-i', path.join(frameDir, 'f%04d.webp'),
    '-vf', `crop=iw-4:ih:4:0,scale=${W}:${H}:flags=neighbor,fps=${FPS},format=yuv420p`,
    '-t', String(targetSec),
    '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium',
    outPath,
  ]);
}

function baseHtml(body, style, script) {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"><style>
@font-face { font-family: 'Pixelify Sans'; src: url(data:font/woff2;base64,${PIX_B64}) format('woff2'); font-weight: 400 700; }
@font-face { font-family: 'Jersey 10'; src: url(data:font/woff2;base64,${JER_B64}) format('woff2'); font-weight: 400 700; size-adjust: 125%; }
* { box-sizing: border-box; }
html, body {
  margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: transparent;
  color: #fff4d6; font-family: 'Pixelify Sans', monospace; -webkit-font-smoothing: antialiased;
}
.lantern-svg svg { display: block; width: 100%; height: 100%; shape-rendering: crispEdges; }
${style}
</style></head>
<body>${body}<script>
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
${script}
</script></body></html>`;
}

async function renderOverlayAndComposite(browser, { name, plate, duration, settleAt, html }) {
  console.log(`Rendering card ${name} (${duration}s)...`);
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const outMp4 = path.join(GEN, name);
  const ovMov = path.join(PLATES, `${name}.ov.mkv`);
  const totalFrames = Math.round(duration * FPS);
  const settleFrame = Math.min(totalFrames, Math.ceil(settleAt * FPS));

  const ff = spawn('ffmpeg', [
    '-nostdin', '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-vcodec', 'png', '-r', String(FPS), '-i', '-',
    '-c:v', 'png', '-pix_fmt', 'rgba', ovMov,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  let settledBuf = null;
  for (let f = 0; f < totalFrames; f++) {
    let buf;
    if (f <= settleFrame || !settledBuf) {
      await page.evaluate((sec) => window.renderAt(sec), f / FPS);
      buf = await page.screenshot({ omitBackground: true, type: 'png' });
      if (f === settleFrame) settledBuf = buf;
    } else {
      buf = settledBuf;
    }
    if (!ff.stdin.write(buf)) await new Promise((res) => ff.stdin.once('drain', res));
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))));
  await page.close();

  runFfmpeg([
    '-i', plate, '-i', ovMov,
    '-filter_complex', '[0:v][1:v]overlay=0:0:shortest=1,format=yuv420p[v]',
    '-map', '[v]', '-r', String(FPS), '-c:v', 'libx264', '-crf', '16', '-preset', 'medium',
    outMp4,
  ]);
}

const HOOK_HTML = baseHtml(
  `<div class="scrim"></div>
   <div class="lockup">
     <div class="eyebrow" id="eye">ONE LANTERN CAN LIGHT A WHOLE TOWN</div>
     <h1 class="headline" id="title">Would you go first?</h1>
   </div>`,
  `.scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(7,21,38,0.82) 0%, rgba(7,21,38,0.34) 22%, transparent 40%); }
   .lockup { position: absolute; top: 38px; left: 0; right: 0; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; }
   .eyebrow { font-family: 'Jersey 10', monospace; font-size: 26px; letter-spacing: 0.14em; color: #ffd078; text-shadow: 0 3px #102538; }
   .headline { margin: 0; font: 700 84px/1 'Pixelify Sans', monospace; letter-spacing: -0.02em; color: #fff4d6; text-shadow: 0 4px #102538, 0 8px 24px rgba(7,15,28,0.65); }`,
  `window.renderAt = (t) => {
     const k1 = easeOut(t / 0.45);
     const k2 = easeOut((t - 0.18) / 0.45);
     const eye = document.getElementById('eye'); const title = document.getElementById('title');
     eye.style.opacity = k1; eye.style.transform = 'translateY(' + ((1 - k1) * 10) + 'px)';
     title.style.opacity = k2; title.style.transform = 'translateY(' + ((1 - k2) * 16) + 'px)';
   };`
);

const RESET_HTML = baseHtml(
  `<div class="veil"></div>
   <div class="center">
     <div class="lantern-svg mark" id="mark">${LANTERN_SVG}</div>
     <h1 class="title" id="title">Reset</h1>
     <div class="rail" id="rail"><i class="fill" id="fill"></i><i class="knob" id="knob"></i></div>
     <div class="sub" id="sub">00:00 UTC · Every call resolves at once</div>
     <div class="note" id="note">Demo · Next: local Cascade preview (mock data)</div>
   </div>`,
  `.veil { position: absolute; inset: 0; background: radial-gradient(circle at 50% 48%, rgba(8,22,42,0.74) 0%, rgba(6,16,32,0.90) 100%); }
   .center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
   .mark { width: 58px; height: 58px; margin-bottom: 10px; }
   .title { margin: 0; font: 700 128px/0.95 'Pixelify Sans', monospace; color: #ffd078; text-shadow: 0 5px #9c572f, 5px 9px #102538; }
   .rail { position: relative; width: 340px; height: 4px; margin: 28px 0 26px; background: rgba(140, 159, 159, 0.35); }
   .rail .fill { position: absolute; left: 50%; top: 0; bottom: 0; transform: translateX(-50%); background: #efae55; }
   .rail .knob { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 14px; height: 18px; background: #fff0a4; box-shadow: inset 3px 0 #e5a147, inset -3px 0 #e5a147, 0 -3px #915734, 0 3px #915734; }
   .sub { font: 600 42px/1.15 'Pixelify Sans', monospace; color: #fff4d6; text-shadow: 0 3px #102538; }
   .note { margin-top: 22px; font-family: 'Jersey 10', monospace; font-size: 28px; color: #ffd078; opacity: 0.92; text-shadow: 0 2px #102538; letter-spacing: 0.03em; }`,
  `window.renderAt = (t) => {
     const kMark = easeOut(t / 0.32); const kTitle = easeOut((t - 0.08) / 0.35);
     const kLine = easeInOut((t - 0.16) / 0.45); const kSub = easeOut((t - 0.30) / 0.38);
     const kNote = easeOut((t - 0.44) / 0.38);
     const mark = document.getElementById('mark');
     mark.style.opacity = kMark; mark.style.transform = 'scale(' + (0.85 + 0.15 * kMark) + ')';
     const title = document.getElementById('title');
     title.style.opacity = kTitle; title.style.transform = 'translateY(' + ((1 - kTitle) * 14) + 'px)';
     document.getElementById('rail').style.opacity = kLine > 0 ? 1 : 0;
     document.getElementById('fill').style.width = Math.round(340 * kLine) + 'px';
     document.getElementById('knob').style.opacity = kLine;
     const sub = document.getElementById('sub');
     sub.style.opacity = kSub; sub.style.transform = 'translateY(' + ((1 - kSub) * 10) + 'px)';
     document.getElementById('note').style.opacity = 0.92 * kNote;
   };`
);

const END_HTML = baseHtml(
  `<div class="scrim"></div>
   <div class="lockup">
     <div class="brand" id="brand"><div class="lantern-svg logo">${LANTERN_SVG}</div><span>First Lantern</span></div>
     <div class="sub" id="sub">A new Goal every day</div>
     <div class="cta" id="cta">r/FirstLantern</div>
     <div class="hint" id="hint">Play inside the Reddit post</div>
   </div>`,
  `.scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(8,21,39,0.86) 0%, rgba(12,28,50,0.62) 34%, transparent 58%); }
   .lockup { position: absolute; top: 56px; left: 0; right: 0; display: flex; flex-direction: column; align-items: center; text-align: center; }
   .brand { display: inline-flex; align-items: center; gap: 18px; color: #fff1b7; font: 700 108px/1 'Pixelify Sans', monospace; letter-spacing: -0.03em; text-shadow: 0 4px #9c572f, 4px 8px #162238; }
   .logo { width: 88px; height: 88px; }
   .sub { margin-top: 14px; font: 600 42px/1.15 'Pixelify Sans', monospace; color: #fff4d6; text-shadow: 0 3px #102538; }
   .cta { margin-top: 22px; padding: 14px 36px 17px; background: #ffc063; color: #282535; font: 700 42px/1 'Pixelify Sans', monospace; box-shadow: inset 0 -5px #c97b40; clip-path: polygon(6px 0, calc(100% - 6px) 0, calc(100% - 6px) 5px, 100% 5px, 100% calc(100% - 5px), calc(100% - 6px) calc(100% - 5px), calc(100% - 6px) 100%, 6px 100%, 6px calc(100% - 5px), 0 calc(100% - 5px), 0 5px, 6px 5px); }
   .hint { margin-top: 14px; font-family: 'Jersey 10', monospace; font-size: 28px; color: #fff4d6; text-shadow: 0 2px #102538; }`,
  `window.renderAt = (t) => {
     const k1 = easeOut((t - 0.08) / 0.45); const k2 = easeOut((t - 0.30) / 0.42);
     const k3 = easeOut((t - 0.55) / 0.40); const k4 = easeOut((t - 0.78) / 0.38);
     const brand = document.getElementById('brand'); brand.style.opacity = k1; brand.style.transform = 'translateY(' + ((1 - k1) * 16) + 'px)';
     const sub = document.getElementById('sub'); sub.style.opacity = k2; sub.style.transform = 'translateY(' + ((1 - k2) * 12) + 'px)';
     const cta = document.getElementById('cta'); cta.style.opacity = k3; cta.style.transform = 'translateY(' + ((1 - k3) * 10) + 'px) scale(' + (0.95 + 0.05 * k3) + ')';
     document.getElementById('hint').style.opacity = k4;
   };`
);

async function main() {
  const srv = await ensureServer(DIST, process.env.CLIENT_URL || 'http://localhost:4173');
  const browser = await chromium.launch({
    ...(CHROME ? { executablePath: CHROME } : {}),
    args: ['--no-sandbox', '--headless=new', '--disable-gpu-sandbox'],
  });
  try {
    await captureR4MockReplay(browser, srv.baseUrl);

    console.log('2/4 Capturing Harbor plates for editorial cards...');
    await captureHarborPlate(browser, {
      url: `${srv.baseUrl}/game.html?mock&state=replay`,
      light: 'night',
      beforeCapture: async (page) => {
        await page.evaluate(() => [...document.querySelectorAll('.coast-controls button')].find((b) => b.textContent?.includes('Skip'))?.click());
        await page.waitForTimeout(120);
        await page.evaluate(() => [...document.querySelectorAll('.coast-controls button')].find((b) => b.textContent?.includes('Replay'))?.click());
        await page.waitForTimeout(250);
      },
      waitForTipMs: 2800,
      targetSec: 5.2,
      outPath: path.join(PLATES, 'plate_cascade.mp4'),
    });

    await captureHarborPlate(browser, {
      url: `${srv.baseUrl}/game.html?mock&state=no-history`,
      light: 'night',
      captureMs: 4000,
      targetSec: 4.0,
      outPath: path.join(PLATES, 'plate_night.mp4'),
    });

    await captureHarborPlate(browser, {
      url: `${srv.baseUrl}/game.html?mock&state=pivotal`,
      light: 'sunset',
      beforeCapture: async (page) => { await page.waitForTimeout(700); },
      captureMs: 6200,
      targetSec: 6.2,
      outPath: path.join(PLATES, 'plate_sunset.mp4'),
    });

    console.log('3/4 Rendering cards hook.mp4, reset.mp4, end.mp4...');
    await renderOverlayAndComposite(browser, { name: 'hook.mp4', plate: path.join(PLATES, 'plate_cascade.mp4'), duration: 5.2, settleAt: 0.75, html: HOOK_HTML });
    await renderOverlayAndComposite(browser, { name: 'reset.mp4', plate: path.join(PLATES, 'plate_night.mp4'), duration: 4.0, settleAt: 0.90, html: RESET_HTML });
    await renderOverlayAndComposite(browser, { name: 'end.mp4', plate: path.join(PLATES, 'plate_sunset.mp4'), duration: 6.2, settleAt: 1.25, html: END_HTML });
    console.log('4/4 Done!');
  } finally {
    await browser.close();
    await srv.close();
    fs.rmSync(PLATES, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
