// Best runs and achievements: one save per difficulty is overkill here —
// a single record of bests (deepest act, most gold, wins) plus the
// unlocked achievements. localStorage, guarded.
const KEY = 'ashen-pact-save-v1';

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { best: { act: 0, gold: 0, wins: 0 }, achievements: [] };
    const data = JSON.parse(raw);
    return { best: data.best || { act: 0, gold: 0, wins: 0 }, achievements: data.achievements || [] };
  } catch {
    return { best: { act: 0, gold: 0, wins: 0 }, achievements: [] };
  }
}

export function storeSave(save) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage unavailable: the run still counts, it just is not kept.
  }
}

export function recordRun(save, result) {
  const best = save.best;
  if (result.act > best.act) best.act = result.act;
  if (result.gold > best.gold) best.gold = result.gold;
  if (result.win) best.wins += 1;
  for (const id of result.achievements) {
    if (save.achievements.indexOf(id) === -1) save.achievements.push(id);
  }
  storeSave(save);
  return save;
}

export const ACHIEVEMENTS = [
  { id: 'first-blood', name: 'First Blood', desc: 'Win your first combat.' },
  { id: 'act-1', name: 'Act I Clear', desc: 'Beat the Act I boss.' },
  { id: 'act-2', name: 'Act II Clear', desc: 'Beat the Act II boss.' },
  { id: 'victory', name: 'Pact Broken', desc: 'Beat the Pactkeeper and win the run.' },
  { id: 'flawless', name: 'Flawless', desc: 'Win a combat without taking damage.' },
  { id: 'elite', name: 'Elite Hunter', desc: 'Beat an elite.' },
  { id: 'big-deck', name: 'Deep Deck', desc: 'Hold 20 cards in one run.' },
  { id: 'relic-hoard', name: 'Relic Hoard', desc: 'Hold 6 relics at once.' },
  { id: 'rich', name: 'Rich', desc: 'Hold 200 gold at once.' },
  { id: 'close-call', name: 'Close Call', desc: 'Win a run with 10 HP or less.' },
  { id: 'card-shark', name: 'Card Shark', desc: 'Play 100 cards in one run.' },
  { id: 'daily', name: 'Daily Descent', desc: 'Win the daily run.' },
];
