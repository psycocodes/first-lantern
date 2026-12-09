// End-to-end walk of the client in mock mode against a static build.
// Usage: npx vite build && python3 -m http.server 4173 -d dist/client &
//        PLAYWRIGHT_CORE=/path/to/playwright-core CHROME=/usr/bin/google-chrome-stable node scripts/e2e-mock.mjs
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? 'playwright-core');
const base = process.env.BASE ?? 'http://localhost:4173';
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference' });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && !m.text().includes('favicon') && errors.push(m.text()));
let failed = 0;
const ok = (cond, msg) => {
  if (!cond) failed++;
  console.log((cond ? 'PASS ' : 'FAIL ') + msg);
};
const overflow = () =>
  page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1
  );
const wait = (ms) => page.waitForTimeout(ms);

for (const [w, h] of [[390, 780], [1280, 760], [360, 640]]) {
  const tag = `${w}x${h}`;
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`${base}/game.html?mock&state=first`);
  await wait(900);
  ok(await page.$eval('dialog.tp-help', (d) => d.open), `${tag} help auto-opens on first visit`);
  await page.click('dialog.tp-help .tp-primary');
  await wait(300);
  ok(!(await page.$eval('dialog.tp-help', (d) => d.open)), `${tag} help closes`);
  ok(!(await overflow()), `${tag} no overflow on first visit`);

  await page.goto(`${base}/game.html?mock&state=choose`);
  await wait(900);
  await page.focus('#threshold');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  ok((await page.textContent('.tp-choice output')).includes('30'), `${tag} slider moves to 30%`);
  ok(await page.isVisible('.harbor-you'), `${tag} you-are-here pin visible`);
  await page.click('.tp-commit');
  await wait(700);
  ok((await page.textContent('.tp-commit')).includes('hung at 30'), `${tag} commit shows Lantern hung at 30%`);
  ok(await page.isVisible('.harbor-you'), `${tag} pin stays after commit`);
  await page.focus('#threshold');
  await page.keyboard.press('ArrowRight');
  ok((await page.textContent('.tp-commit')).includes('Move from 30% to 40%'), `${tag} change label`);
  await page.click('.tp-keep');
  await wait(200);
  ok((await page.textContent('.tp-commit')).includes('hung at 30'), `${tag} Keep restores the saved call`);
  ok(!(await overflow()), `${tag} no overflow after commit`);
  await page.click('.tp-foot .tp-text-button');
  await wait(500);
  ok((await page.textContent('.tp-note')).trim().length > 0, `${tag} share gives feedback`);

  await page.click('.tp-help-button');
  await wait(300);
  ok(await page.$eval('dialog.tp-help', (d) => d.open), `${tag} help opens from ?`);
  await page.keyboard.press('Escape');
  await wait(200);

  const sky = await page.$('[aria-haspopup]');
  ok(!!sky, `${tag} sky control present`);
  if (sky) {
    await sky.focus();
    await page.keyboard.press('Enter');
    await wait(200);
    ok(await page.isVisible('[role=listbox]'), `${tag} sky menu opens from keyboard`);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await wait(400);
    ok(!(await page.isVisible('[role=listbox]')), `${tag} sky menu closes on select`);
  }
  const sound = await page.$('.town-tools button[aria-pressed]');
  ok(!!sound, `${tag} sound toggle present`);

  await page.click('text=Last night');
  await wait(1500);
  await page.mouse.click(Math.round(w / 2), Math.round(h * 0.42));
  await wait(3800);
  ok(!!(await page.$('.coast-stamp')), `${tag} tap skips the replay to the verdict`);
  ok(!(await overflow()), `${tag} no overflow on the result`);
  await page.screenshot({ path: `.playwright-mcp/e2e-result-${tag}.png` });
  await page.click('text=Replay Cascade');
  await wait(600);
  ok(!(await page.$('.coast-stamp')), `${tag} Replay restarts the Cascade`);
  await page.click('.return-today');
  await wait(400);
  ok(await page.isVisible('#threshold'), `${tag} returns to today's call`);
}

await page.setViewportSize({ width: 390, height: 780 });
for (const s of ['pivotal', 'joined', 'holdout-tip', 'fizzle-joined', 'fizzle-held']) {
  await page.goto(`${base}/game.html?mock&state=${s}`);
  await wait(800);
  await page.mouse.click(195, 330);
  await wait(4200);
  const text = (await page.textContent('.coast-outcome')).replace(/\s+/g, ' ');
  ok(/pts/.test(text) && !(await overflow()), `${s}: ${text.slice(0, 100)}`);
  await page.screenshot({ path: `.playwright-mcp/e2e-${s}.png` });
}
for (const s of ['no-history', 'loading', 'error', 'save-error', 'forecast-fizzle', 'reset-soon', 'replay', 'hold']) {
  await page.goto(`${base}/game.html?mock&state=${s}`);
  await wait(900);
  ok(!(await overflow()), `${s} renders without overflow`);
}
for (const [w, h] of [[390, 520], [700, 512]]) {
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`${base}/splash.html?mock`);
  await wait(800);
  ok(!(await overflow()) && (await page.isVisible('.tp-primary')), `splash ${w}x${h} fits with its button`);
}
ok(errors.length === 0, `no console errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
await browser.close();
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
