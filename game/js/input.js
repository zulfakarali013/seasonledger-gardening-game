// Mouse and keyboard: clicks land on the hitboxes the renderers registered last frame;
// keys switch tools, cycle the seed pouch, open the book and end the day. Every action
// answers at once — a sound, a ticker line, and the Keeper's swing.

import { hitboxes } from './render.js';
import { CROPS, cropById } from './crops.js';
import { actOnBed, deliverOrder, endDay, nextYear, sellBasket } from './state.js';
import { sfx } from './audio.js';
import { clamp } from './beds.js';

export function handleAction(state, action, data) {
  if (action === 'start') { state.screen = 'garden'; sfx.dawn(); return; }
  if (action === 'close-summary') { state.screen = 'garden'; return; }
  if (action === 'next-year') { nextYear(state); sfx.dawn(); return; }
  if (action === 'book') { state.screen = 'book'; return; }
  if (action === 'close-book') { state.screen = 'garden'; return; }
  if (state.screen !== 'garden') return;

  if (action === 'bed') {
    const before = state.belt.canWater + state.belt.spray;
    actOnBed(state, data);
    const t = state.ticker;
    if (t.startsWith('Watered')) sfx.water();
    else if (t.startsWith('Sowed')) sfx.plant();
    else if (t.startsWith('Picked')) sfx.harvest();
    else if (t.includes('cleared from')) sfx.spray();
    else if (t.startsWith('Tilled') || t.startsWith('Cleared')) sfx.hoe();
    else if (before === state.belt.canWater + state.belt.spray && (t.includes('empty') || t.includes('No ') || t.includes('Not ripe'))) sfx.error();
    return;
  }
  if (action === 'tool') { state.belt.hand = data; return; }
  if (action === 'seed') { state.belt.hand = 'seed'; state.belt.seedInHand = data; sfx.plant(); return; }
  if (action === 'well') {
    state.belt.canWater = state.belt.canSize;
    state.ticker = `The can is full again (${state.belt.canSize} pours).`;
    sfx.water();
    return;
  }
  if (action === 'sell') {
    const gained = sellBasket(state.inv, state.day, Math.floor((state.day - 1) / 7) % 4);
    state.ticker = gained > 0 ? `Sold the basket at the stall for ${gained} coins.` : 'The basket is empty — nothing to sell.';
    if (gained > 0) sfx.coin();
    return;
  }
  if (action === 'deliver') {
    state.ticker = deliverOrder(state, data);
    sfx.coin();
    return;
  }
  if (action === 'sleep') { endDay(state); sfx.dawn(); return; }
  if (action === 'buy') {
    const crop = cropById(data);
    if (crop.seed >= 9 && state.book.stars < 3) { state.ticker = `${crop.name} is premium — earn 3 stars first.`; sfx.error(); return; }
    if (state.inv.coins < crop.seed) { state.ticker = `Not enough coins for ${crop.name} seed (${crop.seed}c).`; sfx.error(); return; }
    state.inv.coins -= crop.seed;
    state.inv.seeds[crop.id] = (state.inv.seeds[crop.id] ?? 0) + 1;
    state.ticker = `Bought 1 ${crop.name} seed for ${crop.seed}c.`;
    sfx.coin();
    return;
  }
  if (action === 'buy-spray') {
    if (state.inv.coins < 4) { state.ticker = 'A spray charge costs 4c.'; sfx.error(); return; }
    state.inv.coins -= 4; state.belt.spray += 1; state.ticker = `Spray charge bought (${state.belt.spray} held).`; sfx.coin();
    return;
  }
  if (action === 'buy-can') {
    if (state.belt.canSize > 10) { state.ticker = 'The Longspout Can is already yours.'; return; }
    if (state.inv.coins < 60) { state.ticker = 'The Longspout Can costs 60c.'; sfx.error(); return; }
    state.inv.coins -= 60; state.belt.canSize = 14; state.belt.canWater = 14;
    state.ticker = 'The Longspout Can is yours: 14 pours between wells.';
    sfx.coin();
    return;
  }
  if (action === 'buy-compost') {
    if (state.inv.coins < 12) { state.ticker = 'Compost for all beds costs 12c.'; sfx.error(); return; }
    state.inv.coins -= 12;
    for (const bed of state.beds) bed.richness = clamp(bed.richness + 15, 0, 100);
    state.ticker = 'Compost worked into every bed: richness +15.';
    sfx.hoe();
  }
}

export function attachInput(canvas, state) {
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    for (let i = hitboxes.length - 1; i >= 0; i -= 1) {
      const b = hitboxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        handleAction(state, b.action, b.data);
        return;
      }
    }
  });
  window.addEventListener('keydown', (ev) => {
    if (state.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { handleAction(state, 'start'); return; }
    if (ev.key === 'Escape' && state.screen === 'book') { handleAction(state, 'close-book'); return; }
    if (state.screen !== 'garden') return;
    const toolKeys = { 1: 'can', 2: 'hoe', 3: 'spray', 4: 'basket' };
    if (toolKeys[ev.key]) { state.belt.hand = toolKeys[ev.key]; return; }
    if (ev.key === 'q' || ev.key === 'Q' || ev.key === 'e' || ev.key === 'E') {
      const idx = CROPS.findIndex((c) => c.id === state.belt.seedInHand);
      const step = ev.key.toLowerCase() === 'e' ? 1 : -1;
      const next = CROPS[(idx + step + CROPS.length) % CROPS.length];
      state.belt.hand = 'seed';
      state.belt.seedInHand = next.id;
      state.ticker = `In hand: ${next.name} seed ×${state.inv.seeds[next.id] ?? 0}. Click an empty bed to sow.`;
      return;
    }
    if (ev.key === 'b' || ev.key === 'B') { handleAction(state, 'book'); return; }
    if (ev.key === 'n' || ev.key === 'N') { handleAction(state, 'sleep'); }
  });
}
