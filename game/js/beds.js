// The 24 beds and everything that lives in one: a crop, two soils that carry between days
// (moisture and richness), a pest if one has moved in, and the bed's own memory of how it
// was kept — which is what the Ledger grades at harvest.

import { cropById, stageOf } from './crops.js';

export const BED_COLS = 6;
export const BED_ROWS = 4;
export const BED_COUNT = BED_COLS * BED_ROWS;

export function makeBed(index) {
  return {
    index,
    cropId: null,
    progress: 0,     // 0..1 from sowing to ripe
    moisture: 55,    // 0..100, falls every night, rain and the can raise it
    richness: 60,    // 0..100, crops eat it, the hoe and compost restore it
    pest: null,      // null | 'aphid' | 'caterpillar'
    dryDays: 0,      // consecutive nights ended thirsty
    ageDays: 0,      // nights since sowing
    caredDays: 0,    // nights ended watered and pest-free
    pestDays: 0,     // nights a pest spent on this bed
    tilledToday: false,
    dead: false,     // withered: the hoe clears it
  };
}

export function makeBeds() {
  return Array.from({ length: BED_COUNT }, (_, i) => makeBed(i));
}

export function plant(bed, cropId) {
  bed.cropId = cropId;
  bed.progress = 0;
  bed.ageDays = 0;
  bed.caredDays = 0;
  bed.pestDays = 0;
  bed.dryDays = 0;
  bed.pest = null;
  bed.dead = false;
}

export function clearBed(bed) {
  bed.cropId = null;
  bed.progress = 0;
  bed.pest = null;
  bed.dead = false;
  bed.ageDays = 0;
  bed.caredDays = 0;
  bed.pestDays = 0;
  bed.dryDays = 0;
}

export function stageLabel(bed) {
  if (!bed.cropId) return bed.dead ? 'Withered' : 'Empty';
  if (bed.dead) return 'Withered';
  return ['Seed', 'Sprout', 'Growing', 'Ripe'][stageOf(bed.progress)];
}

// One night in one bed. `weather` is today's kind; returns what happened, for the morning report.
export function nightInBed(bed, weather, seasonIdx) {
  const events = [];
  if (!bed.cropId || bed.dead) {
    bed.moisture = clamp(bed.moisture - 2 + weather.rain, 0, 100);
    bed.dryDays = 0;
    bed.tilledToday = false;
    return events;
  }
  const crop = cropById(bed.cropId);
  bed.ageDays += 1;
  bed.moisture = clamp(bed.moisture - crop.thirst - weather.dry + weather.rain, 0, 100);
  const thirsty = bed.moisture < 20;
  bed.dryDays = thirsty ? bed.dryDays + 1 : 0;
  if (bed.pest) bed.pestDays += 1;
  if (!thirsty && !bed.pest) bed.caredDays += 1;

  if (bed.dryDays >= 3) {
    bed.dead = true;
    events.push({ bed: bed.index, kind: 'withered', crop: crop.name });
    bed.tilledToday = false;
    return events;
  }
  if (bed.pest === 'caterpillar' && bed.progress > 0.3) {
    bed.progress = Math.max(0.2, bed.progress - 0.12); // leaves eaten back
    events.push({ bed: bed.index, kind: 'eaten', crop: crop.name });
  }
  if (!thirsty && !bed.pest && bed.progress < 1) {
    let rate = (1 / crop.days) * weather.growth;
    if (crop.home === seasonIdx) rate *= 1.15;             // home season grows eager
    if (Math.abs(crop.home - seasonIdx) === 2) rate *= 0.7; // opposite season crawls
    if (weather.id === 'frost' && crop.home !== 3) rate = 0; // frost stops all but winter crops
    if (bed.richness < 35) rate *= 0.55;                    // hungry soil, slow crop
    bed.progress = Math.min(1, bed.progress + rate);
    bed.richness = clamp(bed.richness - crop.appetite * rate * 2.2, 0, 100);
    if (bed.progress >= 1) events.push({ bed: bed.index, kind: 'ripe', crop: crop.name });
  }
  bed.tilledToday = false;
  return events;
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
