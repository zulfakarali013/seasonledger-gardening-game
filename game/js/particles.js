// Weather and celebration particles: rain that falls on the whole garden, watering sparkle,
// harvest motes that drift up from a picked bed. Purely visual; positions come from a fixed
// visual stream so a screenshot scene is the same every time it is staged.

import { makeRng } from './random.js';

export function makeParticles(kind, w, h) {
  const rng = makeRng(kind === 'rain' ? 777 : 555);
  const drops = [];
  const count = kind === 'rain' ? 130 : kind === 'storm' ? 210 : 0;
  for (let i = 0; i < count; i += 1) {
    drops.push({ x: rng() * w, y: rng() * h, s: 380 + rng() * 320, len: 9 + rng() * 8 });
  }
  return { kind, drops, w, h };
}

export function drawRain(ctx, particles, t) {
  if (!particles || particles.drops.length === 0) return;
  ctx.strokeStyle = particles.kind === 'storm' ? 'rgba(160, 200, 235, 0.75)' : 'rgba(150, 195, 235, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (const d of particles.drops) {
    const y = (d.y + t * d.s) % particles.h;
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x - 2.5, y + d.len);
  }
  ctx.stroke();
}

export function drawHarvestMarks(ctx, marks, bedRect) {
  for (const m of marks) {
    const r = bedRect(m.bed);
    const y = r.y - 6 - m.t * 26;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(46, 92, 30, ${Math.max(0, 1 - m.t)})`;
    ctx.fillText(m.text, r.x + r.w / 2, y);
  }
  ctx.textAlign = 'left';
}
