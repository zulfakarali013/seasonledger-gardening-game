// The two pests of the Vale and the night's small cruelties. Aphids drink sap and stop a
// crop growing; caterpillars eat it backwards. Both are cured by one spray, and a storm
// washes aphids off for free. Ladybirds arrive on lucky nights and clear one bed.

import { rngChance, rngInt } from './random.js';

export const PESTS = {
  aphid:       { id: 'aphid',       name: 'Aphids',      cure: 'spray', note: 'Sap-drinkers: the crop stops growing.' },
  caterpillar: { id: 'caterpillar', name: 'Caterpillars', cure: 'spray', note: 'Leaf-eaters: the crop is chewed backwards.' },
};

// Roll the night's pest arrivals over the planted beds. Returns the morning-report events.
export function pestNight(beds, rng, weather) {
  const events = [];
  if (weather.id === 'storm') {
    for (const bed of beds) {
      if (bed.pest === 'aphid') {
        bed.pest = null;
        events.push({ bed: bed.index, kind: 'washed', crop: null });
      }
    }
  }
  const planted = beds.filter((b) => b.cropId && !b.dead && !b.pest);
  const pressure = weather.id === 'heat' ? 0.16 : 0.1;
  for (const bed of planted) {
    if (rngChance(rng, pressure)) {
      bed.pest = rngChance(rng, 0.55) ? 'aphid' : 'caterpillar';
      events.push({ bed: bed.index, kind: 'pest', pest: bed.pest, crop: null });
    }
  }
  const infested = beds.filter((b) => b.pest);
  if (infested.length > 0 && rngChance(rng, 0.22)) {
    const lucky = infested[rngInt(rng, 0, infested.length - 1)];
    lucky.pest = null;
    events.push({ bed: lucky.index, kind: 'ladybird', crop: null });
  }
  return events;
}
