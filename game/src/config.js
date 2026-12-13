// ASHEN PACT — configuration: canvas, run rules, acts and map shape.
// Everything the game balances on lives here.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const STEP = 1 / 60;
export const HAND_SIZE = 5;
export const BASE_ENERGY = 3;
export const BASE_HP = 80;
export const START_GOLD = 50;
export const ACTS = 3;
export const MAP_ROWS = 9;
export const MAP_COLS = 3;

// Screens.
export const SCREEN_TITLE = 'title';
export const SCREEN_MAP = 'map';
export const SCREEN_COMBAT = 'combat';
export const SCREEN_REWARD = 'reward';
export const SCREEN_SHOP = 'shop';
export const SCREEN_REST = 'rest';
export const SCREEN_EVENT = 'event';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

// Node types on the map.
export const NODE_COMBAT = 'combat';
export const NODE_ELITE = 'elite';
export const NODE_REST = 'rest';
export const NODE_SHOP = 'shop';
export const NODE_EVENT = 'event';
export const NODE_BOSS = 'boss';

// Map rows, by act row index (1-based). Each row lists the node types
// its three columns may hold; the generator picks one per column.
export const MAP_ROW_TYPES = [
  [NODE_COMBAT, NODE_COMBAT, NODE_COMBAT],
  [NODE_COMBAT, NODE_EVENT, NODE_COMBAT],
  [NODE_COMBAT, NODE_ELITE, NODE_COMBAT],
  [NODE_COMBAT, NODE_COMBAT, NODE_EVENT],
  [NODE_REST, NODE_REST, NODE_REST],
  [NODE_COMBAT, NODE_ELITE, NODE_COMBAT],
  [NODE_SHOP, NODE_SHOP, NODE_SHOP],
  [NODE_COMBAT, NODE_EVENT, NODE_COMBAT],
  [NODE_COMBAT, NODE_COMBAT, NODE_COMBAT],
];

export const GAME_TITLE = 'ASHEN PACT';
export const GAME_SUBTITLE = 'A Deckbuilder’s Descent';
export const GAME_TAGLINE = 'Three acts. One spire. A deck that learns to kill.';
