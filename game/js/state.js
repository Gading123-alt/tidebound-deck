// Run state: one object carries the whole run; screens read it, the
// combat engine mutates the combat slice. Saved to localStorage so a
// refresh mid-run resumes instead of sinking the run.
import { Rng, dailySeed } from './rng.js';
import { STARTER_DECK, cardById } from './data-cards.js';
import { generateMap } from './mapgen.js';

export const SAVE_KEY = 'tidebound-run-v1';

export function newRun(seed) {
  const rng = new Rng(seed || dailySeed());
  const run = {
    seed: seed || dailySeed(),
    rngState: rng.state,
    floor: 0,
    hp: 72,
    maxHp: 72,
    gold: 99,
    deck: STARTER_DECK.map(id => ({ id, upgraded: false })),
    relics: ['brasskey'],
    map: generateMap(rng),
    at: null,          // node id the player stands on
    visited: [],
    screen: 'title',   // title | map | combat | reward | rest | shop | event | over | win
    combat: null,
    reward: null,
    event: null,
    shop: null,
    log: ['The lamp is lit. The tide is coming in.'],
    kills: 0,
    cardsPlayed: 0,
    sound: true,
  };
  return run;
}

export function rngOf(run) {
  const rng = new Rng(run.seed);
  rng.state = run.rngState;
  return rng;
}

export function commitRng(run, rng) {
  run.rngState = rng.state;
}

export function deckCards(run) {
  return run.deck.map(entry => {
    const base = cardById(entry.id);
    return entry.upgraded ? { ...base, name: base.name + '+', upgraded: true } : base;
  });
}

export function saveRun(run) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(run)); } catch (e) { /* private mode */ }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
}

export function addLog(run, line) {
  run.log.push(line);
  if (run.log.length > 5) run.log = run.log.slice(-5);
}

export function gainGold(run, amount) {
  const bonus = run.relics.includes('goldtooth') ? Math.floor(amount * 0.25) : 0;
  run.gold += amount + bonus;
  return amount + bonus;
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function hurt(run, amount) {
  run.hp -= amount;
  return run.hp <= 0;
}
