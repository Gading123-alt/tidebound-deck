// audio.js — card snaps, bites and boss bells, synthesized live.
'use strict';
let audioCtx = null;
function tone(freq, dur, type, gain) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), amp = audioCtx.createGain();
    osc.type = type || 'triangle'; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain || 0.07, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch (e) { /* the deck bites quietly */ }
}
function soundFor(event) {
  if (event === 'play') tone(660, 0.1, 'triangle', 0.09);
  else if (event === 'burn') tone(220, 0.3, 'sawtooth', 0.05);
  else if (event === 'bite') { tone(140, 0.18, 'square', 0.09); tone(110, 0.22, 'square', 0.08); }
  else if (event === 'choose') tone(880, 0.14, 'triangle', 0.09);
  else if (event === 'deny') tone(180, 0.16, 'square', 0.06);
  else if (event === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.11), i * 130));
}
