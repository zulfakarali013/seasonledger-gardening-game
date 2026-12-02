// Sound from nothing: small WebAudio voices for the work of the garden — a soft pop for
// sowing, falling water for the can, a chime for the harvest, coins for a sale. No files,
// no network; the context wakes on the first click, as browsers require.

let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + dur);
}

function noise(dur, gain, freq) {
  const a = ac();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buffer = a.createBuffer(1, len, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.sin(i * 0.7) * 0.5 + (i % 7) / 14 - 0.5) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buffer;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start();
}

export const sfx = {
  plant() { tone(300, 0.12, 'sine', 0.16, 520); },
  water() { noise(0.35, 0.12, 1400); },
  hoe() { tone(140, 0.09, 'square', 0.07, 90); },
  spray() { noise(0.22, 0.09, 3200); },
  harvest() { tone(660, 0.14, 'triangle', 0.14); setTimeout(() => tone(880, 0.18, 'triangle', 0.12), 70); },
  coin() { tone(990, 0.09, 'square', 0.06); setTimeout(() => tone(1320, 0.14, 'square', 0.05), 60); },
  error() { tone(160, 0.16, 'sawtooth', 0.06, 120); },
  dawn() { tone(523, 0.2, 'sine', 0.08); setTimeout(() => tone(784, 0.26, 'sine', 0.08), 130); },
};
