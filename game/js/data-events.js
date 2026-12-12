// Event rooms: a story beat with two or three real choices.
// Outcome codes are interpreted by main.js applyOutcome().
export const EVENTS = [
  { id: 'wreck', icon: '🚢', title: 'The Wreck of the Meridian',
    body: 'A merchantman lies split on the reef, her hold still dry. Gulls watch you from the mast. Something glints below deck — and something else is breathing down there.',
    choices: [
      { label: 'Dive the hold', detail: 'Gain a relic. Lose 8 HP to the thing in the dark.', outcome: 'relic-hurt' },
      { label: 'Strip the rigging', detail: 'Gain 70 gold, safely.', outcome: 'gold' },
      { label: 'Sail on', detail: 'Nothing happens. The gulls approve.', outcome: 'nothing' },
    ] },
  { id: 'shrine', icon: '🛕', title: 'Shrine of the Ninth Wave',
    body: 'Nine stone waves curl over a basin of black water. The inscription reads: "What the sea takes, it returns changed."',
    choices: [
      { label: 'Offer blood', detail: 'Lose 10 HP. Upgrade a random card.', outcome: 'upgrade-hurt' },
      { label: 'Offer gold', detail: 'Pay 60 gold. Heal 18 HP.', outcome: 'heal-pay' },
      { label: 'Drink', detail: 'Heal 8 HP. Gain a curse of Brine... a card: Brine Jar.', outcome: 'heal-card' },
    ] },
  { id: 'siren', icon: '🧜', title: 'The Siren Negotiates',
    body: 'She surfaces beside your boat, entirely reasonable. "One song for one secret, keeper. Or pay in coin like everyone else."',
    choices: [
      { label: 'Trade a secret', detail: 'Gain a rare card. Lose 6 Max HP.', outcome: 'card-maxhp' },
      { label: 'Pay the toll', detail: 'Pay 50 gold. Gain a relic.', outcome: 'relic-pay' },
      { label: 'Plug your ears', detail: 'Row away. Heal 5 HP from the exercise.', outcome: 'heal' },
    ] },
  { id: 'whale', icon: '🐋', title: 'A Whale, Beached and Patient',
    body: 'She is the size of a chapel and utterly calm. Barnacles spell something on her flank. The tide that could free her is hours away — or one good storm.',
    choices: [
      { label: 'Call the tide early', detail: 'Gain the Tide Chart blessing: a relic. Lose 5 HP.', outcome: 'relic-hurt' },
      { label: 'Scrape the barnacles', detail: 'Gain 55 gold in pearl and shell.', outcome: 'gold' },
      { label: 'Sing to her', detail: 'Heal 12 HP. She sings back, lower.', outcome: 'heal' },
    ] },
  { id: 'gambler', icon: '🎲', title: 'The Drowned Gambler',
    body: 'He deals cards on a floating door, dry as bone. "One hand, keeper. My deck against your luck. Winner takes the pot."',
    choices: [
      { label: 'Play the hand', detail: '50% gain 130 gold, 50% lose 40 gold.', outcome: 'gamble' },
      { label: 'Buy his deck', detail: 'Pay 75 gold. Gain 2 random cards.', outcome: 'cards-pay' },
      { label: 'Decline', detail: 'He shrugs and deals to the fish.', outcome: 'nothing' },
    ] },
  { id: 'lighthouse', icon: '🗼', title: 'Your Own Lighthouse, Dark',
    body: 'The lamp is out — but you are here, and it is there, and both facts cannot hold. A figure with your coat tends the stairs.',
    choices: [
      { label: 'Climb and relight it', detail: 'Heal 20 HP. Gain 1 Strength forever (relic).', outcome: 'heal-relic' },
      { label: 'Ask the figure', detail: 'Gain a rare card. Lose 8 HP.', outcome: 'card-hurt' },
      { label: 'Leave it dark', detail: 'Gain 45 gold from the keeper stores.', outcome: 'gold' },
    ] },
  { id: 'pool', icon: '🐚', title: 'The Listening Pool',
    body: 'A tide pool that repeats whatever it hears, one hour late. Right now it is repeating a battle. Your battle, probably. It sounds like you are winning.',
    choices: [
      { label: 'Listen closely', detail: 'Upgrade a random card.', outcome: 'upgrade' },
      { label: 'Drink deep', detail: 'Heal 14 HP.', outcome: 'heal' },
      { label: 'Throw a coin', detail: 'Pay 30 gold. Gain a relic.', outcome: 'relic-pay' },
    ] },
  { id: 'storm', icon: '⛈️', title: 'The Storm That Owes You',
    body: 'Years ago you lit the way for this storm when it was young. It has come to repay the debt, crackling with enthusiasm and poor aim.',
    choices: [
      { label: 'Accept its gift', detail: 'Gain 2 random cards.', outcome: 'cards' },
      { label: 'Ask for calm', detail: 'Heal 16 HP. The sea goes glassy.', outcome: 'heal' },
      { label: 'Ask for gold', detail: 'It rains 90 gold and one confused crab.', outcome: 'gold-big' },
    ] },
];
