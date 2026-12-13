// Card catalogue for Ember Ledger. Every card is plain data; engine.js interprets
// the effect fields (dmg, block, draw, vuln, weak, str, heal, ember, hits, all).
// `up` is the upgraded delta applied when a card returns from the ash or is
// upgraded at a rest site — burning a card is an investment, not a loss.

export const CARDS = {
  // ---- starting deck ----
  strike:      { name: "Ledger Strike", cost: 1, type: "attack", rarity: "starter", art: "⚔️",
                 dmg: 7, up: { dmg: 3 }, flavor: "Itemised. Dated. Delivered." },
  guard:       { name: "Iron Receipt", cost: 1, type: "skill", rarity: "starter", art: "🛡️",
                 block: 6, up: { block: 3 }, flavor: "Proof you paid. Proof you stand." },
  poke:        { name: "Audit Jab", cost: 0, type: "attack", rarity: "starter", art: "📌",
                 dmg: 3, up: { dmg: 2 }, flavor: "A small question, sharply asked." },

  // ---- common attacks ----
  cleave:      { name: "Split the Bill", cost: 1, type: "attack", rarity: "common", art: "🪓",
                 dmg: 5, all: true, up: { dmg: 3 }, flavor: "Everyone pays their share." },
  twin:        { name: "Double Entry", cost: 1, type: "attack", rarity: "common", art: "✌️",
                 dmg: 4, hits: 2, up: { dmg: 2 }, flavor: "Debit. Credit. Debit again." },
  heavy:       { name: "Final Notice", cost: 2, type: "attack", rarity: "common", art: "📬",
                 dmg: 14, up: { dmg: 5 }, flavor: "This is the last letter we send." },
  mark:        { name: "Red Ink", cost: 1, type: "attack", rarity: "common", art: "🖍️",
                 dmg: 5, vuln: 2, up: { dmg: 3, vuln: 1 }, flavor: "Circled twice. No escape." },
  drain:       { name: "Collect Interest", cost: 1, type: "attack", rarity: "common", art: "🧲",
                 dmg: 6, ember: 1, up: { dmg: 3 }, flavor: "The debt grows teeth." },
  shiv:        { name: "Paper Cut", cost: 0, type: "attack", rarity: "common", art: "📄",
                 dmg: 4, up: { dmg: 2 }, flavor: "The ledger bites back." },
  sweep:       { name: "Balance Sweep", cost: 2, type: "attack", rarity: "common", art: "🧹",
                 dmg: 9, all: true, up: { dmg: 4 }, flavor: "Zeroing every account in the room." },
  taunt:       { name: "Call the Loan", cost: 1, type: "attack", rarity: "common", art: "📣",
                 dmg: 7, weak: 1, up: { dmg: 3, weak: 1 }, flavor: "Pay up, or swing softer." },

  // ---- common skills ----
  wall:        { name: "Vault Door", cost: 2, type: "skill", rarity: "common", art: "🚪",
                 block: 12, up: { block: 5 }, flavor: "Three locks. No keyhole on their side." },
  shrug:       { name: "Write It Off", cost: 1, type: "skill", rarity: "common", art: "🧾",
                 block: 6, draw: 1, up: { block: 3 }, flavor: "A loss, filed under lessons." },
  brace:       { name: "Escrow Shield", cost: 1, type: "skill", rarity: "common", art: "🏦",
                 block: 8, up: { block: 4 }, flavor: "Held safely until the storm passes." },
  insight:     { name: "Read the Fine Print", cost: 1, type: "skill", rarity: "common", art: "🔍",
                 draw: 2, up: { draw: 1 }, flavor: "Clause nine is where they hide it." },
  kindle:      { name: "Kindling", cost: 0, type: "skill", rarity: "common", art: "🪵",
                 ember: 1, up: { ember: 1 }, flavor: "Dry wood, patient hands." },
  bandage:     { name: "Petty Cash", cost: 1, type: "skill", rarity: "common", art: "🩹",
                 heal: 4, block: 4, up: { heal: 3, block: 2 }, flavor: "Small money, spent well." },
  hex:         { name: "Frozen Assets", cost: 1, type: "skill", rarity: "common", art: "🧊",
                 weak: 2, up: { weak: 1 }, flavor: "Their strength, locked in ice." },
  expose:      { name: "Open the Books", cost: 1, type: "skill", rarity: "common", art: "📖",
                 vuln: 2, draw: 1, up: { vuln: 1 }, flavor: "Every weakness, in plain sight." },

  // ---- uncommon ----
  flurry:      { name: "Compound Blows", cost: 2, type: "attack", rarity: "uncommon", art: "🌪️",
                 dmg: 3, hits: 4, up: { dmg: 1 }, flavor: "Interest on interest on interest." },
  execute:     { name: "Foreclosure", cost: 2, type: "attack", rarity: "uncommon", art: "🏚️",
                 dmg: 16, bonusLow: 10, up: { dmg: 5 }, flavor: "Below half health, the house is yours." },
  arson:       { name: "Controlled Burn", cost: 1, type: "attack", rarity: "uncommon", art: "🧨",
                 dmg: 8, ember: 2, up: { dmg: 4 }, flavor: "You planned the fire. Mostly." },
  mirror:      { name: "Mirror Clause", cost: 1, type: "skill", rarity: "uncommon", art: "🪞",
                 block: 7, str: 1, up: { block: 3 }, flavor: "What they owe you, you become." },
  surge:       { name: "Cash Injection", cost: 0, type: "skill", rarity: "uncommon", art: "💉",
                 energy: 1, draw: 1, up: { draw: 1 }, flavor: "Liquidity, straight into the veins." },
  fortress:    { name: "Compound Wall", cost: 2, type: "skill", rarity: "uncommon", art: "🏰",
                 block: 10, draw: 1, up: { block: 5 }, flavor: "Walls that earn their keep." },
  siphon:      { name: "Siphon Account", cost: 1, type: "attack", rarity: "uncommon", art: "🩸",
                 dmg: 7, heal: 3, up: { dmg: 3, heal: 2 }, flavor: "Their balance, your bloodstream." },
  reckless:    { name: "Leveraged Bet", cost: 1, type: "attack", rarity: "uncommon", art: "🎲",
                 dmg: 12, selfDmg: 3, up: { dmg: 5 }, flavor: "Borrowed courage, real bruises." },
  rally:       { name: "Bull Market", cost: 1, type: "skill", rarity: "uncommon", art: "📈",
                 str: 2, up: { str: 1 }, flavor: "Everything you own just went up." },
  phoenix:     { name: "Phoenix Clause", cost: 2, type: "skill", rarity: "uncommon", art: "🦚",
                 heal: 8, ember: 1, up: { heal: 5 }, flavor: "Ashes are just a savings account." },

  // ---- powers: stay in play for the whole fight ----
  furnace:     { name: "Inner Furnace", cost: 2, type: "power", rarity: "uncommon", art: "♨️",
                 power: "furnace", up: { cost: -1 }, flavor: "Every burn stokes you hotter." },
  ledgerLaw:   { name: "Law of the Ledger", cost: 2, type: "power", rarity: "rare", art: "⚖️",
                 power: "law", up: { cost: -1 }, flavor: "What is written, is owed. Always." },
  emberHeart:  { name: "Ember Heart", cost: 1, type: "power", rarity: "rare", art: "❤️‍🔥",
                 power: "heart", up: { cost: -1 }, flavor: "It beats in sparks." },
  stoneSkin:   { name: "Stone Ledger", cost: 2, type: "power", rarity: "uncommon", art: "🗿",
                 power: "stone", up: { cost: -1 }, flavor: "Carved in rock. Collected in person." },

  // ---- rare ----
  meteor:      { name: "Debt Meteor", cost: 3, type: "attack", rarity: "rare", art: "☄️",
                 dmg: 22, all: true, up: { dmg: 8 }, flavor: "Every account, settled at once." },
  jackpot:     { name: "Jackpot Audit", cost: 2, type: "attack", rarity: "rare", art: "🎰",
                 dmg: 6, hits: 3, ember: 2, up: { dmg: 2 }, flavor: "Three bells. All of them tolling." },
  rebirth:     { name: "Full Refinancing", cost: 2, type: "skill", rarity: "rare", art: "🔄",
                 heal: 12, draw: 2, up: { heal: 6 }, flavor: "New terms. New you." },
  supernova:   { name: "Ash Nova", cost: 2, type: "attack", rarity: "rare", art: "💥",
                 dmg: 10, all: true, vuln: 1, up: { dmg: 5 }, flavor: "The ash pile sends its regards." },
  guillotine:  { name: "The Guillotine Clause", cost: 3, type: "attack", rarity: "rare", art: "🪓",
                 dmg: 30, up: { dmg: 10 }, flavor: "Signed in red. Executed in full." },
};

export const STARTER_DECK = [
  "strike", "strike", "strike", "strike",
  "guard", "guard", "guard", "guard",
  "poke", "drain",
];

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");
}

export function cardText(card, upgraded) {
  const v = (field) => (card[field] || 0) + (upgraded && card.up ? card.up[field] || 0 : 0);
  const parts = [];
  if (card.power === "furnace") parts.push("Whenever you <b>burn</b> a card, gain <b>+1 Strength</b> this fight.");
  if (card.power === "law") parts.push("At the start of your turn, gain <b>1 Ember</b> and draw <b>1</b> extra card.");
  if (card.power === "heart") parts.push("Your attacks deal <b>+2</b> damage for each Ember you hold (max +10).");
  if (card.power === "stone") parts.push("Gain <b>4 Block</b> at the start of each of your turns.");
  if (card.dmg) {
    let line = `Deal <b>${v("dmg")}</b> damage`;
    if (card.hits) line += ` <b>${card.hits}</b> times`;
    if (card.all) line += " to <b>ALL</b> enemies";
    parts.push(line + ".");
  }
  if (card.bonusLow) parts.push(`Deals <b>+${card.bonusLow}</b> more if the target is below half health.`);
  if (card.block) parts.push(`Gain <b>${v("block")}</b> Block.`);
  if (card.vuln) parts.push(`Apply <b>${v("vuln")} Vulnerable</b>${card.all ? " to ALL enemies" : ""}.`);
  if (card.weak) parts.push(`Apply <b>${v("weak")} Weak</b>.`);
  if (card.str) parts.push(`Gain <b>${v("str")} Strength</b>.`);
  if (card.heal) parts.push(`Heal <b>${v("heal")}</b> HP.`);
  if (card.draw) parts.push(`Draw <b>${v("draw")}</b> card${v("draw") > 1 ? "s" : ""}.`);
  if (card.energy) parts.push(`Gain <b>${card.energy}</b> Energy.`);
  if (card.ember) parts.push(`Gain <b>${v("ember")} Ember${v("ember") > 1 ? "s" : ""}</b>.`);
  if (card.selfDmg) parts.push(`Lose <b>${card.selfDmg}</b> HP.`);
  return parts.join(" ");
}

export function effectiveCost(card, upgraded) {
  const delta = upgraded && card.up ? card.up.cost || 0 : 0;
  return Math.max(0, card.cost + delta);
}
