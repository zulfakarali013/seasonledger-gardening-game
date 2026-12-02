// The garden screen: beds as the hero in the middle, the Ledger audit on the left, the
// hand and the order book on the right, the seed pouch and the basket along the bottom.
// Every number on screen is read from the live state in the same frame it is drawn.

import { BED_COLS, BED_ROWS } from './beds.js';
import { CROPS, cropById, stageOf } from './crops.js';
import { seasonOf, seasonIndex } from './seasons.js';
import { auditLines, diagnose, bedGrade } from './ledger.js';
import { TOOLS } from './tools.js';
import { basketCount, basketTotal, seedTotal } from './inventory.js';
import { FOLK } from './orders.js';
import { drawCrop, drawWithered, drawPest } from './plantart.js';
import { drawKeeper } from './keeper.js';
import { drawCalendarStrip } from './calendar-hud.js';
import { drawRain, drawHarvestMarks, makeParticles } from './particles.js';

export const GARDEN = { x: 292, y: 128, bedW: 102, bedH: 94, gapX: 13, gapY: 16 };
export const hitboxes = [];

export function bedRect(i) {
  const col = i % BED_COLS;
  const row = Math.floor(i / BED_COLS);
  return {
    x: GARDEN.x + col * (GARDEN.bedW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.bedH + GARDEN.gapY),
    w: GARDEN.bedW,
    h: GARDEN.bedH,
  };
}

function box(x, y, w, h, action, data) {
  hitboxes.push({ x, y, w, h, action, data });
}

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH);
      lines += 1;
      line = word;
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (lines < maxLines) ctx.fillText(line, x, y + lines * lineH);
}

function drawBed(ctx, state, bed, t) {
  const r = bedRect(bed.index);
  const season = seasonOf(state.day);
  box(r.x, r.y, r.w, r.h, 'bed', bed.index);
  const dry = bed.moisture < 35;
  ctx.fillStyle = dry ? season.soilDry : season.soil;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 2;
  for (let f = 1; f <= 3; f += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 7, r.y + (r.h / 4) * f);
    ctx.lineTo(r.x + r.w - 7, r.y + (r.h / 4) * f);
    ctx.stroke();
  }
  // moisture bar
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 5, r.y + r.h - 10, r.w - 10, 4.6);
  ctx.fillStyle = bed.moisture < 20 ? '#e05252' : '#4a9fd8';
  ctx.fillRect(r.x + 5, r.y + r.h - 10, (r.w - 10) * (bed.moisture / 100), 4.6);
  // richness ticks
  ctx.fillStyle = '#c9a86a';
  const ticks = Math.round(bed.richness / 25);
  for (let i = 0; i < ticks; i += 1) ctx.fillRect(r.x + r.w - 10 - i * 6, r.y + 5, 4, 4);

  if (bed.dead) drawWithered(ctx, r.x, r.y, r.w, r.h - 12);
  else if (bed.cropId) {
    const crop = cropById(bed.cropId);
    drawCrop(ctx, crop, bed.progress, r.x, r.y, r.w, r.h - 12, t * 1.4 + bed.index);
    if (bed.pest) drawPest(ctx, bed.pest, r.x, r.y, r.w, r.h - 12, t * 2);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty', r.x + r.w / 2, r.y + r.h / 2 + 3);
    ctx.textAlign = 'left';
  }
  // bed number + stage label + grade
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(r.x + 4, r.y + 4, 17, 13);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 9.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(bed.index + 1), r.x + 12.5, r.y + 14);
  ctx.textAlign = 'left';
  if (bed.cropId) {
    const crop = cropById(bed.cropId);
    const label = bed.dead ? 'Withered' : ['Seed', 'Sprout', 'Growing', 'RIPE'][stageOf(bed.progress)];
    ctx.font = 'bold 9.5px Georgia, serif';
    const tw = ctx.measureText(`${crop.name} · ${label}`).width;
    ctx.fillStyle = bed.progress >= 1 && !bed.dead ? '#ffd94a' : 'rgba(0,0,0,0.5)';
    ctx.fillRect(r.x + r.w - tw - 10, r.y + r.h - 24, tw + 6, 12.5);
    ctx.fillStyle = bed.progress >= 1 && !bed.dead ? '#231a08' : '#f4ecd8';
    ctx.fillText(`${crop.name} · ${label}`, r.x + r.w - tw - 7, r.y + r.h - 14.5);
    const grade = bedGrade(bed);
    ctx.fillStyle = grade === 'A' ? '#58b368' : grade === 'B' ? '#a4c65a' : grade === 'F' ? '#e05252' : '#f2b234';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(grade, r.x + r.w - 13, r.y + 15);
  }
  if (state.pickedBed === bed.index) {
    ctx.strokeStyle = '#ffd94a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 8);
    ctx.stroke();
  }
}

function drawLedgerPanel(ctx, state) {
  const x = 8; const y = 66; const w = 272; const h = 424;
  panel(ctx, x, y, w, h, 'rgba(244, 236, 216, 0.96)');
  ctx.fillStyle = '#3c3423';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('THE LEDGER — garden audit', x + 12, y + 24);
  ctx.strokeStyle = '#b8a678';
  ctx.beginPath(); ctx.moveTo(x + 10, y + 32); ctx.lineTo(x + w - 10, y + 32); ctx.stroke();
  const diag = diagnose(state.beds, state.belt);
  ctx.fillStyle = diag.warn ? '#a52a1a' : '#2e5c1e';
  ctx.font = 'bold 11.5px Georgia, serif';
  wrapText(ctx, diag.text, x + 12, y + 52, w - 24, 15, 3);
  ctx.fillStyle = '#4a4130';
  ctx.font = '12px Georgia, serif';
  auditLines(state).forEach((line, i) => ctx.fillText(line, x + 12, y + 108 + i * 19));
  // per-bed grade grid, mirroring the garden
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillStyle = '#3c3423';
  ctx.fillText('Every bed, graded:', x + 12, y + 240);
  state.beds.forEach((bed, i) => {
    const gx = x + 12 + (i % 6) * 41;
    const gy = y + 252 + Math.floor(i / 6) * 30;
    const grade = bedGrade(bed);
    ctx.fillStyle = !bed.cropId ? '#ddd3ba' : grade === 'A' ? '#bfe3c0' : grade === 'B' ? '#dcebb0' : grade === 'F' ? '#f0b9ae' : '#f7e3a1';
    ctx.fillRect(gx, gy, 35, 25);
    ctx.fillStyle = '#3c3423';
    ctx.textAlign = 'center';
    ctx.fillText(grade, gx + 17.5, gy + 17);
    ctx.textAlign = 'left';
  });
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#4a4130';
  const goals = [
    `Season goal: earn 220 coins — ${Math.min(100, Math.round((state.inv.earnedSeason / 220) * 100))}%`,
    `Orders this season: ${state.book.deliveredSeason} · stars ${state.book.stars}/3`,
    state.book.stars >= 3 ? 'Premium shelf unlocked at the shop.' : 'Three stars unlock the premium shelf.',
  ];
  goals.forEach((g, i) => ctx.fillText(g, x + 12, y + 392 + i * 15));
}

function drawHandPanel(ctx, state) {
  const x = 1012; const y = 66; const w = 260; const h = 200;
  panel(ctx, x, y, w, h, 'rgba(244, 236, 216, 0.96)');
  ctx.fillStyle = '#3c3423';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('IN HAND', x + 12, y + 22);
  const belt = state.belt;
  let handName = '';
  let detail = '';
  if (belt.hand === 'seed') {
    const crop = cropById(belt.seedInHand);
    handName = `Seed Pouch — ${crop.name}`;
    detail = `${state.inv.seeds[crop.id] ?? 0} seeds in the pouch · click an empty bed to sow · Q/E changes seed`;
  } else {
    const tool = TOOLS.find((t) => t.id === belt.hand);
    handName = tool.name;
    if (belt.hand === 'can') detail = `Water ${belt.canWater}/${belt.canSize} pours — the well refills free`;
    if (belt.hand === 'hoe') detail = 'Tills empty beds richer; clears the withered';
    if (belt.hand === 'spray') detail = `${belt.spray} charges left — one cures one bed`;
    if (belt.hand === 'basket') detail = `${basketTotal(state.inv)} fruit carried · click a RIPE bed to pick`;
  }
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillStyle = '#7a3b14';
  wrapText(ctx, handName, x + 12, y + 46, w - 24, 17, 2);
  ctx.font = '11.5px Georgia, serif';
  ctx.fillStyle = '#4a4130';
  wrapText(ctx, detail, x + 12, y + 84, w - 24, 14.5, 3);
  // tool buttons
  TOOLS.forEach((tool, i) => {
    const bx = x + 12 + i * 59;
    const by = y + 138;
    ctx.fillStyle = belt.hand === tool.id ? '#ffd94a' : '#e4d9bd';
    ctx.beginPath(); ctx.roundRect(bx, by, 53, 46, 6); ctx.fill();
    ctx.fillStyle = '#3c3423';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.key, bx + 26.5, by + 15);
    ctx.font = '9px Georgia, serif';
    wrapText(ctx, tool.name.replace('Watering ', '').replace('Harvest ', ''), bx + 4, by + 29, 45, 10, 2);
    ctx.textAlign = 'left';
    box(bx, by, 53, 46, 'tool', tool.id);
  });
}

function drawOrders(ctx, state) {
  const x = 1012; const y = 274; const w = 260;
  ctx.fillStyle = '#3c3423';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('ORDERS IN THE LEDGER', x + 2, y + 4);
  state.book.orders.forEach((order, i) => {
    const oy = y + 14 + i * 104;
    panel(ctx, x, oy, w, 96, 'rgba(244, 236, 216, 0.96)');
    const folk = FOLK.find((f) => f.id === order.folkId);
    const crop = cropById(order.cropId);
    const have = basketCount(state.inv, order.cropId);
    ctx.fillStyle = '#3c3423';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.fillText(`${folk.name} — ${folk.role}`, x + 10, oy + 19);
    ctx.font = '11.5px Georgia, serif';
    ctx.fillStyle = '#4a4130';
    ctx.fillText(`Wants ${order.count} ${crop.name} ${folk.want}.`, x + 10, oy + 37);
    ctx.fillText(`Due day ${order.dueDay} · pays +${Math.round(order.bonus * 100)}% · basket has ${have}/${order.count}`, x + 10, oy + 54);
    const ready = have >= order.count;
    ctx.fillStyle = ready ? '#58b368' : '#cbb489';
    ctx.beginPath(); ctx.roundRect(x + 10, oy + 64, 96, 24, 5); ctx.fill();
    ctx.fillStyle = ready ? '#10240c' : '#6b5f45';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DELIVER', x + 58, oy + 80);
    ctx.textAlign = 'left';
    if (ready) box(x + 10, oy + 64, 96, 24, 'deliver', order.id);
  });
  if (state.book.orders.length === 0) {
    ctx.font = '11.5px Georgia, serif';
    ctx.fillStyle = '#e8e2cc';
    ctx.fillText('No open orders. The folk will write at dawn.', x + 2, y + 30);
  }
}

function drawBottomStrip(ctx, state) {
  const y = 600;
  ctx.fillStyle = '#2e3a26';
  ctx.fillRect(0, y - 6, 1280, 126);
  // morning report / ticker
  ctx.fillStyle = '#f4ecd8';
  ctx.font = '12.5px Georgia, serif';
  const morning = state.morning.length > 0 ? `Night: ${state.morning.join(' ')}` : state.ticker;
  ctx.fillText(morning.slice(0, 118), 12, y + 12);
  // seed pouch: 12 chips in two rows of six
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillStyle = '#c9d4ae';
  ctx.fillText('SEED POUCH — click a seed, then a bed', 12, y + 34);
  CROPS.forEach((crop, i) => {
    const cx = 12 + (i % 6) * 118;
    const cy = y + 42 + Math.floor(i / 6) * 32;
    const selected = state.belt.hand === 'seed' && state.belt.seedInHand === crop.id;
    ctx.fillStyle = selected ? '#ffd94a' : 'rgba(244,236,216,0.92)';
    ctx.beginPath(); ctx.roundRect(cx, cy, 110, 27, 5); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx + 11, cy + 13.5, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3c3423';
    ctx.font = '10.5px Georgia, serif';
    ctx.fillText(`${crop.name} ×${state.inv.seeds[crop.id] ?? 0}`, cx + 21, cy + 17);
    box(cx, cy, 110, 27, 'seed', crop.id);
  });
  // basket summary
  const bx = 736;
  ctx.fillStyle = '#c9d4ae';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(`BASKET — ${basketTotal(state.inv)} fruit · ${seedTotal(state.inv)} seeds in pouch`, bx, y + 34);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#f4ecd8';
  const rows = CROPS.filter((c) => basketCount(state.inv, c.id) > 0).slice(0, 4);
  if (rows.length === 0) ctx.fillText('The basket is empty. Ripe beds glow gold.', bx, y + 56);
  rows.forEach((crop, i) => {
    const row = state.inv.basket[crop.id];
    ctx.fillText(`${crop.name}: ${row[0] + row[1] + row[2]} (gold ${row[2]} · plain ${row[1]} · pale ${row[0]})`, bx, y + 56 + i * 16);
  });
  // action buttons
  ctx.fillStyle = '#58b368';
  ctx.beginPath(); ctx.roundRect(1012, y + 42, 122, 30, 6); ctx.fill();
  ctx.fillStyle = '#10240c';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL BASKET', 1073, y + 61);
  box(1012, y + 42, 122, 30, 'sell', null);
  ctx.fillStyle = '#cbb489';
  ctx.beginPath(); ctx.roundRect(1146, y + 42, 122, 30, 6); ctx.fill();
  ctx.fillStyle = '#3c3423';
  ctx.fillText('BOOK & SHOP', 1207, y + 61);
  box(1146, y + 42, 122, 30, 'book', null);
  ctx.fillStyle = '#4a7fb5';
  ctx.beginPath(); ctx.roundRect(1012, y + 78, 122, 30, 6); ctx.fill();
  ctx.fillStyle = '#eaf3fb';
  ctx.fillText('WELL: REFILL', 1073, y + 97);
  box(1012, y + 78, 122, 30, 'well', null);
  ctx.fillStyle = '#7a4a9e';
  ctx.beginPath(); ctx.roundRect(1146, y + 78, 122, 30, 6); ctx.fill();
  ctx.fillStyle = '#f4ecd8';
  ctx.fillText('END DAY ▸', 1207, y + 97);
  box(1146, y + 78, 122, 30, 'sleep', null);
  ctx.textAlign = 'left';
}

export function drawGarden(ctx, state, t) {
  hitboxes.length = 0;
  const season = seasonOf(state.day);
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.24, season.skyLow);
  grad.addColorStop(0.241, season.grass);
  grad.addColorStop(1, season.grassDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  drawCalendarStrip(ctx, state, 1280);
  // garden title line
  ctx.fillStyle = '#2e3a26';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('The Ledger Gardens — 24 beds', GARDEN.x, 84);
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = '#43512f';
  ctx.fillText(season.banner, GARDEN.x, 104);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#43512f';
  ctx.fillText(`Keeper's purse ${state.inv.coins} coins · basket ${basketTotal(state.inv)} fruit`, GARDEN.x + 470, 84);

  for (const bed of state.beds) drawBed(ctx, state, bed, t);
  drawLedgerPanel(ctx, state);
  drawHandPanel(ctx, state);
  drawOrders(ctx, state);
  drawBottomStrip(ctx, state);

  // the Keeper stands below the picked bed (or mid-garden), tool in hand
  const anchor = state.pickedBed >= 0 ? bedRect(state.pickedBed) : { x: 590, y: 470, w: 102, h: 94 };
  const kx = anchor.x + anchor.w / 2;
  const ky = Math.min(592, anchor.y + anchor.h + 26);
  const action = state.pluck && state.pluck.t < 0.6 ? state.pluck.kind : null;
  drawKeeper(ctx, kx, ky, t, state.belt.hand, action);

  const weather = state.weatherYear[state.day - 1];
  if (weather && (weather.id === 'rain' || weather.id === 'storm')) {
    drawRain(ctx, makeParticles(weather.id, 1280, 720), t);
  }
  drawHarvestMarks(ctx, state.harvestMarks, bedRect);
}
