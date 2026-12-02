// The calendar strip across the top of the screen: the year's progress as four season
// blocks with the day marked, today's weather, the honest 3-day forecast, the purse, and
// a sun arc for the waking day. It never leaves the screen, in any season.

import { SEASONS, seasonIndex, dayInSeason } from './seasons.js';
import { forecast, weatherOn } from './weather.js';

export const STRIP_H = 58;

function weatherGlyph(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'sun' || kind === 'heat') {
    ctx.fillStyle = kind === 'heat' ? '#e86a2c' : '#f2b234';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.stroke();
    }
  } else if (kind === 'rain' || kind === 'storm') {
    ctx.fillStyle = '#8fa8bd';
    ctx.beginPath(); ctx.ellipse(0, -2, 9, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a7fb5'; ctx.lineWidth = 1.8;
    for (const dx of [-5, 0, 5]) {
      ctx.beginPath(); ctx.moveTo(dx, 4); ctx.lineTo(dx - 2, 10); ctx.stroke();
    }
    if (kind === 'storm') {
      ctx.fillStyle = '#f2d234';
      ctx.beginPath();
      ctx.moveTo(2, 3); ctx.lineTo(-2, 10); ctx.lineTo(1, 10); ctx.lineTo(-1, 15); ctx.lineTo(4, 8); ctx.lineTo(1, 8);
      ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'frost') {
    ctx.strokeStyle = '#7fb2d9'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -8, Math.sin(a) * -8 + 0);
      ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = kind === 'overcast' ? '#9aa5ad' : '#c8cfd4';
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 5.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-5, -3, 6, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawCalendarStrip(ctx, state, width) {
  const seasonIdx = seasonIndex(state.day);
  ctx.fillStyle = '#2e3a26';
  ctx.fillRect(0, 0, width, STRIP_H);
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEASONLEDGER', 12, 24);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#c9d4ae';
  ctx.fillText(`Year ${state.year} · The Ledger Gardens of Tumbuh Vale`, 12, 42);

  // Season blocks: four blocks of seven day-cells, today ringed.
  const blockW = 118;
  const startX = 218;
  SEASONS.forEach((season, si) => {
    const bx = startX + si * (blockW + 8);
    ctx.fillStyle = si === seasonIdx ? season.accent : 'rgba(255,255,255,0.13)';
    ctx.fillRect(bx, 8, blockW, 20);
    ctx.fillStyle = si === seasonIdx ? '#1d2416' : '#dfe6cc';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(season.name, bx + blockW / 2, 22);
    for (let d = 0; d < 7; d += 1) {
      const dayNum = si * 7 + d + 1;
      const cx = bx + 9 + d * 15.5;
      ctx.fillStyle = dayNum < state.day ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.14)';
      ctx.beginPath(); ctx.arc(cx, 40, 5.4, 0, Math.PI * 2); ctx.fill();
      if (dayNum === state.day) {
        ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, 40, 7.6, 0, Math.PI * 2); ctx.stroke();
      }
      if (dayNum === 28) {
        ctx.fillStyle = '#ffd94a';
        ctx.font = '8px Georgia, serif';
        ctx.fillText('F', cx, 43);
      }
    }
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`SEASON ${seasonIdx + 1}/4 · DAY ${state.day}/28`, startX + 4 * (blockW + 8) + 8, 24);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#c9d4ae';
  ctx.fillText(`${SEASONS[seasonIdx].name} day ${dayInSeason(state.day)}/7`, startX + 4 * (blockW + 8) + 8, 42);

  // Weather today + forecast, at the right edge.
  const today = weatherOn(state.weatherYear, state.day);
  const wx = width - 268;
  weatherGlyph(ctx, today.id, wx + 12, 20);
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(today.name.toUpperCase(), wx + 28, 24);
  ctx.font = '10px Georgia, serif';
  ctx.fillStyle = '#c9d4ae';
  ctx.fillText('today', wx + 28, 38);
  const fc = forecast(state.weatherYear, state.day, 3);
  fc.forEach((w, i) => {
    const fx = wx + 108 + i * 44;
    weatherGlyph(ctx, w.id, fx + 8, 18);
    ctx.fillStyle = '#c9d4ae';
    ctx.font = '9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${i + 1}d`, fx + 8, 40);
    ctx.textAlign = 'left';
  });

  // Purse and sun arc.
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${state.inv.coins} coins`, width - 268, 53);
  const arcX = width - 130;
  ctx.strokeStyle = 'rgba(255,217,74,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(arcX, 52, 15, Math.PI, 0); ctx.stroke();
  const ang = Math.PI - state.dayFrac * Math.PI;
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.arc(arcX + Math.cos(ang) * 15, 52 - Math.sin(ang) * 15, 3.6, 0, Math.PI * 2);
  ctx.fill();
}
