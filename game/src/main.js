// main.js — buttons, autopilot and staged screenshot scenes.
'use strict';
let seed = 20261213;
let state = newRun(seed);
let auto = false;
$('btn-end').addEventListener('click', () => {
  const before = state.bitesTaken;
  endTurn(state);
  soundFor(state.bitesTaken > before ? 'bite' : 'play');
  if (state.over && state.won) soundFor('win');
  render(state);
});
$('btn-auto').addEventListener('click', () => {
  auto = !auto;
  $('btn-auto').textContent = auto ? '⏸ Stop the climb' : '▶ Autopilot the climb';
});
$('btn-new').addEventListener('click', () => {
  seed++; state = newRun(seed); auto = false;
  $('btn-auto').textContent = '▶ Autopilot the climb';
  render(state);
});
window.addEventListener('keydown', e => {
  if (e.key === ' ') { e.preventDefault(); $('btn-end').click(); }
  const n = Number(e.key);
  if (n >= 1 && n <= state.hand.length) { playCard(state, n - 1); soundFor('play'); render(state); }
});
setInterval(() => {
  if (!auto || state.over) return;
  autopilotStep(state);
  render(state);
}, 420);
// Staged scenes: #shot1 early combat, #shot2 reward/map, #shot3 deep
// elite fight, #shot4 the end of the climb, however it ends.
const shot = location.hash.match(/shot(\d)/);
if (shot) {
  const stage = Number(shot[1]);
  let guard = 0;
  if (stage === 1) {
    autopilotStep(state); autopilotStep(state);
  } else if (stage === 2) {
    while (state.screen === 'combat' && guard++ < 60) autopilotStep(state);
  } else if (stage === 3) {
    while (!state.over && state.floor < 8 && guard++ < 600) autopilotStep(state);
    if (state.screen !== 'combat') { guard = 0; while (!state.over && state.screen !== 'combat' && guard++ < 20) autopilotStep(state); }
    autopilotStep(state); autopilotStep(state);
  } else {
    while (!state.over && guard++ < 1500) autopilotStep(state);
  }
}
render(state);
