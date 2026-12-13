// The card pool: 28 cards plus one curse. Each card is data — combat.js
// resolves the fields, render.js draws them, and cardText() writes the
// text on the card so the words and the effect can never disagree.
export const CARD_TYPES = ['attack', 'skill', 'power', 'curse'];

export const CARDS = [
  { id: 'strike', name: 'Strike', type: 'attack', cost: 1, target: 'enemy', damage: 7, art: '✕', color: '#e86a4c', up: { damage: 11 } },
  { id: 'heavy-blow', name: 'Heavy Blow', type: 'attack', cost: 2, target: 'enemy', damage: 13, art: '▲', color: '#e86a4c', up: { damage: 18 } },
  { id: 'twin-fang', name: 'Twin Fang', type: 'attack', cost: 1, target: 'enemy', damage: 3, hits: 2, art: '✖', color: '#e86a4c', up: { damage: 4 } },
  { id: 'cinder-slash', name: 'Cinder Slash', type: 'attack', cost: 1, target: 'enemy', damage: 7, burn: 2, art: '✦', color: '#ff9a3c', up: { damage: 9, burn: 3 } },
  { id: 'immolate', name: 'Immolate', type: 'attack', cost: 2, target: 'enemy', damage: 9, burn: 4, art: '✦', color: '#ff9a3c', up: { damage: 13, burn: 5 } },
  { id: 'wildfire', name: 'Wildfire', type: 'attack', cost: 2, target: 'all', damage: 5, burn: 2, art: '❖', color: '#ff9a3c', up: { damage: 8, burn: 3 } },
  { id: 'backstab', name: 'Backstab', type: 'attack', cost: 0, target: 'enemy', damage: 4, burnBonus: 2, art: '✜', color: '#e86a4c', up: { damage: 6, burnBonus: 3 } },
  { id: 'rend', name: 'Rend', type: 'attack', cost: 1, target: 'enemy', damage: 7, vulnerable: 1, art: '✖', color: '#c05ce8', up: { damage: 9, vulnerable: 2 } },
  { id: 'shatter', name: 'Shatter', type: 'attack', cost: 2, target: 'enemy', damage: 13, exhaust: true, art: '⬢', color: '#e86a4c', up: { damage: 17 } },
  { id: 'flurry', name: 'Flurry', type: 'attack', cost: 1, target: 'enemy', damage: 2, hits: 4, art: '✖', color: '#e86a4c', up: { damage: 3 } },
  { id: 'pact-strike', name: 'Pact Strike', type: 'attack', cost: 1, target: 'enemy', damage: 9, selfDamage: 2, art: '✕', color: '#c05ce8', up: { damage: 12 } },
  { id: 'leech-bite', name: 'Leech Bite', type: 'attack', cost: 1, target: 'enemy', damage: 5, heal: 3, art: '♥', color: '#e84c8a', up: { damage: 7, heal: 4 } },
  { id: 'guard', name: 'Guard', type: 'skill', cost: 1, target: 'self', block: 8, art: '■', color: '#4cc3e8', up: { block: 12 } },
  { id: 'iron-wall', name: 'Iron Wall', type: 'skill', cost: 2, target: 'self', block: 13, art: '■', color: '#4cc3e8', up: { block: 18 } },
  { id: 'ward', name: 'Ward', type: 'skill', cost: 1, target: 'self', block: 6, draw: 1, art: '⬢', color: '#4cc3e8', up: { block: 9, draw: 2 } },
  { id: 'second-wind', name: 'Second Wind', type: 'skill', cost: 1, target: 'self', energy: 2, draw: 1, exhaust: true, art: '✚', color: '#a8e84c', up: { energy: 2, draw: 2 } },
  { id: 'focus', name: 'Focus', type: 'skill', cost: 0, target: 'self', draw: 2, exhaust: true, art: '◎', color: '#a8e84c', up: { draw: 3 } },
  { id: 'smoke-veil', name: 'Smoke Veil', type: 'skill', cost: 1, target: 'all', weak: 2, art: '◈', color: '#c05ce8', up: { weak: 3 } },
  { id: 'hex', name: 'Hex', type: 'skill', cost: 1, target: 'enemy', vulnerable: 2, art: '◈', color: '#c05ce8', up: { vulnerable: 3 } },
  { id: 'kindling', name: 'Kindling', type: 'skill', cost: 0, target: 'all', burn: 1, draw: 1, art: '✦', color: '#ff9a3c', up: { burn: 2, draw: 1 } },
  { id: 'blood-pact', name: 'Blood Pact', type: 'skill', cost: 0, target: 'self', selfDamage: 4, energy: 2, art: '♥', color: '#c05ce8', up: { selfDamage: 3, energy: 2 } },
  { id: 'mend', name: 'Mend', type: 'skill', cost: 1, target: 'self', heal: 6, exhaust: true, art: '✚', color: '#e84c8a', up: { heal: 9 } },
  { id: 'stone-skin', name: 'Stone Skin', type: 'skill', cost: 1, target: 'self', block: 10, exhaust: true, art: '■', color: '#4cc3e8', up: { block: 14 } },
  { id: 'ember-heart', name: 'Ember Heart', type: 'power', cost: 2, target: 'self', power: 'ember-heart', art: '✦', color: '#ff9a3c', up: { cost: 1 } },
  { id: 'war-drums', name: 'War Drums', type: 'power', cost: 2, target: 'self', power: 'war-drums', strength: 1, art: '▲', color: '#e8b64c', up: { strength: 2 } },
  { id: 'thorn-mail', name: 'Thorn Mail', type: 'power', cost: 1, target: 'self', power: 'thorn-mail', thorns: 3, art: '✖', color: '#a8e84c', up: { thorns: 5 } },
  { id: 'adrenaline', name: 'Adrenaline', type: 'power', cost: 1, target: 'self', power: 'adrenaline', art: '✚', color: '#a8e84c', up: { cost: 0 } },
  { id: 'ashen-aegis', name: 'Ashen Aegis', type: 'power', cost: 2, target: 'self', power: 'ashen-aegis', art: '⬢', color: '#4cc3e8', up: { cost: 1 } },
  { id: 'ash-curse', name: 'Ash Curse', type: 'curse', cost: 0, target: 'none', unplayable: true, art: '✖', color: '#5a5a5a', up: {} },
];

export const CARD_BY_ID = {};
for (const c of CARDS) CARD_BY_ID[c.id] = c;

// A card instance in a deck or hand: { id, upgraded }.
export function makeCard(id, upgraded) {
  return { id, upgraded: !!upgraded };
}

export function effectiveCard(card) {
  const base = CARD_BY_ID[card.id];
  if (!card.upgraded) return base;
  return Object.assign({}, base, base.up || {});
}

export function cardCost(card) {
  return effectiveCard(card).cost;
}

// The words on the card, built from the same fields combat resolves.
export function cardText(card) {
  const c = effectiveCard(card);
  const parts = [];
  if (c.unplayable) return 'Unplayable.';
  if (c.damage) {
    let s = 'Deal ' + c.damage + ' damage';
    if (c.hits > 1) s += ' ×' + c.hits;
    if (c.target === 'all') s += ' to ALL enemies';
    if (c.burnBonus) s += ' (+' + c.burnBonus + ' if the enemy Burns)';
    parts.push(s + '.');
  }
  if (c.block) parts.push('Gain ' + c.block + ' Block.');
  if (c.draw) parts.push('Draw ' + c.draw + '.');
  if (c.burn) parts.push('Apply ' + c.burn + ' Burn' + (c.target === 'all' ? ' to ALL enemies' : '') + '.');
  if (c.weak) parts.push('Apply ' + c.weak + ' Weak' + (c.target === 'all' ? ' to ALL enemies' : '') + '.');
  if (c.vulnerable) parts.push('Apply ' + c.vulnerable + ' Vulnerable.');
  if (c.strength) parts.push('Gain ' + c.strength + ' Strength.');
  if (c.thorns) parts.push('Gain ' + c.thorns + ' Thorns.');
  if (c.heal) parts.push('Heal ' + c.heal + ' HP.');
  if (c.gold) parts.push('Gain ' + c.gold + ' Gold.');
  if (c.energy) parts.push('Gain ' + c.energy + ' Energy.');
  if (c.selfDamage) parts.push('Lose ' + c.selfDamage + ' HP.');
  if (c.power === 'ember-heart') parts.push('At turn start, apply 1 Burn to ALL enemies.');
  if (c.power === 'war-drums') parts.push('Gain ' + (c.strength || 1) + ' Strength.');
  if (c.power === 'thorn-mail') parts.push('Attackers take ' + (c.thorns || 3) + ' damage back.');
  if (c.power === 'adrenaline') parts.push('At turn start, gain 1 Energy.');
  if (c.power === 'ashen-aegis') parts.push('At turn start, gain 4 Block.');
  if (c.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function cardPrice(card) {
  const c = CARD_BY_ID[card.id];
  if (c.type === 'curse') return 0;
  const base = 40 + (c.cost >= 2 ? 15 : 0) + (c.type === 'power' ? 20 : 0);
  return base + ((c.id.charCodeAt(0) + c.id.length * 7) % 20);
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 4; i += 1) deck.push(makeCard('strike'));
  for (let i = 0; i < 4; i += 1) deck.push(makeCard('guard'));
  deck.push(makeCard('cinder-slash'));
  deck.push(makeCard('ward'));
  return deck;
}
