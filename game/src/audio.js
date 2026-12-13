// Generated WebAudio cues — cards, hits, coins, victory. No audio files.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'triangle', gain = 0.07, delay = 0, slide = 0) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.05, 0, 240),
  hit: () => tone(150, 0.16, 'sawtooth', 0.08, 0, -80),
  block: () => tone(240, 0.12, 'square', 0.045),
  coin: () => { tone(988, 0.1, 'sine', 0.07); tone(1319, 0.16, 'sine', 0.07, 0.07); },
  hurt: () => tone(190, 0.25, 'sawtooth', 0.09, 0, -110),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, i * 0.12)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'sine', 0.09, i * 0.15)),
};
