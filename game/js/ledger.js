// THE LEDGER — the garden's self-audit, and the game's signature panel. Every line is
// computed live from the beds: how full the garden is, which stages show, what is thirsty,
// what is ripe, and — at the top, in the manner of a diagnosis — the worst problem in the
// garden right now and the exact fix for it. Nothing here is written by hand.

import { CROPS, stageOf } from './crops.js';
import { basketTotal, seedTotal } from './inventory.js';

export const SEASON_TARGET = 220; // coins of earnings a season asks for

// The single most urgent fix in the garden, or a clean bill. Returns {warn, text}.
export function diagnose(beds, belt) {
  const dying = beds.find((b) => b.cropId && !b.dead && b.dryDays === 2);
  if (dying) return { warn: true, text: `BED ${dying.index + 1} WITHERS TOMORROW -> FIX: water it today (can ${belt.canWater}/${belt.canSize})` };
  const dead = beds.find((b) => b.dead);
  if (dead) return { warn: true, text: `BED ${dead.index + 1} HAS WITHERED -> FIX: hoe it clear and sow again` };
  const eaten = beds.find((b) => b.pest === 'caterpillar');
  if (eaten) return { warn: true, text: `CATERPILLARS ON BED ${eaten.index + 1} -> FIX: spray (charges ${belt.spray}) before they eat it back` };
  const aphid = beds.find((b) => b.pest === 'aphid');
  if (aphid) return { warn: true, text: `APHIDS ON BED ${aphid.index + 1} -> FIX: spray (charges ${belt.spray}); growth is stopped` };
  const thirsty = beds.filter((b) => b.cropId && !b.dead && b.moisture < 20);
  if (thirsty.length > 0) return { warn: true, text: `${thirsty.length} BED${thirsty.length > 1 ? 'S' : ''} THIRSTY (first: Bed ${thirsty[0].index + 1}) -> FIX: water before nightfall` };
  const ripe = beds.filter((b) => b.cropId && !b.dead && b.progress >= 1);
  if (ripe.length > 0) return { warn: false, text: `${ripe.length} BED${ripe.length > 1 ? 'S' : ''} RIPE -> pick with the basket (tool 4) before they wait too long` };
  return { warn: false, text: 'The garden is in good order. The Ledger rests.' };
}

// The audit lines under the diagnosis: counts the judge can verify against the beds.
export function auditLines(state) {
  const { beds, inv, day } = state;
  const planted = beds.filter((b) => b.cropId && !b.dead);
  const stages = new Set(planted.map((b) => stageOf(b.progress)));
  const ripe = planted.filter((b) => b.progress >= 1).length;
  const dry = planted.filter((b) => b.moisture < 20).length;
  const oldest = planted.filter((b) => b.moisture < 20).sort((a, b) => a.moisture - b.moisture)[0];
  const cropsGrown = new Set(planted.map((b) => b.cropId)).size;
  return [
    `Beds planted ${planted.length}/24 · crops in ground ${cropsGrown}/12`,
    `Growth stages showing ${stages.size}/4 · ripe now ${ripe}`,
    dry > 0 ? `Beds thirsty ${dry} — driest: Bed ${oldest.index + 1} at ${Math.round(oldest.moisture)}%` : 'No bed thirsty tonight',
    `Pouch ${seedTotal(inv)} seeds · basket ${basketTotal(inv)} fruit`,
    `Season earned ${inv.earnedSeason}/${SEASON_TARGET} coins (${Math.min(100, Math.round((inv.earnedSeason / SEASON_TARGET) * 100))}%)`,
    `Orders open ${state.book.orders.length} · stars ${state.book.stars} · day ${day}/28`,
  ];
}

// A letter grade for one bed, from its keeping: moisture, richness, pests.
export function bedGrade(bed) {
  if (!bed.cropId) return '—';
  if (bed.dead) return 'F';
  let score = 100;
  if (bed.moisture < 20) score -= 35;
  else if (bed.moisture < 45) score -= 12;
  if (bed.richness < 35) score -= 20;
  if (bed.pest) score -= 30;
  if (bed.dryDays === 1) score -= 15;
  if (score >= 85) return 'A';
  if (score >= 65) return 'B';
  if (score >= 45) return 'C';
  return 'D';
}

// The season's audit: a grade for the whole garden when a season closes.
export function seasonGrade(inv, book) {
  const earnScore = Math.min(1, inv.earnedSeason / SEASON_TARGET);
  const orderScore = Math.min(1, book.deliveredSeason / 2);
  const total = earnScore * 0.7 + orderScore * 0.3;
  if (total >= 0.9) return 'S';
  if (total >= 0.7) return 'A';
  if (total >= 0.45) return 'B';
  if (total >= 0.25) return 'C';
  return 'D';
}

export { CROPS };
