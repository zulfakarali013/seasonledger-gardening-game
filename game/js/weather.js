// Weather for the Vale, drawn from the game's seeded stream a full year at a time, so the
// 3-day forecast on the calendar strip is always honest: it shows the days already drawn.
// Each kind carries the numbers the night tick applies to every bed.

import { rngPick } from './random.js';

export const WEATHERS = {
  sun:      { id: 'sun',      name: 'Sunny',    icon: 'SUN',  dry: 6,  rain: 0,  growth: 1.1,  note: 'Beds dry faster, crops drink the light.' },
  fair:     { id: 'fair',     name: 'Fair',     icon: 'FAIR', dry: 3,  rain: 0,  growth: 1,    note: 'A plain kind day.' },
  overcast: { id: 'overcast', name: 'Overcast', icon: 'OVR',  dry: 1,  rain: 0,  growth: 0.95, note: 'Grey and gentle; little dries.' },
  rain:     { id: 'rain',     name: 'Rain',     icon: 'RAIN', dry: 0,  rain: 45, growth: 1,    note: 'Every bed watered free by the sky.' },
  storm:    { id: 'storm',    name: 'Storm',    icon: 'STRM', dry: 0,  rain: 60, growth: 0.9,  note: 'Beds flood; aphids wash away.' },
  heat:     { id: 'heat',     name: 'Heatwave', icon: 'HEAT', dry: 12, rain: 0,  growth: 1.2,  note: 'Watered crops surge; dry beds scorch.' },
  frost:    { id: 'frost',    name: 'Frost',    icon: 'FRST', dry: 2,  rain: 0,  growth: 0.55, note: 'Only winter crops grow through frost.' },
};

// Seasonal weights: spring leans wet, summer leans hot, winter owns the frost.
const WEIGHTS = [
  ['fair', 'fair', 'sun', 'rain', 'rain', 'overcast'],
  ['sun', 'sun', 'heat', 'fair', 'rain', 'overcast'],
  ['fair', 'overcast', 'rain', 'sun', 'fair', 'storm'],
  ['overcast', 'frost', 'frost', 'fair', 'sun', 'rain'],
];

// A year of weather, day 1..28 plus the first days of next year for the forecast tail.
export function drawYear(rng, seasonStart) {
  const days = [];
  for (let d = 0; d < 31; d += 1) {
    const season = Math.floor(d / 7 + seasonStart) % 4;
    days.push(WEATHERS[rngPick(rng, WEIGHTS[season])]);
  }
  return days;
}

export function weatherOn(year, day) {
  return year[day - 1];
}

export function forecast(year, day, count) {
  const out = [];
  for (let i = 0; i < count; i += 1) out.push(year[day + i] ?? WEATHERS.fair);
  return out;
}
