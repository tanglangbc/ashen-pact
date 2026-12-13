// Staged screenshots: a deterministic combat bot that plays the run for
// real until the named scene is reached, then stops. If a run dies on the
// way it retries with the next seed.
import { effectiveCard, cardCost } from './cards.js';
import { Run } from './run.js';

// One player turn: play every playable card, attacks first on the
// weakest enemy, then end the turn. Block first when a big hit is
// coming, and drink when hurt — the way a careful player would.
export function botPlayTurn(combat) {
  if (combat.phase === 'player') {
    const healIdx = combat.run.potions.findIndex((p) => p.id === 'healing-draught');
    if (combat.player.hp <= 30 && healIdx >= 0) combat.usePotion(healIdx);
    const flaskIdx = combat.run.potions.findIndex((p) => p.id === 'fire-flask');
    if (combat.turn === 1 && flaskIdx >= 0 && combat.livingEnemies().length >= 2) combat.usePotion(flaskIdx);
  }
  let guard = 0;
  while (combat.phase === 'player' && guard < 60) {
    guard += 1;
    let incoming = 0;
    for (const e of combat.livingEnemies()) {
      const m = e.intent;
      if (m && (m.type === 'attack' || m.type === 'attack-debuff')) {
        incoming += m.damage * (m.hits || 1);
      }
    }
    const playable = (i) => {
      const c = effectiveCard(combat.hand[i]);
      return !c.unplayable && cardCost(combat.hand[i]) <= combat.player.energy;
    };
    const isBlock = (i) => {
      const c = effectiveCard(combat.hand[i]);
      return c.type === 'skill' && (c.block || 0) > 0;
    };
    const isAttack = (i) => effectiveCard(combat.hand[i]).type === 'attack';
    let idx = -1;
    if (incoming >= 9) {
      for (let i = 0; i < combat.hand.length; i += 1) {
        if (playable(i) && isBlock(i)) { idx = i; break; }
      }
    }
    if (idx === -1) {
      for (let i = 0; i < combat.hand.length; i += 1) {
        if (playable(i) && isAttack(i)) { idx = i; break; }
      }
    }
    if (idx === -1) {
      for (let i = 0; i < combat.hand.length; i += 1) {
        if (playable(i)) { idx = i; break; }
      }
    }
    if (idx === -1) break;
    const living = combat.livingEnemies();
    let ti = 0;
    for (let j = 1; j < living.length; j += 1) {
      if (living[j].hp < living[ti].hp) ti = j;
    }
    combat.playCard(idx, ti);
  }
  if (combat.phase === 'player') combat.endTurn();
}

export function botWinCombat(combat, maxTurns) {
  for (let t = 0; t < (maxTurns || 40); t += 1) {
    if (combat.phase === 'won') return true;
    if (combat.phase === 'lost') return false;
    botPlayTurn(combat);
  }
  return combat.phase === 'won';
}

function newRun(game, seedOffset) {
  const run = new Run(game.seed + seedOffset, { daily: game.daily, achievements: game.save.achievements });
  game.run = run;
  return run;
}

function botFirstCombats(game, count) {
  const run = game.run;
  for (let n = 0; n < count; n += 1) {
    const next = run.nextNodes().filter((node) => node.type === 'combat');
    if (next.length === 0) return false;
    const dest = run.enterNode(next[0].id);
    if (dest !== 'combat' || !run.combat) return false;
    if (!botWinCombat(run.combat)) return false;
    run.resolveCombatWin();
    run.takeRewardCard(0);
  }
  return true;
}

export function stageShot(game, name) {
  if (name === 'title') {
    game.screen = 'title';
    return true;
  }
  if (name === 'combat') {
    for (let k = 0; k < 6; k += 1) {
      const run = newRun(game, k * 131);
      const next = run.nextNodes().filter((node) => node.type === 'combat');
      if (next.length === 0) continue;
      if (run.enterNode(next[0].id) !== 'combat') continue;
      const combat = run.combat;
      let ok = false;
      for (let t = 0; t < 30; t += 1) {
        if (combat.phase === 'won' || combat.phase === 'lost') break;
        if (combat.turn >= 2 && combat.hand.length >= 4 && combat.livingEnemies().some((e) => e.hp < e.maxHp)) {
          ok = true;
          break;
        }
        botPlayTurn(combat);
      }
      if (ok && combat.phase === 'player') {
        game.screen = 'combat';
        game.hpAtCombatStart = run.hp;
        return true;
      }
    }
    return false;
  }
  if (name === 'map') {
    for (let k = 0; k < 6; k += 1) {
      const run = newRun(game, k * 131);
      if (!botFirstCombats(game, 2)) continue;
      game.screen = 'map';
      return true;
    }
    return false;
  }
  if (name === 'reward') {
    for (let k = 0; k < 6; k += 1) {
      const run = newRun(game, k * 131);
      const next = run.nextNodes().filter((node) => node.type === 'combat');
      if (next.length === 0) continue;
      if (run.enterNode(next[0].id) !== 'combat') continue;
      if (!botWinCombat(run.combat)) continue;
      run.resolveCombatWin();
      game.screen = 'reward';
      return true;
    }
    return false;
  }
  return false;
}
