// Reward draft, rest site, shop, event and end screens.
import { cardHtml, esc } from './render.js';
import { cardById } from './data-cards.js';
import { relicById } from './data-relics.js';

export function renderReward(run) {
  const reward = run.reward;
  const cards = reward.cards.map((id, i) =>
    cardHtml(run, null, { id }, { attrs: `data-action="draft" data-index="${i}"` })).join('');
  const relic = reward.relic ? relicById(reward.relic) : null;
  return `<div class="screenwrap">
    <h2 class="screen">🏆 The sea gives back</h2>
    <p class="sub">You salvage <b class="gold">🪙 ${reward.gold} gold</b>${relic
      ? ` and the <b class="gold">${relic.icon} ${esc(relic.name)}</b> (${esc(relic.text)})` : ''}.
      Choose one card for your deck — or skip and stay lean.</p>
    <div class="draftrow">${cards}</div>
    <button class="bigbtn" data-action="skipdraft">Skip — keep the deck lean</button>
  </div>`;
}

export function renderRest(run) {
  return `<div class="screenwrap">
    <h2 class="screen">🔥 Rest Site — Floor ${run.floor}</h2>
    <p class="sub">A dry ledge, a small fire, the sound of water deciding
    whether to forgive you. HP ${run.hp}/${run.maxHp}.</p>
    <div class="choices">
      <div class="choice panel" data-action="rest-heal">
        <div class="big">🛌</div><h3>Sleep by the fire</h3>
        <p>Heal ${Math.floor(run.maxHp * 0.3)} HP (30% of max). Wake up smelling of smoke and salt.</p>
      </div>
      <div class="choice panel" data-action="rest-upgrade">
        <div class="big">🔨</div><h3>Sharpen a card</h3>
        <p>Upgrade a random card in your deck: +3 damage / +3 Block on both faces, forever.</p>
      </div>
      <div class="choice panel" data-action="rest-tide">
        <div class="big">🌊</div><h3>Commune with the tide</h3>
        <p>Gain a random relic. The sea always collects later. (It will not.)</p>
      </div>
    </div>
  </div>`;
}

export function renderShop(run) {
  const shop = run.shop;
  const cards = shop.cards.map((item, i) => `
    <div style="text-align:center">
      ${cardHtml(run, null, { id: item.id }, { attrs: `data-action="buy-card" data-index="${i}"` })}
      <div class="stat" style="margin-top:8px;display:inline-block">🪙 <b>${item.price}</b>${item.sold ? ' · SOLD' : ''}</div>
    </div>`).join('');
  const relics = shop.relics.map((item, i) => {
    const r = relicById(item.id);
    return `<div class="choice panel" data-action="buy-relic" data-index="${i}" style="width:250px">
      <div class="big">${r.icon}</div><h3>${esc(r.name)}</h3>
      <p>${esc(r.text)}</p><p class="gold" style="font-weight:900;margin-top:8px">🪙 ${item.price}${item.sold ? ' · SOLD' : ''}</p>
    </div>`;
  }).join('');
  return `<div class="screenwrap">
    <h2 class="screen">🛒 The Tide Shop — Floor ${run.floor}</h2>
    <p class="sub">"Everything washed up is for sale, keeper. Even the things
    that washed up <i>twice</i>." You carry <b class="gold">🪙 ${run.gold}</b>.</p>
    <div class="draftrow">${cards}</div>
    <div class="choices">${relics}
      <div class="choice panel" data-action="buy-heal" style="width:250px">
        <div class="big">🍲</div><h3>Hot Chowder</h3>
        <p>Heal 18 HP. Tastes like the sea apologising.</p>
        <p class="gold" style="font-weight:900;margin-top:8px">🪙 45</p>
      </div>
    </div>
    <button class="bigbtn" data-action="leave">Leave the shop</button>
  </div>`;
}

export function renderEvent(run) {
  const event = run.event;
  const choices = event.choices.map((choice, i) => `
    <div class="choice panel" data-action="event-choice" data-index="${i}">
      <h3>${esc(choice.label)}</h3><p>${esc(choice.detail)}</p>
    </div>`).join('');
  return `<div class="screenwrap">
    <div style="font-size:76px">${event.icon}</div>
    <h2 class="screen">${esc(event.title)}</h2>
    <p class="sub" style="max-width:820px;font-size:17px">${esc(event.body)}</p>
    <div class="choices">${choices}</div>
  </div>`;
}

export function renderEnd(run) {
  const won = run.screen === 'win';
  return `<div class="screenwrap">
    <div style="font-size:88px">${won ? '👑🌊🏮' : '🌊🪦🏮'}</div>
    <h1 class="title">${won ? 'THE KING DROWNS' : 'THE SEA KEEPS YOU'}</h1>
    <p class="sub" style="max-width:720px;font-size:18px">${won
      ? 'The Drowned King sinks at last, and the lamp burns steady over a calm sea. Your deck comes home soaked, stronger, and entirely yours.'
      : `The water closes over floor ${run.floor}. Somewhere above, a lamp goes out — and somewhere below, your cards drift, waiting for the next keeper.`}</p>
    <div class="choices">
      <div class="choice panel"><div class="big">🏆</div><h3>${run.kills} sunk</h3><p>Creatures sent to the bottom.</p></div>
      <div class="choice panel"><div class="big">🃏</div><h3>${run.cardsPlayed} cards</h3><p>Played across the run. Deck of ${run.deck.length}.</p></div>
      <div class="choice panel"><div class="big">🎲</div><h3>${esc(run.seed)}</h3><p>The seed of this sea. Share it; it replays.</p></div>
    </div>
    <button class="bigbtn" data-action="newrun" style="font-size:20px;padding:14px 28px">🌊 New Run</button>
  </div>`;
}

export function draftPreview(run) {
  return run.reward.cards.map(id => cardById(id).name).join(', ');
}
