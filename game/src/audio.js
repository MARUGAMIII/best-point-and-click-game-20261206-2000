// audio.js — every sound is synthesised with WebAudio: harbour waves, a plucked harbour
// motif, the tide bell, clicks, pickups and the lamp catching light. No audio files.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

// A slow harbour waltz in D: plucked notes over a soft wave wash.
const MOTIF = [
  [293.66, 0], [440.0, 2], [587.33, 4], [523.25, 6],
  [493.88, 8], [440.0, 10], [369.99, 12], [293.66, 14],
  [246.94, 16], [369.99, 18], [440.0, 20], [587.33, 22],
  [659.25, 24], [587.33, 26], [523.25, 28], [440.0, 30],
];
const BASS = [[146.83, 0], [196.0, 8], [220.0, 16], [196.0, 24]];

function ensureAudio() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startWaves();
  startMusic();
  return true;
}

function startWaves() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04; // brown-ish wash
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;
  const gain = ctx.createGain();
  gain.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
}

function pluck(freq, when, dur, gainPeak, type = "triangle") {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(gainPeak, when + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

function startMusic() {
  const beat = 0.42;
  musicTimer = setInterval(() => {
    if (!ctx || muted) return;
    const now = ctx.currentTime + 0.06;
    for (const [freq, at] of MOTIF) if (at === step) pluck(freq, now, 1.5, 0.075);
    for (const [freq, at] of BASS) if (at === step) pluck(freq, now, 2.6, 0.11, "sine");
    if (step % 8 === 4) pluck(880, now, 0.7, 0.018, "sine"); // a distant harbour chime
    step = (step + 1) % 32;
  }, beat * 1000);
}

export function unlockAudio() {
  if (ensureAudio() && ctx.state === "suspended") ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}
export function isMuted() { return muted; }

export function sfx(name) {
  if (!ensureAudio() || muted) return;
  const now = ctx.currentTime;
  if (name === "click") pluck(660, now, 0.12, 0.05, "sine");
  else if (name === "step") pluck(140 + Math.random() * 40, now, 0.09, 0.028, "sine");
  else if (name === "pickup") { pluck(587.33, now, 0.5, 0.09); pluck(880, now + 0.09, 0.7, 0.09); }
  else if (name === "unlock") { pluck(392, now, 0.3, 0.09, "square"); pluck(587.33, now + 0.13, 0.6, 0.09); }
  else if (name === "bell") {
    for (const [f, g] of [[523.25, 0.16], [784.0, 0.09], [1046.5, 0.05], [1568, 0.025]]) {
      pluck(f, now, 2.8, g, "sine");
    }
  } else if (name === "splash") {
    const len = ctx.sampleRate * 0.5;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.45);
    const gain = ctx.createGain();
    gain.gain.value = 0.22;
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start();
  } else if (name === "match") {
    pluck(1200, now, 0.08, 0.05, "sawtooth");
    pluck(220, now + 0.1, 1.2, 0.05, "sine");
  } else if (name === "lamp") {
    for (const [f, d] of [[293.66, 0], [440, 0.16], [587.33, 0.32], [880, 0.5], [1174.66, 0.72]]) {
      pluck(f, now + d, 2.2, 0.1);
    }
  } else if (name === "meow") {
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(880, now + 0.16);
    osc.frequency.linearRampToValueAtTime(540, now + 0.38);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.06);
    gain.gain.linearRampToValueAtTime(0, now + 0.42);
    osc.connect(filter); filter.connect(gain); gain.connect(master);
    osc.start(now); osc.stop(now + 0.45);
  } else if (name === "denied") { pluck(196, now, 0.35, 0.07, "sine"); pluck(185, now + 0.14, 0.45, 0.07, "sine"); }
  else if (name === "door") { pluck(98, now, 0.8, 0.12, "sine"); pluck(147, now + 0.08, 0.7, 0.07, "sine"); }
}
