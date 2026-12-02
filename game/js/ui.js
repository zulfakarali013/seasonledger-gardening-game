// Overlay screens: the title, the Crop Book & Shop, the season audit, and the day-28
// Harvest Festival. Each is drawn over the garden and registers its own click boxes.

import { CROPS } from './crops.js';
import { SEASONS } from './seasons.js';
import { hitboxes } from './render.js';
import { cropById } from './crops.js';

function box(x, y, w, h, action, data) {
  hitboxes.push({ x, y, w, h, action, data });
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(20, 26, 16, 0.62)';
  ctx.fillRect(0, 0, 1280, 720);
}

function sheet(ctx, x, y, w, h) {
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b8a678';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function button(ctx, x, y, w, h, label, action, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.fill();
  ctx.fillStyle = '#1d2416';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 5);
  ctx.textAlign = 'left';
  box(x, y, w, h, action, null);
}

export function drawTitle(ctx, state) {
  dim(ctx);
  sheet(ctx, 240, 120, 800, 470);
  ctx.fillStyle = '#3c3423';
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('SEASONLEDGER', 640, 205);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#7a3b14';
  ctx.fillText('The Ledger Gardens of Tumbuh Vale', 640, 238);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#4a4130';
  const lines = [
    '12 crops · 4 growth stages · 24 beds · 28-day years',
    '4 tools in hand · 5 valley folk writing orders · 2 soils that remember',
    '',
    'Keep a garden the way a ledger is kept: every bed planted, watered,',
    'graded and accounted. The Ledger panel audits your beds each day and',
    'names the worst problem in the garden — and its fix — before it costs you.',
    'Fill the valley\'s orders, earn the season\'s target, and close the year',
    'at the Harvest Festival on day 28.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 285 + i * 25));
  ctx.textAlign = 'left';
  button(ctx, 490, 505, 300, 52, 'OPEN THE LEDGER ▸', 'start', '#ffd94a');
  void state;
}

export function drawBook(ctx, state) {
  dim(ctx);
  sheet(ctx, 90, 56, 1100, 620);
  ctx.fillStyle = '#3c3423';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('The Crop Book & Seed Shop', 120, 96);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#4a4130';
  ctx.fillText(`Purse: ${state.inv.coins} coins · click a card to buy one seed · home-season crops sell at +30%`, 120, 120);
  CROPS.forEach((crop, i) => {
    const cx = 120 + (i % 4) * 198;
    const cy = 136 + Math.floor(i / 4) * 118;
    const premium = crop.seed >= 9 && state.book.stars < 3;
    ctx.fillStyle = premium ? '#ddd3ba' : '#fffaf0';
    ctx.beginPath(); ctx.roundRect(cx, cy, 186, 106, 8); ctx.fill();
    ctx.strokeStyle = '#b8a678'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx + 18, cy + 20, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3c3423';
    ctx.font = 'bold 14.5px Georgia, serif';
    ctx.fillText(crop.name, cx + 32, cy + 25);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#4a4130';
    ctx.fillText(`${SEASONS[crop.home].name} crop · ${crop.days} nights to ripe`, cx + 10, cy + 47);
    ctx.fillText(`Seed ${crop.seed}c · sells ${crop.value}c · yields ${crop.yield}`, cx + 10, cy + 65);
    ctx.fillText(`Thirst ${crop.thirst} · appetite ${crop.appetite} · owned ×${state.inv.seeds[crop.id] ?? 0}`, cx + 10, cy + 83);
    if (premium) {
      ctx.fillStyle = '#a52a1a';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText('PREMIUM — needs 3 stars', cx + 10, cy + 99);
    } else {
      box(cx, cy, 186, 106, 'buy', crop.id);
    }
  });
  // supplies row
  const sy = 500;
  ctx.fillStyle = '#3c3423';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Supplies', 120, sy + 16);
  const supplies = [
    { label: `Spray charge — 4c (have ${state.belt.spray})`, action: 'buy-spray' },
    { label: state.belt.canSize > 10 ? 'Longspout Can — owned' : 'Longspout Can, 14 pours — 60c', action: 'buy-can' },
    { label: 'Compost all beds +15 richness — 12c', action: 'buy-compost' },
  ];
  supplies.forEach((s, i) => {
    const bx = 120 + i * 356;
    ctx.fillStyle = '#e4d9bd';
    ctx.beginPath(); ctx.roundRect(bx, sy + 26, 340, 34, 6); ctx.fill();
    ctx.fillStyle = '#3c3423';
    ctx.font = '12.5px Georgia, serif';
    ctx.fillText(s.label, bx + 10, sy + 48);
    box(bx, sy + 26, 340, 34, s.action, null);
  });
  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = '#4a4130';
  ctx.fillText('Quality pays: Gold fruit sells at 150%, Standard 100%, Pale 60%. A bed kept watered and pest-free, on rich soil, picks Gold.', 120, sy + 84);
  button(ctx, 520, 622, 240, 40, 'CLOSE (Esc)', 'close-book', '#cbb489');
}

export function drawSummary(ctx, state) {
  const s = state.lastSeason;
  if (!s) return;
  dim(ctx);
  sheet(ctx, 340, 130, 600, 470);
  ctx.fillStyle = '#3c3423';
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`THE ${SEASONS[s.season].name} AUDIT`, 640, 185);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#4a4130';
  ctx.fillText('The Ledger closes the season and grades the garden.', 640, 214);
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillStyle = s.grade === 'S' || s.grade === 'A' ? '#2e7d32' : s.grade === 'B' ? '#a4a52a' : '#a52a1a';
  ctx.fillText(s.grade, 640, 320);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#3c3423';
  const rows = [
    `Earned ${s.earned} of 220 target coins`,
    `Harvested ${s.harvested} fruit`,
    `Orders delivered ${s.orders}`,
    `Purse now ${state.inv.coins} coins · stars ${state.book.stars}`,
  ];
  rows.forEach((r, i) => ctx.fillText(r, 640, 362 + i * 26));
  const crops = Object.entries(s.byCrop).map(([id, n]) => `${cropById(id).name} ×${n}`).join(' · ');
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#4a4130';
  if (crops) ctx.fillText(`Picked this season: ${crops}`, 640, 478);
  ctx.textAlign = 'left';
  button(ctx, 490, 516, 300, 48, 'OPEN THE NEXT SEASON ▸', 'close-summary', '#ffd94a');
}

export function drawFestival(ctx, state) {
  const r = state.yearReport;
  if (!r) return;
  dim(ctx);
  sheet(ctx, 300, 110, 680, 510);
  ctx.fillStyle = '#3c3423';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('HARVEST FESTIVAL', 640, 168);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#7a3b14';
  ctx.fillText(`Day 28 — the Vale gathers, and the Ledger of Year ${r.year} is read aloud`, 640, 196);
  ctx.font = '16.5px Georgia, serif';
  ctx.fillStyle = '#3c3423';
  const rows = [
    `Coins earned this year: ${r.earned}`,
    `Fruit harvested: ${r.harvested}`,
    `Orders delivered: ${r.orders} · stars earned: ${r.stars}`,
    `Purse carried forward: ${state.inv.coins} coins`,
  ];
  rows.forEach((line, i) => ctx.fillText(line, 640, 250 + i * 30));
  ctx.font = '13.5px Georgia, serif';
  ctx.fillStyle = '#4a4130';
  const crops = Object.entries(r.byCrop).map(([id, n]) => `${cropById(id).name} ×${n}`).join(' · ');
  const chunks = [];
  let line = '';
  for (const word of `The year's picking: ${crops || 'nothing — the beds rested'}`.split(' ')) {
    if ((line + ' ' + word).length > 62) { chunks.push(line); line = word; } else line = line ? `${line} ${word}` : word;
  }
  if (line) chunks.push(line);
  chunks.forEach((c, i) => ctx.fillText(c, 640, 392 + i * 21));
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('The beds rest under frost. A fresh page waits.', 640, 392 + chunks.length * 21 + 18);
  ctx.textAlign = 'left';
  button(ctx, 490, 540, 300, 48, `OPEN YEAR ${r.year + 1} ▸`, 'next-year', '#ffd94a');
}
