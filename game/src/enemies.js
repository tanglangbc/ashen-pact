// The bestiary: 12 enemies across 3 acts, each with a move list it cycles
// through. An enemy's next move is its intent, shown before it acts, so
// the player plans around it instead of guessing.
export const ENEMIES = [
  { id: 'cinder-imp', name: 'Cinder Imp', act: 1, hp: [22, 26], art: '✦', color: '#ff9a3c', moves: [
    { type: 'attack', damage: 5 },
    { type: 'attack-debuff', damage: 4, burn: 1 },
    { type: 'block', block: 6 },
  ] },
  { id: 'ash-hound', name: 'Ash Hound', act: 1, hp: [28, 32], art: '▲', color: '#e86a4c', moves: [
    { type: 'attack', damage: 7 },
    { type: 'attack', damage: 5, hits: 2 },
    { type: 'buff', strength: 2 },
  ] },
  { id: 'rusted-knight', name: 'Rusted Knight', act: 1, hp: [34, 38], art: '■', color: '#8a94a6', moves: [
    { type: 'attack', damage: 8 },
    { type: 'block', block: 10 },
    { type: 'attack-debuff', damage: 6, weak: 1 },
  ] },
  { id: 'furnace-golem', name: 'Furnace Golem', act: 1, elite: true, hp: [52, 58], art: '⬢', color: '#ff7a3c', moves: [
    { type: 'attack', damage: 12 },
    { type: 'attack-debuff', damage: 8, burn: 3 },
    { type: 'block-buff', block: 14, strength: 3 },
  ] },
  { id: 'duskwisp', name: 'Duskwisp', act: 2, hp: [32, 36], art: '◈', color: '#c05ce8', moves: [
    { type: 'attack', damage: 8 },
    { type: 'debuff', vulnerable: 2 },
    { type: 'attack-debuff', damage: 6, weak: 1 },
  ] },
  { id: 'thorn-witch', name: 'Thorn Witch', act: 2, hp: [40, 44], art: '❖', color: '#7ae84c', moves: [
    { type: 'attack-debuff', damage: 7, burn: 2 },
    { type: 'block', block: 12 },
    { type: 'attack', damage: 9 },
  ] },
  { id: 'grave-hound', name: 'Grave Hound', act: 2, hp: [40, 44], art: '▲', color: '#8a94a6', moves: [
    { type: 'attack', damage: 6, hits: 2 },
    { type: 'attack', damage: 10 },
    { type: 'buff', strength: 3 },
  ] },
  { id: 'the-collector', name: 'The Collector', act: 2, elite: true, hp: [66, 74], art: '◆', color: '#e8b64c', moves: [
    { type: 'attack', damage: 13 },
    { type: 'attack-debuff', damage: 9, vulnerable: 2 },
    { type: 'block', block: 16 },
  ] },
  { id: 'void-reaver', name: 'Void Reaver', act: 3, hp: [48, 54], art: '✖', color: '#9a8cff', moves: [
    { type: 'attack', damage: 10 },
    { type: 'attack', damage: 8, hits: 2 },
    { type: 'debuff', weak: 2, vulnerable: 2 },
  ] },
  { id: 'ashen-saint', name: 'Ashen Saint', act: 3, hp: [52, 58], art: '✚', color: '#f5f0e0', moves: [
    { type: 'attack-debuff', damage: 12, burn: 2 },
    { type: 'block', block: 12 },
    { type: 'heal', heal: 8 },
  ] },
  { id: 'hollow-king', name: 'Hollow King', act: 3, hp: [60, 66], art: '⬢', color: '#e8b64c', moves: [
    { type: 'attack', damage: 12 },
    { type: 'attack-debuff', damage: 10, weak: 2 },
    { type: 'block-buff', block: 20, strength: 2 },
  ] },
  { id: 'the-pactkeeper', name: 'The Pactkeeper', act: 3, boss: true, hp: [84, 90], art: '❖', color: '#ff5c5c', moves: [
    { type: 'attack', damage: 14 },
    { type: 'attack-debuff', damage: 11, burn: 4 },
    { type: 'block-buff', block: 22, strength: 3 },
    { type: 'attack', damage: 9, hits: 2 },
  ] },
];

export const ENEMY_BY_ID = {};
for (const e of ENEMIES) ENEMY_BY_ID[e.id] = e;

export function enemiesForAct(act, rng) {
  const pool = ENEMIES.filter((e) => e.act === act && !e.elite && !e.boss);
  return pool;
}

export function eliteForAct(act, rng) {
  return ENEMIES.find((e) => e.act === act && e.elite);
}

export function bossForAct(act, rng) {
  if (act === 3) return ENEMY_BY_ID['the-pactkeeper'];
  return ENEMIES.find((e) => e.act === act && e.elite);
}

// The words under an enemy: what it is about to do.
export function intentText(move) {
  if (!move) return '';
  if (move.type === 'attack') return move.hits > 1 ? move.damage + '×' + move.hits : String(move.damage);
  if (move.type === 'attack-debuff') {
    let s = String(move.damage);
    if (move.weak) s += ' · Weak ' + move.weak;
    if (move.vulnerable) s += ' · Vuln ' + move.vulnerable;
    if (move.burn) s += ' · Burn ' + move.burn;
    return s;
  }
  if (move.type === 'block') return 'Block ' + move.block;
  if (move.type === 'block-buff') return 'Block ' + move.block + ' · +' + move.strength + ' Str';
  if (move.type === 'buff') return '+' + move.strength + ' Str';
  if (move.type === 'debuff') {
    const parts = [];
    if (move.weak) parts.push('Weak ' + move.weak);
    if (move.vulnerable) parts.push('Vuln ' + move.vulnerable);
    if (move.burn) parts.push('Burn ' + move.burn);
    return parts.join(' · ');
  }
  if (move.type === 'heal') return 'Heal ' + move.heal;
  return '';
}

export function intentKind(move) {
  if (!move) return 'none';
  if (move.type === 'attack' || move.type === 'attack-debuff') return 'attack';
  if (move.type === 'block' || move.type === 'block-buff') return 'block';
  if (move.type === 'buff') return 'buff';
  if (move.type === 'debuff') return 'debuff';
  if (move.type === 'heal') return 'heal';
  return 'none';
}
