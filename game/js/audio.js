// Synthesised sound: no audio files, everything is WebAudio oscillators and
// filtered noise, so the game stays a handful of text files with zero assets.

let ctx = null;
let muted = false;
let musicTimer = null;
let step = 0;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur = 0.18, gain = 0.2, freq = 900) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  click() { tone(660, 0.06, "triangle", 0.08); },
  draw() { noiseBurst(0.09, 0.07, 2400); },
  play() { tone(420, 0.12, "triangle", 0.14, 760); noiseBurst(0.08, 0.08, 1800); },
  hit() { noiseBurst(0.16, 0.26, 520); tone(140, 0.18, "square", 0.12, 60); },
  bigHit() { noiseBurst(0.3, 0.34, 380); tone(90, 0.34, "sawtooth", 0.16, 42); },
  block() { tone(300, 0.14, "triangle", 0.15, 210); tone(880, 0.1, "sine", 0.07); },
  burn() { noiseBurst(0.42, 0.24, 700); tone(180, 0.42, "sawtooth", 0.07, 720); },
  ember() { tone(990, 0.14, "sine", 0.12); tone(1320, 0.2, "sine", 0.1, null, 0.07); },
  coin() { tone(1245, 0.09, "square", 0.06); tone(1865, 0.16, "square", 0.06, null, 0.07); },
  heal() { tone(523, 0.22, "sine", 0.11); tone(784, 0.3, "sine", 0.11, null, 0.12); },
  hurt() { tone(220, 0.22, "sawtooth", 0.14, 110); },
  die() { tone(392, 0.3, "triangle", 0.14, 98); noiseBurst(0.35, 0.16, 300); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.26, "triangle", 0.14, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, "triangle", 0.13, null, i * 0.17)); },
  power() { tone(262, 0.4, "sine", 0.13, 523); tone(784, 0.36, "sine", 0.09, null, 0.16); },
};

// A slow minor arpeggio under everything: the vault breathing.
const SCALE = [220, 261.63, 329.63, 392, 329.63, 261.63, 196, 246.94];
export function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted || document.hidden) return;
    const f = SCALE[step % SCALE.length];
    tone(f, 1.5, "sine", 0.028);
    if (step % 4 === 0) tone(f / 2, 2.6, "triangle", 0.035);
    step++;
  }, 620);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
