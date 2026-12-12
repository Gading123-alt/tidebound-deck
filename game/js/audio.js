// Tiny WebAudio synth: splashes, bell tolls and card snaps with no
// audio files. Starts on first user gesture, as browsers require.
let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!enabled) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.12, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noise(dur, gain, freq) {
  if (!enabled) return;
  const ac = ensure();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq || 900;
  const amp = ac.createGain();
  amp.gain.value = gain || 0.16;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  play() { noise(0.14, 0.10, 1600); tone(520, 0.12, 'triangle', 0.07, 760); },
  hit() { noise(0.20, 0.20, 700); tone(150, 0.18, 'square', 0.06, 70); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.08, 110); },
  block() { tone(340, 0.14, 'triangle', 0.10, 300); },
  crash() { noise(0.85, 0.30, 480); tone(98, 0.8, 'sine', 0.20, 49); },
  bell() { tone(659, 0.9, 'sine', 0.14); tone(988, 0.7, 'sine', 0.07); },
  coin() { tone(1180, 0.10, 'square', 0.05); setTimeout(() => tone(1560, 0.16, 'square', 0.05), 70); },
  heal() { tone(440, 0.35, 'sine', 0.09, 660); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.12), i * 160)); },
};
