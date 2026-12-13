// Potions: three one-use flasks, three slots. Used from combat or the map.
export const POTIONS = [
  { id: 'fire-flask', name: 'Fire Flask', art: '✦', color: '#ff9a3c', desc: 'Deal 12 damage to ALL enemies.', price: 40 },
  { id: 'healing-draught', name: 'Healing Draught', art: '✚', color: '#e84c8a', desc: 'Heal 20 HP.', price: 45 },
  { id: 'energy-tonic', name: 'Energy Tonic', art: '✚', color: '#a8e84c', desc: 'Gain 2 Energy this turn.', price: 35 },
];

export const POTION_BY_ID = {};
for (const p of POTIONS) POTION_BY_ID[p.id] = p;
