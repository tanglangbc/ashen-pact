// Rendering: canvas, every screen, and the card art. The renderer reads
// the run and never mutates it. It rebuilds `this.hit` each draw — the
// rectangles main.js uses to route clicks.
import { VIEW_W, VIEW_H, GAME_TITLE, GAME_SUBTITLE, GAME_TAGLINE } from './config.js';
import { CARD_BY_ID, effectiveCard, cardText, cardCost } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { POTION_BY_ID } from './potions.js';
import { nodeLabel } from './map.js';
import { intentText, intentKind } from './enemies.js';
import { ACHIEVEMENTS } from './save.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = (line + ' ' + word).trim();
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line.trim());
      line = word;
    } else {
      line = test;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hit = {};
  }

  draw(game) {
    const ctx = this.ctx;
    this.hit = {};
    ctx.fillStyle = '#0d0a08';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const screen = game.screen;
    if (screen === 'title') {
      this.drawTitle(game);
      return;
    }
    if (!game.run) return;
    if (screen === 'map') {
      this.drawTopBar(game);
      this.drawMap(game);
    } else if (screen === 'combat') {
      this.drawTopBar(game);
      this.drawCombat(game);
    } else if (screen === 'reward') {
      this.drawTopBar(game);
      this.drawReward(game);
    } else if (screen === 'shop') {
      this.drawTopBar(game);
      this.drawShop(game);
    } else if (screen === 'rest') {
      this.drawTopBar(game);
      this.drawRest(game);
    } else if (screen === 'event') {
      this.drawTopBar(game);
      this.drawEvent(game);
    } else if (screen === 'over') {
      this.drawTopBar(game);
      this.drawGameOver(game);
    } else if (screen === 'win') {
      this.drawVictory(game);
    }
    game.particles.draw(ctx);
  }

  drawTopBar(game) {
    const ctx = this.ctx;
    const run = game.run;
    ctx.fillStyle = 'rgba(12,9,7,0.92)';
    ctx.fillRect(0, 0, VIEW_W, 46);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(0, 46, VIEW_W, 2);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('ACT ' + run.act + ' / 3', 16, 24);
    // HP bar.
    ctx.fillStyle = '#3a2a22';
    ctx.fillRect(120, 14, 170, 18);
    ctx.fillStyle = '#e84c5c';
    ctx.fillRect(120, 14, 170 * (run.hp / run.maxHp), 18);
    ctx.fillStyle = '#f5f0e0';
    ctx.font = '13px sans-serif';
    ctx.fillText('HP ' + run.hp + '/' + run.maxHp, 126, 24);
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('◆ ' + run.gold, 310, 24);
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Deck ' + run.deck.length, 390, 24);
    // Relics.
    let rx = 480;
    ctx.font = '16px sans-serif';
    for (const id of run.relics) {
      const r = RELIC_BY_ID[id];
      ctx.fillStyle = r.color;
      ctx.fillText(r.art, rx, 24);
      rx += 24;
    }
    // Potions.
    let px = 900;
    for (const p of run.potions) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, 24, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0d0a08';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.art, px, 24);
      ctx.textAlign = 'left';
      px += 28;
    }
    ctx.fillStyle = '#8a94a6';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('M mute · Esc menu', VIEW_W - 16, 24);
    ctx.textAlign = 'left';
  }

  drawTitle(game) {
    const ctx = this.ctx;
    ctx.fillStyle = '#0d0a08';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 1;
    for (let x = 0; x < VIEW_W; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, VIEW_H);
      ctx.stroke();
    }
    for (let y = 0; y < VIEW_H; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 76px sans-serif';
    ctx.fillText(GAME_TITLE, VIEW_W / 2, 96);
    ctx.fillStyle = '#f5f0e0';
    ctx.font = '22px sans-serif';
    ctx.fillText(GAME_SUBTITLE, VIEW_W / 2, 148);
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '16px sans-serif';
    ctx.fillText(GAME_TAGLINE, VIEW_W / 2, 180);
    const specs = [
      ['28', 'cards to find'],
      ['12', 'enemies'],
      ['12', 'relics'],
      ['6', 'events'],
      ['3', 'acts · 1 boss'],
      ['∞', 'seeds · daily run'],
    ];
    const bw = 180;
    const bh = 64;
    const gap = 16;
    const total = specs.length * bw + (specs.length - 1) * gap;
    let sx = (VIEW_W - total) / 2;
    for (const [num, label] of specs) {
      ctx.fillStyle = '#171008';
      ctx.fillRect(sx, 220, bw, bh);
      ctx.strokeStyle = '#3a2a1a';
      ctx.strokeRect(sx, 220, bw, bh);
      ctx.fillStyle = '#e8b64c';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(num, sx + bw / 2, 244);
      ctx.fillStyle = '#c8c0a8';
      ctx.font = '13px sans-serif';
      ctx.fillText(label, sx + bw / 2, 270);
      sx += bw + gap;
    }
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('HOW A RUN GOES', 180, 330);
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '15px sans-serif';
    const lines = [
      'Pick a path through the map — fights, elites, rests, shops, events — and beat the boss.',
      'In combat, play cards for Energy, watch each enemy’s intent, and end the turn to let them act.',
      'After a fight, take a card, spend gold, rest, or draft a relic. Die, and the pact starts over.',
    ];
    let y = 358;
    for (const line of lines) {
      ctx.fillText('· ' + line, 180, y);
      y += 26;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8a94a6';
    ctx.font = '14px sans-serif';
    ctx.fillText('Click a card to play it · click an enemy to target · 1–5 play hand cards · Space ends turn · P use potion', VIEW_W / 2, 560);
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('ENTER or CLICK to begin — seed ' + game.seed + (game.daily ? ' · daily run' : ''), VIEW_W / 2, 600);
    ctx.fillStyle = '#8a94a6';
    ctx.font = '13px sans-serif';
    ctx.fillText('Best: act ' + game.save.best.act + ' · ' + game.save.best.wins + ' wins · Achievements ' + game.save.achievements.length + ' / ' + ACHIEVEMENTS.length, VIEW_W / 2, 632);
  }

  // One card, drawn at (x, y) with size w×h.
  drawCard(ctx, card, x, y, w, h, opts) {
    const o = opts || {};
    const c = effectiveCard(card);
    const hovered = !!o.hovered;
    const selected = !!o.selected;
    const dim = o.dim;
    ctx.save();
    if (dim) ctx.globalAlpha = 0.55;
    ctx.fillStyle = c.type === 'curse' ? '#1a1a1a' : '#1d150e';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = card.upgraded ? '#ffd24c' : selected ? '#ffd24c' : hovered ? '#e8b64c' : '#4a3822';
    ctx.lineWidth = selected || card.upgraded ? 3 : 1.5;
    ctx.stroke();
    // Cost.
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(x + 18, y + 18, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d0a08';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(c.cost), x + 18, y + 18);
    // Name.
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold ' + Math.max(12, Math.round(w / 11)) + 'px sans-serif';
    ctx.fillText(c.name, x + w / 2, y + 20);
    // Art band.
    ctx.fillStyle = c.color;
    ctx.globalAlpha = dim ? 0.55 * 0.25 : 0.25;
    ctx.fillRect(x + 6, y + 38, w - 12, h * 0.28);
    ctx.globalAlpha = dim ? 0.55 : 1;
    ctx.fillStyle = c.color;
    ctx.font = Math.round(h * 0.16) + 'px sans-serif';
    ctx.fillText(c.art, x + w / 2, y + 38 + h * 0.14);
    // Text.
    ctx.fillStyle = '#d8d0c0';
    ctx.font = Math.max(11, Math.round(w / 13)) + 'px sans-serif';
    const lines = wrapText(ctx, cardText(card), w - 16);
    let ty = y + 38 + h * 0.28 + 16;
    for (const line of lines) {
      ctx.fillText(line, x + w / 2, ty);
      ty += Math.max(13, Math.round(w / 12));
    }
    // Type footer.
    ctx.fillStyle = '#8a94a6';
    ctx.font = '11px sans-serif';
    const typeLabel = c.type === 'attack' ? 'Attack' : c.type === 'skill' ? 'Skill' : c.type === 'power' ? 'Power' : 'Curse';
    ctx.fillText(typeLabel + (card.upgraded ? ' · Upgraded' : ''), x + w / 2, y + h - 12);
    if (o.price !== undefined) {
      ctx.fillStyle = '#e8b64c';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('◆ ' + o.price, x + w / 2, y + h + 18);
    }
    ctx.restore();
  }

  drawMap(game) {
    const ctx = this.ctx;
    const run = game.run;
    const map = run.map;
    const colX = [300, 540, 780];
    const rowY = (row) => 640 - row * 56;
    // Edges.
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 2;
    for (const n of map.nodes) {
      if (!n.next) continue;
      for (const id of n.next) {
        const t = map.byId[id];
        if (!t) continue;
        ctx.beginPath();
        ctx.moveTo(colX[n.col], rowY(n.row));
        ctx.lineTo(colX[t.col], rowY(t.row));
        ctx.stroke();
      }
    }
    // Nodes.
    this.hit.nodes = [];
    const nextIds = run.nextNodes().map((n) => n.id);
    for (const n of map.nodes) {
      if (n.type === 'start') continue;
      const x = colX[n.col];
      const y = rowY(n.row);
      const visited = run.visited.indexOf(n.id) !== -1;
      const current = run.currentNodeId === n.id;
      const available = nextIds.indexOf(n.id) !== -1;
      const color = n.type === 'elite' ? '#ff7a3c' : n.type === 'boss' ? '#ff5c5c' : n.type === 'rest' ? '#4cc3e8' : n.type === 'shop' ? '#e8b64c' : n.type === 'event' ? '#c05ce8' : '#a8e84c';
      ctx.fillStyle = visited ? '#2a2016' : '#171008';
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = current ? '#ffd24c' : available ? '#e8b64c' : color;
      ctx.lineWidth = current || available ? 3 : 1.5;
      ctx.stroke();
      ctx.fillStyle = available ? '#ffd24c' : color;
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyph = n.type === 'elite' ? '!' : n.type === 'boss' ? '☠' : n.type === 'rest' ? '✚' : n.type === 'shop' ? '◆' : n.type === 'event' ? '?' : '⚔';
      ctx.fillText(glyph, x, y);
      ctx.fillStyle = '#c8c0a8';
      ctx.font = '11px sans-serif';
      ctx.fillText(nodeLabel(n.type), x, y + 34);
      this.hit.nodes.push({ id: n.id, x: x - 24, y: y - 24, w: 48, h: 48, available });
    }
    // Right panel.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('THE SPIRE — ACT ' + run.act, 940, 90);
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '14px sans-serif';
    const legend = [
      ['⚔', 'Fight', '#a8e84c'],
      ['!', 'Elite — relic reward', '#ff7a3c'],
      ['✚', 'Rest — heal or upgrade', '#4cc3e8'],
      ['◆', 'Shop — spend gold', '#e8b64c'],
      ['?', 'Event — a choice', '#c05ce8'],
      ['☠', 'Boss — end of the act', '#ff5c5c'],
    ];
    let ly = 120;
    for (const [glyph, label, color] of legend) {
      ctx.fillStyle = color;
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(glyph, 940, ly);
      ctx.fillStyle = '#c8c0a8';
      ctx.font = '14px sans-serif';
      ctx.fillText(label, 965, ly);
      ly += 28;
    }
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Deck — ' + run.deck.length + ' cards', 940, ly + 16);
    const counts = {};
    for (const c of run.deck) counts[c.id] = (counts[c.id] || 0) + 1;
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '13px sans-serif';
    let cy = ly + 42;
    const names = Object.keys(counts).sort();
    for (const id of names) {
      const def = CARD_BY_ID[id];
      ctx.fillText(def.name + ' ×' + counts[id] + (run.deck.find((c) => c.id === id && c.upgraded) ? ' +' : ''), 940, cy);
      cy += 20;
      if (cy > 640) break;
    }
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Click a glowing node to travel', 540, 690);
    ctx.textAlign = 'left';
  }

  drawCombat(game) {
    const ctx = this.ctx;
    const run = game.run;
    const c = run.combat;
    if (!c) return;
    const living = c.livingEnemies();
    // Enemies.
    this.hit.enemies = [];
    const ew = 190;
    const eh = 200;
    const gap = 40;
    const total = living.length * ew + (living.length - 1) * gap;
    let ex = (VIEW_W - total) / 2;
    const ey = 130;
    const enemyPos = [];
    living.forEach((e, i) => {
      const x = ex + i * (ew + gap);
      enemyPos.push({ e, x, y: ey });
      // Intent chip above.
      const kind = intentKind(e.intent);
      const chipColor = kind === 'attack' ? '#e84c5c' : kind === 'block' ? '#4cc3e8' : kind === 'buff' ? '#e8b64c' : kind === 'debuff' ? '#c05ce8' : '#a8e84c';
      ctx.fillStyle = chipColor;
      roundRect(ctx, x + 20, 92, ew - 40, 28, 6);
      ctx.fill();
      ctx.fillStyle = '#0d0a08';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(intentText(e.intent), x + ew / 2, 106);
      // Body.
      ctx.fillStyle = '#1d150e';
      roundRect(ctx, x, ey, ew, eh, 10);
      ctx.fill();
      ctx.strokeStyle = '#4a3822';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = e.def.color;
      ctx.font = '44px sans-serif';
      ctx.fillText(e.def.art, x + ew / 2, ey + 62);
      ctx.fillStyle = '#f5f0e0';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(e.def.name, x + ew / 2, ey + 112);
      // HP bar.
      ctx.fillStyle = '#3a2a22';
      ctx.fillRect(x + 16, ey + 132, ew - 32, 14);
      ctx.fillStyle = '#e84c5c';
      ctx.fillRect(x + 16, ey + 132, (ew - 32) * (e.hp / e.maxHp), 14);
      ctx.fillStyle = '#f5f0e0';
      ctx.font = '12px sans-serif';
      ctx.fillText(e.hp + ' / ' + e.maxHp, x + ew / 2, ey + 139);
      // Block + statuses.
      let sy = ey + 166;
      ctx.textAlign = 'left';
      if (e.block > 0) {
        ctx.fillStyle = '#4cc3e8';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('🛡 ' + e.block, x + 16, sy);
      }
      const statuses = [];
      if (e.burn > 0) statuses.push('Burn ' + e.burn);
      if (e.weak > 0) statuses.push('Weak ' + e.weak);
      if (e.vulnerable > 0) statuses.push('Vuln ' + e.vulnerable);
      if (e.strength > 0) statuses.push('Str +' + e.strength);
      ctx.fillStyle = '#ffb04c';
      ctx.font = '12px sans-serif';
      ctx.fillText(statuses.join(' · '), x + 16 + (e.block > 0 ? 52 : 0), sy);
      ctx.textAlign = 'center';
      if (e.def.elite || e.def.boss) {
        ctx.fillStyle = e.def.boss ? '#ff5c5c' : '#ff7a3c';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(e.def.boss ? 'BOSS' : 'ELITE', x + ew / 2, ey + 188);
      }
      this.hit.enemies.push({ index: i, x, y: ey, w: ew, h: eh, enemy: e });
    });
    // Combat log.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8a94a6';
    ctx.font = '13px sans-serif';
    let ly = 80;
    for (const line of c.log) {
      ctx.fillStyle = line.color;
      ctx.fillText(line.text, 30, ly);
      ly += 18;
    }
    // Player panel.
    const px = 30;
    const py = 400;
    ctx.fillStyle = '#171008';
    roundRect(ctx, px, py, 250, 150, 10);
    ctx.fill();
    ctx.strokeStyle = '#4a3822';
    ctx.stroke();
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('YOU — the Pactbound', px + 14, py + 22);
    ctx.fillStyle = '#3a2a22';
    ctx.fillRect(px + 14, py + 36, 222, 14);
    ctx.fillStyle = '#e84c5c';
    ctx.fillRect(px + 14, py + 36, 222 * (c.player.hp / c.player.maxHp), 14);
    ctx.fillStyle = '#f5f0e0';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.player.hp + ' / ' + c.player.maxHp, px + 125, py + 43);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('⬢ ' + c.player.energy + ' / ' + c.player.maxEnergy, px + 14, py + 82);
    ctx.fillStyle = '#4cc3e8';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Block ' + c.player.block, px + 130, py + 78);
    const pstats = [];
    if (c.player.strength > 0) pstats.push('Str +' + c.player.strength);
    if (c.player.thorns > 0) pstats.push('Thorns ' + c.player.thorns);
    if (c.player.weak > 0) pstats.push('Weak ' + c.player.weak);
    if (c.player.vulnerable > 0) pstats.push('Vuln ' + c.player.vulnerable);
    ctx.fillStyle = '#ffb04c';
    ctx.font = '13px sans-serif';
    ctx.fillText(pstats.join(' · '), px + 14, py + 108);
    if (c.powers.length > 0) {
      ctx.fillStyle = '#e8b64c';
      ctx.font = '13px sans-serif';
      ctx.fillText('Powers: ' + c.powers.map((p) => p.id).join(', '), px + 14, py + 132);
    }
    // Piles.
    ctx.fillStyle = '#171008';
    roundRect(ctx, 1150, 400, 100, 60, 8);
    ctx.fill();
    ctx.strokeStyle = '#4a3822';
    ctx.stroke();
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Draw ' + c.drawPile.length, 1200, 424);
    ctx.fillText('Discard ' + c.discardPile.length, 1200, 446);
    // Potions (clickable).
    this.hit.potions = [];
    run.potions.forEach((p, i) => {
      const x = 1050 + i * 40;
      const y = 420;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0d0a08';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(p.art, x, y);
      this.hit.potions.push({ index: i, x: x - 16, y: y - 16, w: 32, h: 32 });
    });
    // End turn button.
    this.hit.buttons = [];
    ctx.fillStyle = c.phase === 'player' ? '#e8b64c' : '#4a3822';
    roundRect(ctx, 1010, 640, 240, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#0d0a08';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(c.phase === 'player' ? 'END TURN  (Space)' : '…', 1130, 665);
    this.hit.buttons.push({ id: 'end-turn', x: 1010, y: 640, w: 240, h: 48 });
    // Hand.
    this.hit.handCards = [];
    const hand = c.hand;
    const cw = 140;
    const ch = 200;
    const hgap = 8;
    const htotal = hand.length * cw + (hand.length - 1) * hgap;
    let hx = (VIEW_W - htotal) / 2;
    const hy = 500;
    hand.forEach((card, i) => {
      const hovered = game.hoverHand === i;
      const selected = game.selectedHand === i;
      const y = hovered ? hy - 30 : hy;
      const afford = cardCost(card) <= c.player.energy;
      this.drawCard(ctx, card, hx, y, cw, ch, { hovered, selected, dim: !afford && c.phase === 'player' });
      this.hit.handCards.push({ index: i, x: hx, y, w: cw, h: ch, card });
      hx += cw + hgap;
    });
    if (game.selectedHand !== null && game.selectedHand !== undefined) {
      ctx.fillStyle = '#ffd24c';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Choose a target — click an enemy, or Esc to cancel', VIEW_W / 2, 480);
    }
    ctx.textAlign = 'left';
  }

  drawReward(game) {
    const ctx = this.ctx;
    const run = game.run;
    const r = run.reward;
    if (!r) return;
    this.panel(180, 70, 920, 580, 'SPOILS OF BATTLE');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('◆ +' + r.gold + ' Gold', VIEW_W / 2, 150);
    if (r.relic) {
      const relic = RELIC_BY_ID[r.relic];
      ctx.fillStyle = relic.color;
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('Relic: ' + relic.name + ' — ' + relic.desc, VIEW_W / 2, 178);
    }
    if (r.potion) {
      const potion = POTION_BY_ID[r.potion];
      ctx.fillStyle = potion.color;
      ctx.font = '15px sans-serif';
      ctx.fillText('Potion: ' + potion.name + ' — ' + potion.desc, VIEW_W / 2, 202);
    }
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Choose a card for your deck', VIEW_W / 2, 240);
    this.hit.rewardCards = [];
    const cw = 150;
    const ch = 200;
    const gap = 24;
    const total = r.cards.length * cw + (r.cards.length - 1) * gap;
    let cx = (VIEW_W - total) / 2;
    r.cards.forEach((card, i) => {
      this.drawCard(ctx, card, cx, 260, cw, ch, { hovered: game.hoverReward === i });
      this.hit.rewardCards.push({ index: i, x: cx, y: 260, w: cw, h: ch });
      cx += cw + gap;
    });
    this.hit.buttons = [];
    ctx.fillStyle = '#3a2a1a';
    roundRect(ctx, VIEW_W / 2 - 90, 520, 180, 44, 8);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.stroke();
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Skip — take no card', VIEW_W / 2, 542);
    this.hit.buttons.push({ id: 'skip-reward', x: VIEW_W / 2 - 90, y: 520, w: 180, h: 44 });
    ctx.fillStyle = '#8a94a6';
    ctx.font = '14px sans-serif';
    ctx.fillText('Click a card to add it to your deck', VIEW_W / 2, 600);
    ctx.textAlign = 'left';
  }

  drawShop(game) {
    const ctx = this.ctx;
    const run = game.run;
    const shop = run.shop;
    if (!shop) return;
    this.panel(60, 70, 1160, 580, 'SHOP — ' + run.gold + ' GOLD');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Cards', VIEW_W / 2, 150);
    this.hit.shopCards = [];
    const cw = 140;
    const ch = 190;
    const gap = 20;
    const total = shop.cards.length * cw + (shop.cards.length - 1) * gap;
    let cx = (VIEW_W - total) / 2;
    shop.cards.forEach((item, i) => {
      const bought = shop.bought.indexOf('card' + i) !== -1;
      const afford = run.gold >= item.price;
      this.drawCard(ctx, item.card, cx, 165, cw, ch, { dim: bought || !afford, price: bought ? undefined : item.price });
      if (bought) {
        ctx.fillStyle = '#8a94a6';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('SOLD', cx + cw / 2, 260);
      }
      this.hit.shopCards.push({ index: i, x: cx, y: 165, w: cw, h: ch });
      cx += cw + gap;
    });
    // Relic + potion.
    this.hit.shopRelic = null;
    this.hit.shopPotion = null;
    let bx = 240;
    if (shop.relic) {
      const relic = RELIC_BY_ID[shop.relic.id];
      const bought = shop.bought.indexOf('relic') !== -1;
      ctx.fillStyle = '#171008';
      roundRect(ctx, bx, 400, 360, 90, 8);
      ctx.fill();
      ctx.strokeStyle = bought ? '#4a3822' : '#e8b64c';
      ctx.stroke();
      ctx.fillStyle = relic.color;
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(relic.art + '  ' + relic.name, bx + 180, 432);
      ctx.fillStyle = '#c8c0a8';
      ctx.font = '13px sans-serif';
      ctx.fillText(relic.desc, bx + 180, 458);
      ctx.fillStyle = '#e8b64c';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(bought ? 'SOLD' : '◆ ' + shop.relic.price, bx + 180, 480);
      this.hit.shopRelic = { x: bx, y: 400, w: 360, h: 90 };
      bx += 400;
    }
    if (shop.potion) {
      const potion = POTION_BY_ID[shop.potion.id];
      const bought = shop.bought.indexOf('potion') !== -1;
      ctx.fillStyle = '#171008';
      roundRect(ctx, bx, 400, 360, 90, 8);
      ctx.fill();
      ctx.strokeStyle = bought ? '#4a3822' : '#e8b64c';
      ctx.stroke();
      ctx.fillStyle = potion.color;
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(potion.art + '  ' + potion.name, bx + 180, 432);
      ctx.fillStyle = '#c8c0a8';
      ctx.font = '13px sans-serif';
      ctx.fillText(potion.desc, bx + 180, 458);
      ctx.fillStyle = '#e8b64c';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(bought ? 'SOLD' : '◆ ' + shop.potion.price, bx + 180, 480);
      this.hit.shopPotion = { x: bx, y: 400, w: 360, h: 90 };
    }
    // Deck strip + removal.
    ctx.fillStyle = '#f5f0e0';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Your deck — click a card to remove it (' + shop.removalPrice + ' Gold, once)', VIEW_W / 2, 520);
    this.hit.deckStrip = [];
    const dw = 56;
    const dh = 76;
    const dtotal = Math.min(run.deck.length, 14) * (dw + 4);
    let dx = (VIEW_W - dtotal) / 2;
    run.deck.slice(0, 14).forEach((card, i) => {
      const def = CARD_BY_ID[card.id];
      ctx.fillStyle = '#171008';
      roundRect(ctx, dx, 534, dw, dh, 6);
      ctx.fill();
      ctx.strokeStyle = '#4a3822';
      ctx.stroke();
      ctx.fillStyle = def.color;
      ctx.font = '16px sans-serif';
      ctx.fillText(def.art, dx + dw / 2, 560);
      ctx.fillStyle = '#c8c0a8';
      ctx.font = '9px sans-serif';
      const lines = wrapText(ctx, def.name, dw - 6);
      ctx.fillText(lines[0] || '', dx + dw / 2, 584);
      if (lines[1]) ctx.fillText(lines[1], dx + dw / 2, 596);
      this.hit.deckStrip.push({ index: i, x: dx, y: 534, w: dw, h: dh });
      dx += dw + 4;
    });
    this.hit.buttons = [];
    ctx.fillStyle = '#3a2a1a';
    roundRect(ctx, VIEW_W / 2 - 90, 620, 180, 44, 8);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Leave the shop', VIEW_W / 2, 642);
    this.hit.buttons.push({ id: 'leave-shop', x: VIEW_W / 2 - 90, y: 620, w: 180, h: 44 });
    ctx.textAlign = 'left';
  }

  drawRest(game) {
    const ctx = this.ctx;
    const run = game.run;
    this.panel(180, 70, 920, 580, 'REST — A QUIET ROOM');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '15px sans-serif';
    ctx.fillText('HP ' + run.hp + ' / ' + run.maxHp + ' — rest once, then move on.', VIEW_W / 2, 150);
    this.hit.buttons = [];
    ctx.fillStyle = '#171008';
    roundRect(ctx, 300, 180, 300, 100, 10);
    ctx.fill();
    ctx.strokeStyle = '#4cc3e8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#4cc3e8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('✚  Rest', 450, 222);
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Heal 30% of max HP', 450, 250);
    this.hit.buttons.push({ id: 'rest-heal', x: 300, y: 180, w: 300, h: 100 });
    ctx.fillStyle = '#171008';
    roundRect(ctx, 680, 180, 300, 100, 10);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('⬢  Upgrade', 830, 222);
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Sharpen one card', 830, 250);
    this.hit.buttons.push({ id: 'rest-upgrade', x: 680, y: 180, w: 300, h: 100 });
    if (game.restMode === 'upgrade') {
      ctx.fillStyle = '#f5f0e0';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('Click a card to upgrade it', VIEW_W / 2, 320);
      this.hit.restDeck = [];
      const dw = 86;
      const dh = 116;
      const perRow = 9;
      run.deck.forEach((card, i) => {
        const row = Math.floor(i / perRow);
        const col = i % perRow;
        const x = 220 + col * (dw + 10);
        const y = 340 + row * (dh + 10);
        this.drawCard(ctx, card, x, y, dw, dh, { dim: card.upgraded });
        this.hit.restDeck.push({ index: i, x, y, w: dw, h: dh });
      });
    }
    ctx.textAlign = 'left';
  }

  drawEvent(game) {
    const ctx = this.ctx;
    const run = game.run;
    const ev = run.event;
    if (!ev) return;
    this.panel(240, 90, 800, 540, ev.title);
    ctx.textAlign = 'center';
    ctx.fillStyle = ev.color;
    ctx.font = '44px sans-serif';
    ctx.fillText(ev.art, VIEW_W / 2, 190);
    ctx.fillStyle = '#d8d0c0';
    ctx.font = '16px sans-serif';
    const lines = wrapText(ctx, ev.text, 680);
    let ty = 240;
    for (const line of lines) {
      ctx.fillText(line, VIEW_W / 2, ty);
      ty += 24;
    }
    this.hit.buttons = [];
    let by = ty + 30;
    ev.choices.forEach((choice, i) => {
      ctx.fillStyle = '#171008';
      roundRect(ctx, 340, by, 600, 64, 8);
      ctx.fill();
      ctx.strokeStyle = '#e8b64c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#f5f0e0';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(choice.label, VIEW_W / 2, by + 24);
      ctx.fillStyle = '#8a94a6';
      ctx.font = '13px sans-serif';
      ctx.fillText(choice.desc, VIEW_W / 2, by + 46);
      this.hit.buttons.push({ id: 'event-' + i, x: 340, y: by, w: 600, h: 64 });
      by += 76;
    });
    if (run.eventResult) {
      ctx.fillStyle = '#ffd24c';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(run.eventResult, VIEW_W / 2, by + 10);
      ctx.fillStyle = '#3a2a1a';
      roundRect(ctx, VIEW_W / 2 - 90, by + 30, 180, 44, 8);
      ctx.fill();
      ctx.strokeStyle = '#e8b64c';
      ctx.stroke();
      ctx.fillStyle = '#f5f0e0';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('Continue', VIEW_W / 2, by + 52);
      this.hit.buttons.push({ id: 'event-continue', x: VIEW_W / 2 - 90, y: by + 30, w: 180, h: 44 });
    }
    ctx.textAlign = 'left';
  }

  drawGameOver(game) {
    const ctx = this.ctx;
    const run = game.run;
    this.panel(VIEW_W / 2 - 300, 130, 600, 420, 'THE PACT CLAIMS YOU');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c8c0a8';
    ctx.font = '16px sans-serif';
    const rows = [
      ['Act reached', 'Act ' + run.act + ' / 3'],
      ['Combats won', String(run.stats.combats)],
      ['Elites beaten', String(run.stats.elites)],
      ['Gold earned', '◆ ' + run.stats.goldEarned],
      ['Cards played', String(run.stats.cardsPlayed)],
      ['Deck size', String(run.deck.length) + ' cards'],
    ];
    let ry = 240;
    for (const [label, value] of rows) {
      ctx.fillStyle = '#c8c0a8';
      ctx.textAlign = 'left';
      ctx.fillText(label, VIEW_W / 2 - 240, ry);
      ctx.fillStyle = '#f5f0e0';
      ctx.textAlign = 'right';
      ctx.fillText(value, VIEW_W / 2 + 240, ry);
      ctx.textAlign = 'center';
      ry += 34;
    }
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('ENTER — try another descent', VIEW_W / 2, 480);
    ctx.textAlign = 'left';
  }

  drawVictory(game) {
    const ctx = this.ctx;
    const run = game.run;
    this.panel(VIEW_W / 2 - 340, 110, 680, 480, 'THE PACT IS BROKEN');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd24c';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('The Pactkeeper falls. You walk out of the spire.', VIEW_W / 2, 180);
    const rows = [
      ['Final HP', run.hp + ' / ' + run.maxHp],
      ['Combats won', String(run.stats.combats)],
      ['Elites beaten', String(run.stats.elites)],
      ['Gold earned', '◆ ' + run.stats.goldEarned],
      ['Cards played', String(run.stats.cardsPlayed)],
      ['Turns fought', String(run.stats.turns)],
      ['Relics held', run.relics.map((id) => RELIC_BY_ID[id].name).join(', ') || 'none'],
      ['Achievements', game.save.achievements.length + ' / ' + ACHIEVEMENTS.length],
    ];
    ctx.textAlign = 'left';
    let ry = 220;
    for (const [label, value] of rows) {
      ctx.fillStyle = '#c8c0a8';
      ctx.font = '15px sans-serif';
      ctx.fillText(label, VIEW_W / 2 - 280, ry);
      ctx.fillStyle = '#f5f0e0';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'right';
      const v = value.length > 44 ? value.slice(0, 44) + '…' : value;
      ctx.fillText(v, VIEW_W / 2 + 280, ry);
      ctx.textAlign = 'left';
      ry += 32;
    }
    ctx.fillStyle = '#8a94a6';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ENTER — new run', VIEW_W / 2, 540);
    ctx.textAlign = 'left';
  }

  panel(x, y, w, h, title) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(13,10,8,0.96)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    if (title) {
      ctx.fillStyle = '#e8b64c';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, x + w / 2, y + 30);
    }
  }
}
