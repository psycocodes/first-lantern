// Builds lantern-{a..f}.svg from 16x16 ASCII pixel maps, plus index.html. Run: node gen.mjs
import { writeFileSync } from 'node:fs';
const P = { N: '#0e2435', n: '#102a40', G: '#ffd078', A: '#ffc063', C: '#fff4d6', R: '#9c572f' };
const L = {
  a: ['Harbor lantern: ring handle, amber cap and base, rust posts, cream flame', [
    '......RRRR......','.....R....R.....','......RRRR......','.......RR.......',
    '....AAAAAAAA....','...AAAAAAAAAA...','...RGGGGGGGGR...','...RGGGCCGGGR...',
    '...RGGCCCCGGR...','...RGGCCCCGGR...','...RGGGCCGGGR...','...RGGGGGGGGR...',
    '...AAAAAAAAAA...','....AAAAAAAA....','.....RRRRRR.....','................']],
  b: ['Paper sky lantern: wide glowing shell with ribs, drifting flame underneath', [
    '................','.....GGGGGG.....','....GGGGGGGG....','...GGAGGGGAGG...',
    '...GGAGCCGAGG...','...GGACCCCAGG...','...GGACCCCAGG...','...GGACCCCAGG...',
    '....GACCCCAG....','....GAGCCGAG....','.....RRRRRR.....','......R..R......',
    '.......CC.......','.......AA.......','........A.......','................']],
  c: ["Ship's oil lamp: round glass globe over a rust fount, side handle", [
    '......RRRR......','......R..R......','.....RRRRRR.....','......GCCG......',
    '......GCCG......','.....GGCCGG.....','....GGCCCCGG....','...GGGCCCCGGG...',
    '...GGGGCCGGGG...','....GGGGGGGG....','.....AAAAAA.....','...RRRRRRRRRRRR.',
    '..RRAAAAAAAARR.R','..RRRRRRRRRRRRR.','...RRRRRRRRRR...','................']],
  d: ['Flicker lantern: boxy frame with navy bars, leaning flame, one stray spark', [
    '............C...','................','.......RR.....A.','......R..R......',
    '.....RRRRRR.....','....RnnnnnnR....','....RGGGGGGR....','....RGGGCGGR....',
    '....RGGCCGGR....','....RGCCCGGR....','....RGCCCCGR....','....RGGCCGGR....',
    '....RnnnnnnR....','.....RRRRRR.....','................','................']],
  e: ['Beacon: small lantern throwing stepped amber rays in eight directions', [
    '.......AA.......','................','..A....RR....A..','...A..RRRR..A...',
    '.....RRRRRR.....','.....RGGGGR.....','.....GGCCGG.....','AA...GCCCCG...AA',
    '.....GCCCCG.....','.....GGCCGG.....','.....RGGGGR.....','...A.RRRRRR.A...',
    '..A..........A..','................','.......AA.......','................']],
  f: ['First lantern: dark window, the flame is a glowing number 1', [
    '......RRRR......','.....R....R.....','......RRRR......','....RRRRRRRR....',
    '...RRRRRRRRRR...','...RnnnnnnnnR...','...RnnnGCnnnR...','...RnnGCCnnnR...',
    '...RnnnCCnnnR...','...RnnnCCnnnR...','...RnnnCCnnnR...','...RnnGCCGnnR...',
    '...RnnnnnnnnR...','...RRRRRRRRRR...','....RRRRRRRR....','................']],
};
const svg = rows => {
  let out = '';
  rows.forEach((r, y) => {
    if (r.length !== 16) throw new Error(`row ${y} is ${r.length} wide: ${r}`);
    for (let x = 0; x < 16;) {
      const c = r[x]; let w = 1;
      while (r[x + w] === c) w++;
      if (c !== '.') out += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${P[c]}"/>`;
      x += w;
    }
  });
  if (rows.length !== 16) throw new Error('need 16 rows');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${out}</svg>\n`;
};
let cards = '';
for (const [k, [desc, rows]] of Object.entries(L)) {
  writeFileSync(`lantern-${k}.svg`, svg(rows));
  const f = `lantern-${k}.svg`;
  cards += `<section><h2>${k.toUpperCase()}</h2><p>${desc}</p><div class="sizes">${[16, 32, 64, 128].map(s => `<figure><img src="${f}" width="${s}" height="${s}" alt=""><figcaption>${s}</figcaption></figure>`).join('')}</div><div class="mark"><img src="${f}" width="32" height="32" alt=""><span>First Lantern</span></div></section>`;
}
cards += `<section class="cur"><h2>Now</h2><p>Current lantern.svg, for comparison</p><div class="sizes">${[16, 32, 64, 128].map(s => `<figure><img src="../../../src/client/game/lantern.svg" height="${s}" alt=""><figcaption>${s}</figcaption></figure>`).join('')}</div><div class="mark"><img src="../../../src/client/game/lantern.svg" width="43" height="32" alt=""><span>First Lantern</span></div></section>`;
writeFileSync('index.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lantern Logo Options</title>
<style>@font-face{font-family:Pixelify;src:url(../../../src/client/game/fonts/pixelify-sans.woff2) format('woff2')}
*{box-sizing:border-box}body{margin:0;padding:24px;background:#10263b;color:#fff4d6;font:14px/1.4 system-ui,sans-serif}
h1{font:600 28px Pixelify,monospace;color:#ffd078;margin:0 0 16px}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px}
section{background:#0e2435;border:2px solid #9c572f;padding:14px}section.cur{border-style:dashed;opacity:.85}
h2{font:600 32px Pixelify,monospace;color:#ffc063;margin:0}p{margin:2px 0 12px;min-height:2.8em}
.sizes{display:flex;align-items:flex-end;gap:14px}figure{margin:0;text-align:center}figcaption{font-size:11px;opacity:.7}
img{image-rendering:pixelated;display:block}.mark{display:flex;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #102a40}
.mark span{font:600 26px Pixelify,monospace;color:#fff4d6}</style>
<h1>First Lantern: logo options A–F</h1><main>${cards}</main></html>\n`);
