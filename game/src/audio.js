// audio.js — every sound is synthesized: clicks with weight, a bell under water.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted || !ensureContext()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain, filterFreq) {
  if (muted || !ensureContext()) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFreq;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(1400, 0.05, "square", 0.04, 900); },
  dialTurn() { noiseBurst(0.07, 0.10, 2400); tone(320, 0.06, "triangle", 0.05); },
  keyBeep() { tone(880, 0.09, "sine", 0.07); },
  pickup() { tone(620, 0.10, "sine", 0.08, 990); },
  denied() { tone(160, 0.22, "sawtooth", 0.06, 110); },
  clunk() { noiseBurst(0.16, 0.22, 500); tone(90, 0.22, "sine", 0.16, 55); },
  creak() { tone(140, 0.5, "sawtooth", 0.03, 210); noiseBurst(0.4, 0.04, 700); },
  splash() { noiseBurst(0.35, 0.10, 900); },
  lampHum() { tone(120, 0.6, "sine", 0.05); tone(240, 0.6, "sine", 0.025); },
  bell() {
    tone(523, 1.6, "sine", 0.10);
    tone(784, 1.2, "sine", 0.05);
    tone(261, 2.0, "sine", 0.07);
  },
  escape() {
    tone(392, 0.5, "sine", 0.09);
    setTimeout(() => tone(523, 0.5, "sine", 0.09), 160);
    setTimeout(() => tone(659, 0.9, "sine", 0.10), 320);
  },
};
