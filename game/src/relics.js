// Relics: 12 run-long modifiers. Combat and the run check them by id;
// the description on the relic is the whole rule.
export const RELICS = [
  { id: 'ember-charm', name: 'Ember Charm', art: '✦', color: '#ff9a3c', desc: 'Burn you apply is +1.' },
  { id: 'whetstone', name: 'Whetstone', art: '▲', color: '#e8b64c', desc: 'Start each combat with 1 Strength.' },
  { id: 'iron-heart', name: 'Iron Heart', art: '♥', color: '#e84c8a', desc: '+8 max HP. Heal 8 HP now.' },
  { id: 'coin-purse', name: 'Coin Purse', art: '◆', color: '#e8b64c', desc: 'Gain 25 Gold now. Combats pay +5 Gold.' },
  { id: 'swift-boots', name: 'Swift Boots', art: '»', color: '#a8e84c', desc: 'Gain 1 Energy on the first turn of each combat.' },
  { id: 'old-bandage', name: 'Old Bandage', art: '✚', color: '#f5f0e0', desc: 'Heal 6 HP after each combat.' },
  { id: 'cursed-coin', name: 'Cursed Coin', art: '◈', color: '#c05ce8', desc: 'Shop prices are 20% lower.' },
  { id: 'thiefs-glove', name: "Thief's Glove", art: '✜', color: '#4cc3e8', desc: 'Gain 8 Gold after each combat.' },
  { id: 'frost-sigil', name: 'Frost Sigil', art: '❄', color: '#8ac8ff', desc: 'Enemies start combat with 1 Weak.' },
  { id: 'blood-vial', name: 'Blood Vial', art: '♥', color: '#ff5c5c', desc: 'Heal 2 HP whenever you play a Power.' },
  { id: 'lucky-die', name: 'Lucky Die', art: '⬢', color: '#e8b64c', desc: 'Card rewards offer 4 cards instead of 3.' },
  { id: 'heavy-coin', name: 'Heavy Coin', art: '●', color: '#e8b64c', desc: 'Start each combat with 6 Block.' },
];

export const RELIC_BY_ID = {};
for (const r of RELICS) RELIC_BY_ID[r.id] = r;

export function relicPrice() {
  return 150;
}
