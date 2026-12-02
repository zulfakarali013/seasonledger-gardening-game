// Boot: open the garden, or stage a screenshot scene when the URL asks for one
// (?shot=harvest|storm|book|festival&seed=N — the kit's sanctioned way of taking the
// maker's screenshots; the scenes are the real game, staged). In play, the day runs
// 90 seconds of sun, then the garden sleeps on its own; N sleeps at once.

import { makeState, endDay } from './state.js';
import { drawGarden } from './render.js';
import { drawTitle, drawBook, drawSummary, drawFestival } from './ui.js';
import { attachInput } from './input.js';
import { stageShot } from './demo.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 20261202) >>> 0;

const state = shotName ? stageShot(shotName) : makeState(seed);
window.__seasonledger = state;
attachInput(canvas, state);

const DAY_SECONDS = 90;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  let t = now / 1000;
  if (shotName) {
    t = 1.7; // a staged scene holds its breath: the same frame every time
  } else {
    if (state.screen === 'garden') {
      state.dayFrac += dt / DAY_SECONDS;
      if (state.dayFrac >= 1) {
        endDay(state);
        sfx.dawn();
      }
    }
    if (state.pluck) state.pluck.t += dt;
    for (const mark of state.harvestMarks) mark.t += dt * 0.55;
    state.harvestMarks = state.harvestMarks.filter((m) => m.t < 1.5);
  }
  drawGarden(ctx, state, t);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'book') drawBook(ctx, state);
  else if (state.screen === 'summary') drawSummary(ctx, state);
  else if (state.screen === 'festival') drawFestival(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
