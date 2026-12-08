import { useEffect, useRef } from 'react';

type HarborProps = { joined: number; players: number; threshold?: number; paused?: boolean; onPick?: ((threshold: number) => void) | undefined };

const W = 512;
const H = 194;
type Pixel = CanvasRenderingContext2D;

function noise(n: number) {
  let h = Math.imul(n ^ 0x6d2b79f5, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function box(c: Pixel, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function roof(c: Pixel, x: number, y: number, w: number, h: number, color: string) {
  for (let i = 0; i < h; i++) {
    const span = Math.max(1, Math.round(w * (i + 1) / h));
    box(c, x + (w - span) / 2, y + i, span, 1, color);
  }
}
function disk(c: Pixel, x: number, y: number, r: number, color: string) {
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    box(c, x - dx, y + dy, dx * 2 + 1, 1, color);
  }
}
function ridge(x: number, back: boolean) {
  return Math.round(back ? 87 + 11 * Math.sin(x / 43) + 7 * Math.cos(x / 20) + 2 * Math.sin(x / 4)
    : 107 + 9 * Math.sin(x / 35) + 4 * Math.cos(x / 17));
}
function pier(x: number) { return Math.round(150 + 5 * Math.sin(x / 55)); }
const homes = Array.from({ length: 31 }, (_, i) => {
  const row = i < 16 ? 0 : 1;
  const n = row ? i - 16 : i;
  const x = n * 33 + (row ? 11 : -5) + Math.floor(noise(i + 42) * 7);
  const w = 13 + Math.floor(noise(i + 88) * 15);
  const h = 9 + Math.floor(noise(i + 61) * 12);
  const ground = pier(x) - (row ? 3 : 13) - Math.floor(noise(i + 12) * 6);
  return { x, w, h, ground, row };
});

function paintTown(c: Pixel) {
  const sky = c.createLinearGradient(0, 0, 0, 145);
  sky.addColorStop(0, '#14213f'); sky.addColorStop(.45, '#384368');
  sky.addColorStop(.74, '#a27783'); sky.addColorStop(.95, '#f1b285');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  for (let i = 1; i < 120; i++) {
    const x = noise(i * 19) * W, y = noise(i * 31) * 80;
    box(c, x, y, 1, 1, i % 7 ? '#858ca4' : '#edcf9f');
    if (i % 31 === 0) { box(c, x - 1, y, 3, 1, '#edcf9f'); box(c, x, y - 1, 1, 3, '#edcf9f'); }
  }
  disk(c, 384, 43, 20, '#d39677'); disk(c, 384, 42, 18, '#f7d89c');
  box(c, 368, 44, 15, 2, '#e4b989'); box(c, 378, 50, 19, 1, '#ebc18f');
  for (let i = 0; i < 43; i++) {
    const x = noise(i + 42) * W, y = 47 + noise(i + 61) * 40;
    box(c, x, y, 8 + Math.floor(noise(i) * 40), 1, y > 66 ? '#b58e93' : '#626181');
  }
  for (let x = 0; x < W; x++) {
    const y = ridge(x, true);
    box(c, x, y, 1, H - y, '#52516e');
    const near = ridge(x, false);
    box(c, x, near, 1, H - near, '#323f55');
  }
  for (let i = 0; i < 125; i++) {
    const x = Math.round(noise(i * 11 + 4) * W);
    const y = ridge(x, false), h = 3 + Math.floor(noise(i + 51) * 8);
    roof(c, x, y - h, h - 1, h, '#323f55');
  }
  // Stone viaduct and the signal tower on the eastern headland.
  box(c, 280, 111, 115, 4, '#384051');
  for (let x = 281; x <= 390; x += 14) {
    box(c, x, 114, 3, 22, '#343949'); box(c, x - 2, 114, 7, 3, '#343949');
  }
  for (let y = 0; y < 43; y++) {
    const width = 8 + Math.floor(y / 10);
    box(c, 428 - width / 2, 75 + y, width, 1, y > 17 && y < 25 ? '#a65e58' : '#ddd0ad');
    box(c, 428 + width / 2 - 3, 75 + y, 3, 1, '#8c7d83');
  }
  box(c, 422, 73, 12, 2, '#323845'); box(c, 424, 66, 8, 7, '#313341');
  box(c, 425, 67, 5, 4, '#ffe3a1'); roof(c, 421, 60, 14, 6, '#873f43');
  box(c, 428, 56, 1, 5, '#242f3d'); box(c, 428, 82, 2, 4, '#3b4151');
  for (let x = 0; x < W; x++) {
    const base = pier(x);
    box(c, x, base - 15, 1, H - base + 15, '#39414b');
    box(c, x, base, 1, 2, '#b08670'); box(c, x, base + 2, 1, 7, '#37424d');
  }
  homes.forEach(({x,w,h,ground,row}, i) => {
    const y = ground - h;
    const color = ['#797987','#ac8076','#8c8190','#a18c7f','#637784'][i % 5]!;
    box(c,x,y,w,h,color); box(c,x+w-4,y,4,h,'#555665');
    const top = 5 + i % 5;
    box(c,x+w-6,y-top-2,3,7,'#5e505b');
    roof(c,x-2,y-top,w+4,top,['#4e4c62','#704f58','#414d5e'][i % 3]!);
    box(c,x-2,y-1,w+4,2,'#343b4a');
    for (let j = 3; j < w-3; j += 6) {
      box(c,x+j,y+3,3,4,'#404451'); box(c,x+j,y+4,1,2,'#84716d');
      if (h>15) box(c,x+j,y+10,3,3,'#54505d');
    }
    box(c,x+3,ground-5,3,5,'#414450');
    if (row && i%3===0) { box(c,x+1,ground-7,w-4,3,'#a56358'); box(c,x+3,ground-7,2,3,'#c8a685'); }
  });
  for (let x = 0; x < W; x++) {
    const shore = pier(x)+8;
    box(c,x,shore,1,H-shore,'#273e51'); box(c,x,shore,1,1,'#536775');
    if (x%12<2) box(c,x,shore-4,1,6,'#263340');
  }
  for (let i=0; i<390; i++) {
    const x=noise(i*13+55)*W, y=159+noise(i*37+17)*36;
    if (y>pier(x)+9) box(c,x,y,2+Math.round(noise(i+37)*7),1,i%5?'#344e60':'#506575');
  }
  // Moored fishing boats with masts, cabins, and reflections.
  for (const [x,y,w] of [[62,174,28],[247,169,20],[391,180,31]] as const) {
    box(c,x,y,w,2,'#b08d78'); box(c,x+2,y+2,w-5,3,'#182d3f');
    box(c,x+6,y-4,9,4,'#ae9291'); box(c,x+8,y-3,2,2,'#354a58');
    box(c,x+w-9,y-15,1,15,'#283947'); box(c,x+w-8,y-14,4,2,'#c77f61');
    box(c,x+3,y+6,w-3,1,'#415565');
  }
}

export function Harbor({ joined, players, threshold, paused = false, onPick }: HarborProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({joined, players, threshold, paused});
  useEffect(() => { state.current = {joined, players, threshold, paused}; }, [joined,players,threshold,paused]);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const back = document.createElement('canvas'); back.width=W; back.height=H;
    const bc = back.getContext('2d')!; paintTown(bc);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, previous = 0, time = 0, visibleLights = 0;
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      const dt = now - previous;
      if (dt < 85 || document.hidden) return;
      previous = now;
      const c = ctx!;
      const { joined: n, players: total, threshold: signal, paused: stopped } = state.current;
      if (!media.matches && !stopped) time += Math.min(150, dt) / 1000;
      c.drawImage(back,0,0);
      // Pennants travel along the viaduct as the town rallies.
      const pennants = total ? Math.round(14 * n / total) : 0;
      for (let j = 0; j < 14; j++) {
        const x = 282 + j * 8;
        box(c,x,105,1,7,'#494957');
        if (j < pennants) {
          const y = 105 + Math.round(Math.sin(time * 2 + j));
          box(c,x+1,y,5,2,j % 2 ? '#de866b' : '#eed08a');
          box(c,x+1,y+2,3,2,j % 2 ? '#c77265' : '#cba86d');
        }
      }
      // Window light advances along the waterfront as actual players join.
      const count = Math.min(48, total);
      const targetLights = total ? Math.round(count * n / total) : 0;
      const distance = targetLights - visibleLights;
      if (media.matches) visibleLights = targetLights;
      else if (!stopped) visibleLights += Math.sign(distance) * Math.min(Math.abs(distance), Math.max(1, Math.ceil(Math.abs(distance) / 3)));
      const lit = visibleLights;
      for (let i=0; i<count; i++) {
        const x = 8 + i * 493 / Math.max(1,count-1);
        const y = pier(x) - 2 + (i%2);
        const active = i<lit;
        const h = homes[(i*7)%homes.length]!;
        if (active) {
          box(c,h.x+3,h.ground-h.h+3,3,4,'#ffcd76');
          box(c,h.x+9,h.ground-h.h+3,2,3,'#e7ab61');
          box(c,x+2,y-5,2,2,'#ffe2a0');
          box(c,x+1,y+12+Math.sin(time+i)*1.5,3,1,'#b19679');
        }
        box(c,x,y-5,2,2,'#d7a687');
        box(c,x-1,y-3,3,3,active?'#dca261':'#41485c');
        box(c,x,y,1,1,'#242f40');
      }
      for(let i=0;i<12;i++) {
        const x= (i*43 + Math.floor(time*2))%W;
        box(c,x,166+(i*11)%28,4,1,'#607882');
      }
      if (signal !== undefined) {
        const rect = canvas!.getBoundingClientRect();
        const scale = Math.max(rect.width / W, rect.height / H);
        const visibleWidth = rect.width / scale;
        const offset = (W - visibleWidth) * (window.innerWidth <= 530 ? .64 : .55);
        const x = offset + 12 + (visibleWidth - 24) * signal / 100, y=pier(x)-1;
        box(c,x,y-14,1,14,'#fff1be'); box(c,x+1,y-14,9,5,'#fabe62');
        box(c,x+1,y-10,5,2,'#db8252');
      }
    }
    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }, []);
  function pickAt(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!onPick) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const scale = Math.max(bounds.width / W, bounds.height / H);
    const fraction = (event.clientX - bounds.left - 12 * scale) / Math.max(1, bounds.width - 24 * scale);
    onPick(10 * Math.round(Math.max(0, Math.min(1, fraction)) * 10));
  }
  return <canvas ref={ref} width={W} height={H} className={onPick ? 'tp-harbor tp-interactive' : 'tp-harbor'} aria-hidden="true"
    onPointerDown={onPick ? event => { event.currentTarget.setPointerCapture(event.pointerId); pickAt(event); } : undefined}
    onPointerMove={onPick ? event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) pickAt(event); } : undefined} />;

}
