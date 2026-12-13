// UI shell: renders the pure engine, wires clicks/keys, runs the autopilot.
import { createRun, chooseNode, playCard, endTurn, chooseReward, autoStep, intentText } from './engine.js';
import { CARDS, RELICS } from './cards.js';
import { sfx, ensureAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let S = createRun(20261213);
let autoTimer = null;
window.__deckGame = () => S;

const NODE_ICON = { battle: '⚔️', elite: '💀', rest: '🔥', shop: '🛒', boss: '🏰' };
function drawMap() {
  const c = $('map'), g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  const pos = (f, col) => [52 + col * 88, c.height - 36 - f * 62];
  g.strokeStyle = 'rgba(167,139,250,0.4)'; g.lineWidth = 3;
  for (let f = 0; f < 7; f++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    const [x1, y1] = pos(f, a), [x2, y2] = pos(f + 1, b);
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  S.floors.forEach((nodes, f) => nodes.forEach((n, col) => {
    const [x, y] = pos(f, col);
    const next = S.phase === 'map' && f === S.floor + 1;
    g.beginPath(); g.arc(x, y, next ? 25 : 20, 0, 7);
    g.fillStyle = n.done ? '#166534' : next ? '#f59e0b' : '#2e1065';
    g.fill();
    g.strokeStyle = next ? '#fff7cc' : '#7c3aed'; g.lineWidth = next ? 4 : 2; g.stroke();
    g.font = '21px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(NODE_ICON[n.type], x, y + 1);
  }));
  g.fillStyle = '#fde68a'; g.font = '900 14px sans-serif';
  g.fillText('THE HOUSE', c.width / 2, 16);
}
$('map').onclick = (e) => {
  if (S.phase !== 'map') return;
  const r = $('map').getBoundingClientRect();
  const x = (e.clientX - r.left) * 280 / r.width;
  const col = Math.max(0, Math.min(2, Math.round((x - 52) / 88)));
  ensureAudio(); chooseNode(S, col); sfx.card(); render();
};

function cardHtml(id, i) {
  const c = CARDS[id];
  const afford = S.combat && c.cost <= S.combat.energy;
  return `<div class="card ${afford ? '' : 'unaffordable'}" data-i="${i}" style="border-color:${c.color}">
    <div class="cost">${c.cost}</div><div class="icon">${c.icon}</div>
    <h4>${c.name}</h4><div class="type">${c.type}</div><p>${c.text}</p></div>`;
}
function render() {
  $('hud').innerHTML = [
    [`${S.hp}/${S.maxHp}`, '❤️ health'], [S.gold, '🪙 gold'], [S.deck.length, '🃏 deck'],
    [S.roomsBuilt, '🏠 rooms built'], [S.kills, '💀 folded'], [Math.max(0, S.floor + 1) + '/8', 'floor'],
  ].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('');
  $('relics').innerHTML = S.relics.length
    ? S.relics.map((id) => { const r = RELICS.find((x) => x.id === id); return `<span class="relic">${r.icon} ${r.name}</span>`; }).join('')
    : '<span class="relic">none yet — visit the shop</span>';
  $('log').innerHTML = S.log.map((l) => `<li>${l}</li>`).join('');
  drawMap();

  const stage = $('stage'), hand = $('hand');
  hand.innerHTML = ''; $('endBtn').disabled = S.phase !== 'combat';
  if (S.phase === 'combat') {
    const c = S.combat, e = c.enemy;
    stage.innerHTML = `<div class="enemy">
      <div class="intent">Intent: ${intentText(S)}</div>
      <div class="face">${e.icon}</div><h2>${e.name}</h2>
      <div class="hpbar"><i style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></i></div>
      <div class="status"><span>❤️ ${Math.max(0, e.hp)}/${e.maxHp}</span>
      ${e.block ? `<span>🛡️ ${e.block} block</span>` : ''}
      ${e.poison ? `<span>🧪 ${e.poison} poison</span>` : ''}
      ${e.vuln ? `<span>🎯 ${e.vuln} vulnerable</span>` : ''}
      ${e.strength ? `<span>💪 +${e.strength} strength</span>` : ''}</div>
      <div class="hero"><span class="face">🧙</span><span>You · ❤️ ${S.hp}/${S.maxHp}
      ${c.block ? `· 🛡️ ${c.block}` : ''}${c.strength ? `· 💪 +${c.strength}` : ''}</span></div></div>`;
    $('piles').textContent = `Draw ${c.draw.length} · Discard ${c.discard.length} · Exhaust ${c.exhaust.length} · Turn ${c.turn}`;
    $('energy').textContent = '⚡'.repeat(c.energy) + ` ${c.energy} energy`;
    hand.innerHTML = c.hand.map(cardHtml).join('');
    hand.querySelectorAll('.card').forEach((el) => el.onclick = () => {
      ensureAudio();
      const before = S.combat && S.combat.enemy.hp;
      playCard(S, Number(el.dataset.i));
      if (S.phase !== 'combat') sfx.coin();
      else if (S.combat.enemy.hp < before) sfx.hit(); else sfx.card();
      render();
    });
  } else if (S.phase === 'reward') {
    stage.innerHTML = `<div class="banner">VICTORY · +${S.reward.gold} 🪙<br><small style="font-size:21px">Choose a card for your deck</small></div>
      <div class="choices">${S.reward.cards.map((id, i) => cardHtml(id, i)).join('')}
      <button class="choice" data-skip="1">Skip<br><small>keep the deck lean</small></button></div>`;
    stage.querySelectorAll('.card').forEach((el) => el.onclick = () => { chooseReward(S, Number(el.dataset.i)); sfx.coin(); render(); });
    stage.querySelector('[data-skip]').onclick = () => { chooseReward(S, -1); render(); };
    $('piles').textContent = 'Reward'; $('energy').textContent = '';
  } else if (S.phase === 'rest') {
    stage.innerHTML = `<div class="banner">🔥 A QUIET ROOM</div><div class="choices">
      <button class="choice" data-i="0">😴 Rest<br><small>heal 22 HP</small></button>
      <button class="choice" data-i="1">💗 Forge<br><small>+8 max HP</small></button></div>`;
    stage.querySelectorAll('.choice').forEach((el) => el.onclick = () => { chooseReward(S, Number(el.dataset.i)); render(); });
    $('piles').textContent = 'Rest site'; $('energy').textContent = '';
  } else if (S.phase === 'shop') {
    stage.innerHTML = `<div class="banner">🛒 THE SLEEVE MERCHANT</div>
      <div class="choices">${S.reward.cards.map((id, i) => cardHtml(id, i)).join('')}</div>
      <div class="choices">
      ${S.reward.relic ? `<button class="choice" data-i="3">${S.reward.relic.icon} ${S.reward.relic.name} · 90🪙<br><small>${S.reward.relic.text}</small></button>` : ''}
      <button class="choice" data-i="-1">Leave<br><small>cards cost 45🪙 — click one</small></button></div>`;
    stage.querySelectorAll('.card').forEach((el) => el.onclick = () => { chooseReward(S, Number(el.dataset.i)); sfx.coin(); render(); });
    stage.querySelectorAll('.choice').forEach((el) => el.onclick = () => { chooseReward(S, Number(el.dataset.i)); sfx.coin(); render(); });
    $('piles').textContent = `Shop · you hold ${S.gold} gold`; $('energy').textContent = '';
  } else if (S.phase === 'won') {
    stage.innerHTML = `<div class="banner">🏆 THE HOUSE FOLDS!<br><small style="font-size:22px">
      ${S.roomsBuilt} rooms built · ${S.kills} enemies folded · ${S.hp} HP left · deck of ${S.deck.length}</small></div>
      <div class="choices"><button class="choice" id="againBtn">↻ Build another dungeon</button></div>`;
    $('againBtn').onclick = () => newRun();
    $('piles').textContent = 'Run complete'; $('energy').textContent = '';
  } else if (S.phase === 'lost') {
    stage.innerHTML = `<div class="banner">🃏 YOU ARE DISCARDED<br><small style="font-size:22px">
      Floor ${S.floor + 1} · ${S.roomsBuilt} rooms built · the dungeon keeps your deck</small></div>
      <div class="choices"><button class="choice" id="againBtn">↻ Shuffle up and retry</button></div>`;
    $('againBtn').onclick = () => newRun();
    $('piles').textContent = 'Run over'; $('energy').textContent = '';
  } else {
    stage.innerHTML = `<div class="banner">CHOOSE YOUR NEXT ROOM<br>
      <small style="font-size:21px">Click a glowing room on the map — battle, rest, shop, or the boss.</small></div>`;
    $('piles').textContent = `Deck ${S.deck.length} cards`; $('energy').textContent = '';
  }
}
function newRun() {
  stopAuto();
  S = createRun(20261213 + Math.floor(Math.random() * 100000));
  render();
}
function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }
$('newBtn').onclick = () => { ensureAudio(); newRun(); };
$('endBtn').onclick = () => {
  ensureAudio();
  const hp = S.hp;
  endTurn(S);
  if (S.phase === 'lost') sfx.lose(); else if (S.hp < hp) sfx.hurt(); else sfx.block();
  render();
};
$('autoBtn').onclick = () => {
  ensureAudio(); stopAuto();
  S = createRun(20261213);
  render();
  autoTimer = setInterval(() => {
    autoStep(S); render();
    if (['won', 'lost'].includes(S.phase)) { stopAuto(); S.phase === 'won' ? sfx.win() : sfx.lose(); }
  }, 420);
};
addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '9' && S.phase === 'combat') { playCard(S, Number(e.key) - 1); render(); }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (S.phase === 'combat') { endTurn(S); render(); } }
});

// Deterministic screenshot states from real autopilot play.
const shot = params.get('shot');
if (shot === 'combat' || shot === 'reward' || shot === 'boss' || shot === 'win') {
  let guard = 0;
  const want = shot === 'combat' ? () => S.phase === 'combat' && S.floor >= 1 && S.combat.hand.length >= 4
    : shot === 'reward' ? () => S.phase === 'reward'
    : shot === 'boss' ? () => S.phase === 'combat' && S.combat.boss
    : () => S.phase === 'won';
  while (!want() && guard++ < 600 && !['won', 'lost'].includes(S.phase)) autoStep(S);
}
if (params.get('demo') === '1') $('autoBtn').click();
render();
