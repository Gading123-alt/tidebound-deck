// The vault's debtors. Each enemy cycles a readable intent pattern so the
// player plans around the next move instead of guessing — intents are the game.
// Move kinds: atk (damage), def (block), buff (strength), debuff (weak/vuln),
// steal (takes embers), summon is handled by the boss pattern in engine.js.

export const ENEMIES = {
  goblin:  { name: "Coin Goblin", art: "👺", hp: [28, 34], tier: 1,
             moves: [{ k: "atk", v: 7 }, { k: "steal", v: 1 }, { k: "atk", v: 9 }] },
  slime:   { name: "Interest Slime", art: "🦠", hp: [34, 42], tier: 1,
             moves: [{ k: "atk", v: 6 }, { k: "buff", v: 2 }, { k: "atk", v: 8 }] },
  bat:     { name: "Vault Bat", art: "🦇", hp: [22, 28], tier: 1,
             moves: [{ k: "atk", v: 5, hits: 2 }, { k: "atk", v: 8 }] },
  rat:     { name: "Ledger Rat", art: "🐀", hp: [26, 32], tier: 1,
             moves: [{ k: "debuff", weak: 1 }, { k: "atk", v: 8 }, { k: "atk", v: 6 }] },
  skeleton:{ name: "Skeleton Clerk", art: "💀", hp: [40, 48], tier: 2,
             moves: [{ k: "atk", v: 10 }, { k: "def", v: 10 }, { k: "atk", v: 12 }] },
  imp:     { name: "Tax Imp", art: "😈", hp: [32, 40], tier: 2,
             moves: [{ k: "steal", v: 2 }, { k: "atk", v: 9 }, { k: "debuff", vuln: 1 }] },
  golem:   { name: "Collateral Golem", art: "🗿", hp: [50, 58], tier: 2,
             moves: [{ k: "def", v: 14 }, { k: "atk", v: 14 }, { k: "atk", v: 10 }] },
  witch:   { name: "Margin Witch", art: "🧙‍♀️", hp: [42, 50], tier: 2,
             moves: [{ k: "debuff", weak: 2 }, { k: "atk", v: 11 }, { k: "buff", v: 3 }] },
  knight:  { name: "Bankrupt Knight", art: "♞", hp: [56, 66], tier: 3,
             moves: [{ k: "atk", v: 13 }, { k: "def", v: 12 }, { k: "atk", v: 8, hits: 2 }] },
  dragon:  { name: "Hoard Whelp", art: "🐉", hp: [62, 72], tier: 3,
             moves: [{ k: "atk", v: 15 }, { k: "buff", v: 2 }, { k: "atk", v: 9, hits: 2 }] },
  reaper:  { name: "Debt Reaper", art: "👻", hp: [56, 66], tier: 3,
             moves: [{ k: "debuff", vuln: 2 }, { k: "atk", v: 16 }, { k: "steal", v: 2 }] },

  // Elites guard the relics.
  eliteOgre:  { name: "ELITE · Ogre Collections", art: "👹", hp: [84, 96], tier: 9, elite: true,
                moves: [{ k: "atk", v: 16 }, { k: "buff", v: 3 }, { k: "atk", v: 11, hits: 2 }] },
  eliteMimic: { name: "ELITE · Mimic Safe", art: "🧰", hp: [78, 88], tier: 9, elite: true,
                moves: [{ k: "def", v: 16 }, { k: "atk", v: 18 }, { k: "steal", v: 3 }] },
  eliteWraith:{ name: "ELITE · Auditor Wraith", art: "👽", hp: [72, 82], tier: 9, elite: true,
                moves: [{ k: "debuff", weak: 2 }, { k: "atk", v: 14 }, { k: "atk", v: 9, hits: 2 }] },

  // The collector at the bottom of the vault.
  boss: { name: "MAMMON, THE COLLECTOR", art: "👹", hp: [168, 168], tier: 10, boss: true,
          moves: [
            { k: "atk", v: 14 }, { k: "debuff", vuln: 2 }, { k: "atk", v: 9, hits: 2 },
            { k: "buff", v: 2 }, { k: "atk", v: 19 }, { k: "steal", v: 3 },
          ] },
};

export function intentLabel(move, strength) {
  if (!move) return "…";
  if (move.k === "atk") {
    const per = move.v + strength;
    return move.hits ? `⚔️ ${per}×${move.hits}` : `⚔️ ${per}`;
  }
  if (move.k === "def") return `🛡️ Block ${move.v}`;
  if (move.k === "buff") return `💪 +${move.v} Str`;
  if (move.k === "steal") return `🔥 Steals ${move.v} ember${move.v > 1 ? "s" : ""}`;
  if (move.k === "debuff") {
    if (move.weak) return `🌀 ${move.weak} Weak`;
    if (move.vuln) return `🎯 ${move.vuln} Vulnerable`;
  }
  return "❓";
}

export function intentClass(move) {
  if (!move) return "buff";
  return move.k === "atk" ? "atk" : move.k === "def" ? "def" : move.k;
}

export const RELICS = {
  emberBell:  { name: "Ember Bell", art: "🔔", text: "Start each fight with +2 Embers." },
  brassKey:   { name: "Brass Key", art: "🗝️", text: "Draw 1 extra card on turn 1 of each fight." },
  ironPurse:  { name: "Iron Purse", art: "👛", text: "Gain 25% more gold from fights." },
  ashCrown:   { name: "Ash Crown", art: "👑", text: "Burned cards also deal 4 damage to a random enemy." },
  vaultHeart: { name: "Vault Heart", art: "💎", text: "+14 max HP, and heal 14 now." },
  luckyCoin:  { name: "Lucky Coin", art: "🪙", text: "Start each fight with 6 Block." },
  quill:      { name: "Auditor's Quill", art: "🪶", text: "+1 Strength at the start of each fight." },
  emberJar:   { name: "Ember Jar", art: "🏺", text: "Gain 1 Ember whenever you shuffle your deck." },
};

export const EVENTS = [
  {
    id: "shrine", art: "⛩️", title: "The Shrine of Small Debts",
    text: "A shrine where debtors burn IOUs and walk away lighter. The brazier is lit, and it is patient.",
    options: [
      { label: "🔥 Burn an offering", detail: "Lose 6 HP, gain a random relic.", effect: "shrineRelic" },
      { label: "🪙 Leave 40 gold", detail: "Heal 14 HP.", effect: "shrineHeal", cost: 40 },
      { label: "🚶 Walk away", detail: "Nothing happens. The brazier sighs.", effect: "nothing" },
    ],
  },
  {
    id: "gambler", art: "🎲", title: "The Gambler's Table",
    text: "A one-eyed gambler shuffles cards that are definitely not marked. 'Double or nothing, Auditor?'",
    options: [
      { label: "🎲 Bet 50 gold", detail: "50% chance to win 130 gold.", effect: "gamble", cost: 50 },
      { label: "🃏 Ask for a card", detail: "Add a random rare card to your deck.", effect: "rareCard" },
      { label: "🚶 Walk away", detail: "The house keeps its edge.", effect: "nothing" },
    ],
  },
  {
    id: "vault", art: "🔐", title: "The Sealed Vault",
    text: "A vault door with three locks and a warning: 'Interest accrues to whoever opens this.'",
    options: [
      { label: "🔓 Force it open", detail: "Gain 90 gold, take 8 damage.", effect: "vaultGold" },
      { label: "🔥 Burn the warning", detail: "Gain 3 Embers and upgrade a random card.", effect: "vaultBurn" },
      { label: "🚶 Walk away", detail: "Some doors stay shut.", effect: "nothing" },
    ],
  },
  {
    id: "ghost", art: "👻", title: "The Ghost Accountant",
    text: "A translucent clerk tallies columns that no longer exist. 'Your books are… almost balanced.'",
    options: [
      { label: "📚 Let her audit you", detail: "Remove a random starter card from your deck.", effect: "removeStarter" },
      { label: "✨ Ask for a blessing", detail: "Heal to full, lose 30 gold.", effect: "ghostHeal", cost: 30 },
      { label: "🚶 Walk away", detail: "She returns to her columns.", effect: "nothing" },
    ],
  },
];
