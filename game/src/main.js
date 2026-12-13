// ASHEN PACT bootstrap: screens, run lifecycle, input wiring and the
// ?shot= staging hook the screenshot driver uses.
import { VIEW_W, VIEW_H, STEP } from './config.js';
import { hashSeed } from './random.js';
import { Run } from './run.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { AudioBank } from './audio.js';
import { Particles } from './particles.js';
import { loadSave, recordRun, ACHIEVEMENTS } from './save.js';
import { EV_PLAY, EV_HIT, EV_BLOCK, EV_DRAW, EV_WIN, EV_LOSE, EV_GOLD, EV_POTION, EV_HEAL } from './combat.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);

function inRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.particles = new Particles();
    this.audio = new AudioBank();
    this.save = loadSave();
    this.daily = params.get('daily') === '1';
    const today = new Date().toISOString().slice(0, 10);
    this.seed = params.get('seed') ? hashSeed(params.get('seed')) : (this.daily ? hashSeed('daily-' + today) : (Math.floor(Math.random() * 1000000) + 1));
    this.screen = 'title';
    this.run = null;
    this.selectedHand = null;
    this.hoverHand = null;
    this.hoverReward = null;
    this.restMode = null;
    this.hpAtCombatStart = 0;
    this.input = new Input(canvas);
    this.input.onKey = (k) => this.handleKey(k);
    this.input.onClick = (x, y) => this.handleClick(x, y);
    this.input.onMove = (x, y) => this.handleMove(x, y);
    this.acc = 0;
    this.last = 0;
    this.shotMode = params.get('shot') || null;
    window.__ashenPact = this;
  }

  startRun() {
    this.run = new Run(this.seed, { daily: this.daily, achievements: this.save.achievements });
    this.screen = 'map';
    this.selectedHand = null;
    this.restMode = null;
  }

  checkAchievements() {
    const run = this.run;
    if (!run) return;
    if (run.deck.length >= 20) run.achievements.add('big-deck');
    if (run.relics.length >= 6) run.achievements.add('relic-hoard');
    if (run.gold >= 200) run.achievements.add('rich');
    if (run.stats.cardsPlayed >= 100) run.achievements.add('card-shark');
  }

  finishRun(win) {
    const run = this.run;
    this.checkAchievements();
    if (win && this.daily) run.achievements.add('daily');
    if (win && run.hp <= 10) run.achievements.add('close-call');
    this.save = recordRun(this.save, { act: run.act, gold: run.stats.goldEarned, win, achievements: [...run.achievements] });
  }

  // After any combat action, route won/lost into the run.
  afterCombatAction(events) {
    const run = this.run;
    if (!run || !run.combat) return;
    const c = run.combat;
    if (events & EV_PLAY) run.stats.cardsPlayed += 1;
    if (events & EV_HIT) {
      this.audio.play('hit');
      this.particles.burst(640, 240, '#ffd24c', 12, 120);
    }
    if (events & EV_BLOCK) this.audio.play('block');
    if (events & EV_DRAW) this.audio.play('draw');
    if (events & EV_GOLD) this.audio.play('gold');
    if (events & EV_POTION) this.audio.play('potion');
    if (events & EV_HEAL) this.audio.play('heal');
    if (c.phase === 'won') {
      this.audio.play('win');
      const flawless = run.hp >= this.hpAtCombatStart;
      if (flawless) run.achievements.add('flawless');
      if (run.combatElite) run.achievements.add('elite');
      run.achievements.add('first-blood');
      run.resolveCombatWin();
      this.checkAchievements();
      this.selectedHand = null;
      this.screen = 'reward';
    } else if (c.phase === 'lost') {
      this.audio.play('lose');
      run.resolveCombatLoss();
      this.finishRun(false);
      this.selectedHand = null;
      this.screen = 'over';
    }
  }

  endTurn() {
    const run = this.run;
    if (!run || !run.combat || run.combat.phase !== 'player') return;
    const events = run.combat.endTurn();
    this.afterCombatAction(events);
  }

  playHandCard(i, targetIndex) {
    const run = this.run;
    if (!run || !run.combat || run.combat.phase !== 'player') return;
    const events = run.combat.playCard(i, targetIndex);
    if (events & EV_PLAY) this.audio.play('play');
    this.afterCombatAction(events);
  }

  handleKey(k) {
    this.audio.ensure();
    if (this.screen === 'title') {
      if (k === 'enter') this.startRun();
      return;
    }
    if (k === 'm') {
      this.audio.muted = !this.audio.muted;
      return;
    }
    if (this.screen === 'combat') {
      const run = this.run;
      if (!run || !run.combat) return;
      if (k === ' ') {
        this.endTurn();
        return;
      }
      if (k === 'escape') {
        this.selectedHand = null;
        return;
      }
      if (k === 'p' && run.potions.length > 0) {
        const events = run.combat.usePotion(0);
        this.afterCombatAction(events);
        return;
      }
      const n = parseInt(k, 10);
      if (n >= 1 && n <= 5) {
        const idx = n - 1;
        if (idx < run.combat.hand.length) {
          if (this.selectedHand === idx) {
            this.playHandCard(idx, 0);
            this.selectedHand = null;
          } else {
            this.selectedHand = idx;
          }
        }
      }
      return;
    }
    if (this.screen === 'reward') {
      const n = parseInt(k, 10);
      if (n >= 1 && n <= 4) {
        const dest = this.run.takeRewardCard(n - 1);
        this.screen = dest === 'win' ? 'win' : 'map';
        if (dest === 'win') this.finishRun(true);
      } else if (k === 's' || k === 'escape') {
        const dest = this.run.takeRewardCard(null);
        this.screen = dest === 'win' ? 'win' : 'map';
        if (dest === 'win') this.finishRun(true);
      }
      return;
    }
    if (this.screen === 'over' || this.screen === 'win') {
      if (k === 'enter' || k === 'escape') this.screen = 'title';
    }
  }

  handleMove(x, y) {
    const hit = this.renderer.hit;
    this.hoverHand = null;
    this.hoverReward = null;
    if (this.screen === 'combat' && hit.handCards) {
      for (const h of hit.handCards) {
        if (inRect(x, y, h)) this.hoverHand = h.index;
      }
    }
    if (this.screen === 'reward' && hit.rewardCards) {
      for (const h of hit.rewardCards) {
        if (inRect(x, y, h)) this.hoverReward = h.index;
      }
    }
  }

  handleClick(x, y) {
    this.audio.ensure();
    const hit = this.renderer.hit;
    const run = this.run;
    if (this.screen === 'title') {
      this.startRun();
      return;
    }
    if (!run) return;
    if (this.screen === 'map') {
      if (hit.nodes) {
        for (const n of hit.nodes) {
          if (n.available && inRect(x, y, n)) {
            this.hpAtCombatStart = run.hp;
            const dest = run.enterNode(n.id);
            if (dest === 'combat') this.screen = 'combat';
            else if (dest === 'shop') this.screen = 'shop';
            else if (dest === 'rest') {
              this.restMode = null;
              this.screen = 'rest';
            } else if (dest === 'event') this.screen = 'event';
            return;
          }
        }
      }
      return;
    }
    if (this.screen === 'combat') {
      const c = run.combat;
      if (!c) return;
      if (hit.potions) {
        for (const p of hit.potions) {
          if (inRect(x, y, p)) {
            const events = c.usePotion(p.index);
            this.afterCombatAction(events);
            return;
          }
        }
      }
      if (hit.buttons) {
        for (const b of hit.buttons) {
          if (b.id === 'end-turn' && inRect(x, y, b)) {
            this.endTurn();
            return;
          }
        }
      }
      if (hit.enemies && this.selectedHand !== null) {
        for (const e of hit.enemies) {
          if (inRect(x, y, e)) {
            this.playHandCard(this.selectedHand, e.index);
            this.selectedHand = null;
            return;
          }
        }
      }
      if (hit.handCards) {
        for (const h of hit.handCards) {
          if (inRect(x, y, h)) {
            if (this.selectedHand === h.index) {
              this.playHandCard(h.index, 0);
              this.selectedHand = null;
            } else {
              this.selectedHand = h.index;
            }
            return;
          }
        }
      }
      this.selectedHand = null;
      return;
    }
    if (this.screen === 'reward') {
      if (hit.rewardCards) {
        for (const h of hit.rewardCards) {
          if (inRect(x, y, h)) {
            const dest = run.takeRewardCard(h.index);
            this.screen = dest === 'win' ? 'win' : 'map';
            if (dest === 'win') this.finishRun(true);
            return;
          }
        }
      }
      if (hit.buttons) {
        for (const b of hit.buttons) {
          if (b.id === 'skip-reward' && inRect(x, y, b)) {
            const dest = run.takeRewardCard(null);
            this.screen = dest === 'win' ? 'win' : 'map';
            if (dest === 'win') this.finishRun(true);
            return;
          }
        }
      }
      return;
    }
    if (this.screen === 'shop') {
      if (hit.shopCards) {
        for (const h of hit.shopCards) {
          if (inRect(x, y, h)) {
            if (run.buyShopCard(h.index)) this.audio.play('gold');
            return;
          }
        }
      }
      if (hit.shopRelic && inRect(x, y, hit.shopRelic)) {
        if (run.buyShopRelic()) this.audio.play('gold');
        return;
      }
      if (hit.shopPotion && inRect(x, y, hit.shopPotion)) {
        if (run.buyShopPotion()) this.audio.play('gold');
        return;
      }
      if (hit.deckStrip) {
        for (const d of hit.deckStrip) {
          if (inRect(x, y, d)) {
            if (run.buyRemoval(d.index)) this.audio.play('gold');
            return;
          }
        }
      }
      if (hit.buttons) {
        for (const b of hit.buttons) {
          if (b.id === 'leave-shop' && inRect(x, y, b)) {
            run.leaveShop();
            this.screen = 'map';
            return;
          }
        }
      }
      return;
    }
    if (this.screen === 'rest') {
      if (hit.buttons) {
        for (const b of hit.buttons) {
          if (b.id === 'rest-heal' && inRect(x, y, b)) {
            run.restHeal();
            this.audio.play('heal');
            this.screen = 'map';
            return;
          }
          if (b.id === 'rest-upgrade' && inRect(x, y, b)) {
            this.restMode = 'upgrade';
            return;
          }
        }
      }
      if (this.restMode === 'upgrade' && hit.restDeck) {
        for (const d of hit.restDeck) {
          if (inRect(x, y, d)) {
            if (run.restUpgrade(d.index)) {
              this.audio.play('play');
              this.screen = 'map';
            }
            return;
          }
        }
      }
      return;
    }
    if (this.screen === 'event') {
      if (hit.buttons) {
        for (const b of hit.buttons) {
          if (b.id === 'event-continue' && inRect(x, y, b)) {
            run.leaveEvent();
            this.screen = 'map';
            return;
          }
          if (b.id.indexOf('event-') === 0 && inRect(x, y, b)) {
            const idx = parseInt(b.id.slice(6), 10);
            const dest = run.chooseEvent(idx);
            if (dest === 'combat') {
              this.hpAtCombatStart = run.hp;
              this.screen = 'combat';
            }
            return;
          }
        }
      }
      return;
    }
    if (this.screen === 'over' || this.screen === 'win') {
      this.screen = 'title';
    }
  }

  loop(t) {
    const dt = Math.min(0.1, (t - this.last) / 1000 || 0);
    this.last = t;
    this.particles.update(dt);
    this.renderer.draw(this);
    window.requestAnimationFrame((nt) => this.loop(nt));
  }

  start() {
    if (this.shotMode) {
      const ok = stageShot(this, this.shotMode);
      this.renderer.draw(this);
      window.__shotReady = ok;
      return;
    }
    window.requestAnimationFrame((t) => {
      this.last = t;
      this.loop(t);
    });
  }
}

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const game = new Game(canvas);
game.start();
