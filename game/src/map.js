// The map: 9 rows of 3 nodes per act, then a boss. Every node connects
// to one or two nodes in the next row; the generator guarantees every
// node has a way forward and every node can be reached.
import { MAP_ROWS, MAP_COLS, MAP_ROW_TYPES, NODE_BOSS, NODE_COMBAT, NODE_ELITE } from './config.js';
import { rngChance, rngPick } from './random.js';

export function generateMap(act, rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r += 1) {
    const row = [];
    for (let c = 0; c < MAP_COLS; c += 1) {
      row.push({
        id: 'a' + act + 'r' + (r + 1) + 'c' + c,
        act, row: r + 1, col: c,
        // Act 3 has no elite enemy (its boss is the Pactkeeper), so its
        // elite rows become ordinary fights.
        type: act === 3 && MAP_ROW_TYPES[r][c] === NODE_ELITE ? NODE_COMBAT : MAP_ROW_TYPES[r][c],
        next: [],
      });
    }
    rows.push(row);
  }
  // Start node: row 0, middle column, connected to all of row 1.
  const start = { id: 'a' + act + 'start', act, row: 0, col: 1, type: 'start', next: rows[0].map((n) => n.id) };
  // Edges between rows.
  for (let r = 0; r < MAP_ROWS - 1; r += 1) {
    for (const node of rows[r]) {
      const targets = [];
      for (let dc = -1; dc <= 1; dc += 1) {
        const nc = node.col + dc;
        if (nc < 0 || nc >= MAP_COLS) continue;
        if (dc !== 0 && !rngChance(rng, 0.7)) continue;
        targets.push(rows[r + 1][nc]);
      }
      if (targets.length === 0) targets.push(rows[r + 1][node.col]);
      node.next = targets.map((t) => t.id);
    }
    // Every node in the next row needs at least one incoming edge.
    for (const next of rows[r + 1]) {
      const incoming = rows[r].some((n) => n.next.indexOf(next.id) !== -1);
      if (!incoming) {
        const nearest = rows[r].reduce((best, n) => (Math.abs(n.col - next.col) < Math.abs(best.col - next.col) ? n : best), rows[r][0]);
        nearest.next.push(next.id);
      }
    }
  }
  const boss = { id: 'a' + act + 'boss', act, row: MAP_ROWS + 1, col: 1, type: NODE_BOSS, next: [] };
  for (const node of rows[MAP_ROWS - 1]) node.next.push(boss.id);
  const all = [start];
  for (const row of rows) all.push(...row);
  all.push(boss);
  const byId = {};
  for (const n of all) byId[n.id] = n;
  return { act, start: start.id, boss: boss.id, nodes: all, byId, rows };
}

export function nodeById(map, id) {
  return map.byId[id];
}

// Nodes the player may move to from `fromId`.
export function availableNext(map, fromId) {
  const from = map.byId[fromId];
  if (!from) return [];
  return from.next.map((id) => map.byId[id]);
}

// A short label for the map legend and the node tooltip.
export function nodeLabel(type) {
  if (type === 'combat') return 'Fight';
  if (type === 'elite') return 'Elite';
  if (type === 'rest') return 'Rest';
  if (type === 'shop') return 'Shop';
  if (type === 'event') return 'Event';
  if (type === 'boss') return 'Boss';
  return 'Start';
}

export function pickEvent(rng) {
  return rngPick(rng, [0, 1, 2, 3, 4, 5]);
}
