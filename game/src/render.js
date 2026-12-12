// render.js — arena, intent, hand of biting cards, map and relics.
'use strict';
const $ = id => document.getElementById(id);
function render(state) {
  $('hud-hp').textContent = state.hp + ' / ' + state.maxHp;
  $('hud-block').textContent = state.block;
  $('hud-energy').textContent = state.energy + ' ⚡'.repeat(Math.min(3, state.energy));
  $('hud-deck').textContent = state.deck.length;
  $('hud-discard').textContent = state.discard.length;
  $('hud-floor').textContent = Math.min(15, state.floor) + ' / 15';
  $('hud-gold').textContent = state.gold;
  const e = state.enemy;
  if (e && (state.screen === 'combat' || state.screen === 'reward')) {
    $('enemy-face').textContent = e.face;
    $('enemy-name').textContent = e.name + (state.kind === 'elite' ? ' 👑 ELITE' : state.kind === 'boss' ? ' 👁️ BOSS' : '');
    $('intent').textContent = state.screen === 'combat'
      ? '⚔️ intends ' + e.intent + (e.poison ? ' · ☠️ poison ' + e.poison : '')
      : '🎉 defeated';
    $('enemy-hpbar').style.width = Math.max(0, 100 * e.hp / e.maxHp) + '%';
    $('enemy-hp').textContent = 'HP ' + Math.max(0, e.hp) + ' / ' + e.maxHp + ' · turn ' + state.turn;
  } else {
    $('enemy-face').textContent = state.over ? (state.won ? '🏆' : '💀') : KIND_ICON[state.kind] || '❓';
    $('enemy-name').textContent = state.over ? (state.won ? 'THE MAW IS EMPTY' : 'THE DECK ATE YOU')
      : 'Floor ' + state.floor + ' — ' + state.kind.toUpperCase();
    $('intent').textContent = state.over ? state.kills + ' kills · ' + state.bitesTaken + ' bite damage taken'
      : 'choose below 👇';
    $('enemy-hpbar').style.width = (state.hp / state.maxHp * 100) + '%';
    $('enemy-hp').textContent = 'Your HP ' + state.hp + ' / ' + state.maxHp;
  }
  $('hero-line').textContent = '🧙 You · 🛡 ' + state.block + ' block · 🔥 ' + state.ash + ' ash · 💪 ' + state.strength
    + ' strength · 🦷 bites taken ' + state.bitesTaken;
  $('log').textContent = state.log;
  $('map').innerHTML = FLOOR_KINDS.map((kind, i) => {
    const here = i + 1 === state.floor, done = i + 1 < state.floor;
    return '<span style="opacity:' + (done ? 0.35 : 1) + (here ? ';background:#ffb02e;border-radius:6px;padding:0 2px' : '') + '">'
      + KIND_ICON[kind] + '</span>';
  }).join(' ');
  $('relics').innerHTML = state.relics.length
    ? state.relics.map(i => RELICS[i].art + ' <b>' + RELICS[i].name + '</b> — ' + RELICS[i].text).join('<br>')
    : 'None yet. Elites carry them. Elites also carry teeth.';
  const choices = $('choices');
  choices.innerHTML = '';
  state.choices.forEach((choice, i) => {
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.textContent = choice.label;
    btn.addEventListener('click', () => { soundFor('choose'); choose(state, i); render(state); });
    choices.appendChild(btn);
  });
  const hand = $('hand');
  hand.innerHTML = '';
  state.hand.forEach((id, i) => {
    const card = CARDS[id];
    const el = document.createElement('div');
    el.className = 'card ' + card.kind;
    el.style.opacity = card.cost > state.energy ? 0.55 : 1;
    el.innerHTML = '<div class="cost">' + card.cost + '</div><div class="art">' + card.art + '</div>'
      + '<div class="name">' + card.name + '</div><div class="text">' + card.text + '</div>'
      + '<div class="bite">🦷 bites ' + card.bite + ' if kept</div>';
    el.addEventListener('click', () => { const r = playCard(state, i); soundFor(r === 'played' ? 'play' : 'deny'); render(state); });
    el.addEventListener('contextmenu', ev => { ev.preventDefault(); soundFor('burn'); burnCard(state, i); render(state); });
    hand.appendChild(el);
  });
  if (state.over) {
    $('banner').style.display = 'block';
    $('banner').textContent = state.won
      ? '🏆 YOU OUT-CLIMBED THE MAW — ' + state.hp + ' HP left · ' + state.kills + ' kills · ' + state.cardsBurned + ' cards burned'
      : '💀 EATEN ON FLOOR ' + state.floor + ' — ' + state.kills + ' kills · bites taken ' + state.bitesTaken;
  } else $('banner').style.display = 'none';
}
