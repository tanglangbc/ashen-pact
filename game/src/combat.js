// Combat: the turn engine. Draw, play, end turn, enemies act. Damage
// flows through block, then Weak / Vulnerable / Strength, then Burn ticks
// at the start of the afflicted side's turn. Nothing here draws pixels;
// the renderer reads this state and the log.
import { HAND_SIZE, BASE_ENERGY } from './config.js';
import { ENEMY_BY_ID, intentText } from './enemies.js';
import { CARD_BY_ID, effectiveCard, cardCost } from './cards.js';
import { rngInt, rngShuffle, rngChance } from './random.js';

export const EV_PLAY = 1;
export const EV_HIT = 2;
export const EV_BLOCK = 4;
export const EV_DRAW = 8;
export const EV_WIN = 16;
export const EV_LOSE = 32;
export const EV_GOLD = 64;
export const EV_POTION = 128;
export const EV_HEAL = 256;

function clampHp(v, max) {
  return Math.max(0, Math.min(max, v));
}

export class Combat {
  constructor(opts) {
    this.run = opts.run;
    this.rng = opts.rng;
    this.elite = !!opts.elite;
    this.boss = !!opts.boss;
    this.log = [];
    this.turn = 0;
    this.phase = 'player';
    this.player = {
      hp: opts.run.hp, maxHp: opts.run.maxHp,
      block: 0, energy: 0, maxEnergy: BASE_ENERGY,
      strength: 0, weak: 0, vulnerable: 0, frail: 0, thorns: 0,
    };
    this.powers = [];
    this.enemies = opts.enemyIds.map((id) => {
      const def = ENEMY_BY_ID[id];
      const hp = rngInt(this.rng, def.hp[0], def.hp[1]);
      return {
        def, hp, maxHp: hp, block: 0,
        strength: 0, weak: 0, vulnerable: 0, burn: 0,
        moveIndex: Math.floor(this.rng() * def.moves.length),
        intent: null,
      };
    });
    for (const e of this.enemies) this.pickIntent(e);
    // Relics that apply at combat start.
    if (this.run.hasRelic('whetstone')) this.player.strength += 1;
    if (this.run.hasRelic('heavy-coin')) this.player.block += 6;
    if (this.run.hasRelic('frost-sigil')) {
      for (const e of this.enemies) e.weak += 1;
    }
    this.drawPile = rngShuffle(this.rng, this.run.deck.slice());
    this.discardPile = [];
    this.exhaustPile = [];
    this.hand = [];
    this.startTurn();
  }

  hasRelic(id) {
    return this.run.hasRelic(id);
  }

  say(text, color) {
    this.log.push({ text, color: color || '#c8c0a8' });
    if (this.log.length > 8) this.log.shift();
  }

  pickIntent(e) {
    e.intent = e.def.moves[e.moveIndex % e.def.moves.length];
  }

  startTurn() {
    this.turn += 1;
    this.phase = 'player';
    this.player.block = 0;
    this.player.energy = this.player.maxEnergy
      + (this.powers.some((p) => p.id === 'adrenaline') ? 1 : 0)
      + (this.turn === 1 && this.hasRelic('swift-boots') ? 1 : 0);
    // Powers at turn start.
    if (this.powers.some((p) => p.id === 'ember-heart')) {
      for (const e of this.enemies) {
        if (e.hp > 0) {
          e.burn += 1;
          this.say('Ember Heart burns ' + e.def.name + '.', '#ff9a3c');
        }
      }
    }
    if (this.powers.some((p) => p.id === 'ashen-aegis')) {
      this.player.block += 4;
      this.say('Ashen Aegis grants 4 Block.', '#4cc3e8');
    }
    this.drawCards(HAND_SIZE);
    this.say('Turn ' + this.turn + ' — draw ' + HAND_SIZE + '.', '#8a94a6');
  }

  drawCards(n) {
    let drawn = 0;
    for (let i = 0; i < n; i += 1) {
      if (this.drawPile.length === 0) {
        if (this.discardPile.length === 0) break;
        this.drawPile = rngShuffle(this.rng, this.discardPile);
        this.discardPile = [];
        this.say('Discard reshuffled into the draw pile.', '#8a94a6');
      }
      this.hand.push(this.drawPile.pop());
      drawn += 1;
    }
    return drawn;
  }

  livingEnemies() {
    return this.enemies.filter((e) => e.hp > 0);
  }

  // Damage to an enemy: Vulnerable multiplies, Block absorbs.
  damageEnemy(e, raw, source) {
    if (e.hp <= 0) return 0;
    let amount = raw;
    if (e.vulnerable > 0) amount = Math.floor(amount * 1.5);
    let blocked = 0;
    if (e.block > 0) {
      blocked = Math.min(e.block, amount);
      e.block -= blocked;
      amount -= blocked;
    }
    e.hp = clampHp(e.hp - amount, e.maxHp);
    if (e.hp <= 0) {
      this.say(e.def.name + ' falls.', '#ffd24c');
      if (this.livingEnemies().length === 0) this.winCombat();
    }
    return amount;
  }

  // Damage to the player: Weak multiplies the attack down, Block absorbs.
  damagePlayer(raw, attacker) {
    let amount = raw;
    if (this.player.weak > 0) amount = Math.floor(amount * 0.75);
    let blocked = 0;
    if (this.player.block > 0) {
      blocked = Math.min(this.player.block, amount);
      this.player.block -= blocked;
      amount -= blocked;
    }
    this.player.hp = clampHp(this.player.hp - amount, this.player.maxHp);
    this.run.hp = this.player.hp;
    if (amount > 0) this.say('You take ' + amount + ' damage.', '#ff7a7a');
    else this.say('Blocked.', '#4cc3e8');
    // Thorns: the attacker takes damage back.
    if (attacker && this.player.thorns > 0 && amount > 0) {
      attacker.hp = clampHp(attacker.hp - this.player.thorns, attacker.maxHp);
      this.say(attacker.def.name + ' takes ' + this.player.thorns + ' Thorns.', '#a8e84c');
      if (attacker.hp <= 0) {
        this.say(attacker.def.name + ' falls.', '#ffd24c');
        if (this.livingEnemies().length === 0) this.winCombat();
      }
    }
    if (this.player.hp <= 0) {
      this.phase = 'lost';
      this.say('You fall.', '#ff5c5c');
    }
    return amount;
  }

  attackDamage(card, target) {
    const c = effectiveCard(card);
    let dmg = c.damage || 0;
    dmg += this.player.strength;
    if (c.burnBonus && target && target.burn > 0) dmg += c.burnBonus;
    return Math.max(0, dmg);
  }

  playCard(handIndex, targetIndex) {
    if (this.phase !== 'player') return 0;
    const card = this.hand[handIndex];
    if (!card) return 0;
    const c = effectiveCard(card);
    if (c.unplayable) {
      this.say(c.name + ' is unplayable.', '#8a94a6');
      return 0;
    }
    const cost = cardCost(card);
    if (cost > this.player.energy) {
      this.say('Not enough Energy.', '#8a94a6');
      return 0;
    }
    let target = null;
    if (c.target === 'enemy') {
      target = this.livingEnemies()[targetIndex || 0];
      if (!target) return 0;
    }
    this.player.energy -= cost;
    this.hand.splice(handIndex, 1);
    let events = EV_PLAY;
    this.say('Played ' + c.name + '.', '#f5f0e0');
    // Damage.
    if (c.damage) {
      const hits = c.hits || 1;
      if (c.target === 'all') {
        for (const e of this.livingEnemies()) {
          for (let h = 0; h < hits; h += 1) this.damageEnemy(e, this.attackDamage(card, e), 'card');
        }
      } else if (target) {
        for (let h = 0; h < hits; h += 1) this.damageEnemy(target, this.attackDamage(card, target), 'card');
      }
      events |= EV_HIT;
    }
    // Block.
    if (c.block) {
      let b = c.block;
      if (this.player.frail > 0) b = Math.floor(b * 0.75);
      this.player.block += b;
      events |= EV_BLOCK;
    }
    if (c.draw) {
      this.drawCards(c.draw);
      events |= EV_DRAW;
    }
    // Status application.
    const burnAdd = (c.burn || 0) + (c.burn && this.hasRelic('ember-charm') ? 1 : 0);
    const applyTo = c.target === 'all' ? this.livingEnemies() : target ? [target] : [];
    if (burnAdd) for (const e of applyTo) e.burn += burnAdd;
    if (c.weak) for (const e of applyTo) e.weak += c.weak;
    if (c.vulnerable) for (const e of applyTo) e.vulnerable += c.vulnerable;
    if (c.strength) this.player.strength += c.strength;
    if (c.thorns) this.player.thorns += c.thorns;
    if (c.heal) {
      this.player.hp = clampHp(this.player.hp + c.heal, this.player.maxHp);
      this.run.hp = this.player.hp;
      events |= EV_HEAL;
    }
    if (c.gold) {
      this.run.gold += c.gold;
      events |= EV_GOLD;
    }
    if (c.energy) this.player.energy += c.energy;
    if (c.selfDamage) this.damagePlayer(c.selfDamage, null);
    // Powers.
    if (c.type === 'power' && c.power) {
      this.powers.push({ id: c.power, value: c.strength || c.thorns || 0 });
      if (c.power === 'war-drums') this.player.strength += c.strength || 1;
      if (c.power === 'thorn-mail') this.player.thorns += c.thorns || 3;
      if (this.hasRelic('blood-vial')) {
        this.player.hp = clampHp(this.player.hp + 2, this.player.maxHp);
        this.run.hp = this.player.hp;
      }
      this.say(c.name + ' takes hold.', '#e8b64c');
    }
    if (c.exhaust || c.type === 'power') this.exhaustPile.push(card);
    else this.discardPile.push(card);
    if (this.phase === 'won') events |= EV_WIN;
    if (this.phase === 'lost') events |= EV_LOSE;
    return events;
  }

  usePotion(index) {
    if (this.phase !== 'player') return 0;
    const potion = this.run.potions[index];
    if (!potion) return 0;
    this.run.potions.splice(index, 1);
    let events = EV_POTION;
    if (potion.id === 'fire-flask') {
      for (const e of this.livingEnemies()) this.damageEnemy(e, 12, 'potion');
      events |= EV_HIT;
      this.say('Fire Flask bursts over them.', '#ff9a3c');
    } else if (potion.id === 'healing-draught') {
      this.player.hp = clampHp(this.player.hp + 20, this.player.maxHp);
      this.run.hp = this.player.hp;
      events |= EV_HEAL;
      this.say('Healed 20 HP.', '#e84c8a');
    } else if (potion.id === 'energy-tonic') {
      this.player.energy += 2;
      this.say('Gained 2 Energy.', '#a8e84c');
    }
    if (this.phase === 'won') events |= EV_WIN;
    return events;
  }

  endTurn() {
    if (this.phase !== 'player') return 0;
    this.phase = 'enemy';
    // Statuses wear off.
    if (this.player.weak > 0) this.player.weak -= 1;
    if (this.player.vulnerable > 0) this.player.vulnerable -= 1;
    if (this.player.frail > 0) this.player.frail -= 1;
    // Discard the hand.
    this.discardPile.push(...this.hand);
    this.hand = [];
    let events = 0;
    // Each living enemy: Burn ticks, then it acts.
    for (const e of this.livingEnemies()) {
      if (e.burn > 0) {
        const burnDmg = e.burn;
        e.hp = clampHp(e.hp - burnDmg, e.maxHp);
        this.say(e.def.name + ' burns for ' + burnDmg + '.', '#ff9a3c');
        if (e.hp <= 0) {
          this.say(e.def.name + ' falls.', '#ffd24c');
          continue;
        }
      }
      this.enemyAct(e);
      if (this.phase === 'lost') return EV_LOSE;
    }
    if (this.livingEnemies().length === 0) {
      this.winCombat();
      return EV_WIN;
    }
    this.startTurn();
    return events;
  }

  enemyAct(e) {
    const move = e.intent;
    if (!move) return;
    // Block lasts until the creature's next turn, then expires — the
    // same rule as the player's block in startTurn. Without this a
    // blocking enemy stacks 20 block a turn and can never be killed.
    e.block = 0;
    if (move.type === 'attack' || move.type === 'attack-debuff') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h += 1) {
        if (this.phase === 'lost') return;
        let dmg = (move.damage || 0) + e.strength;
        this.damagePlayer(dmg, e);
      }
      if (move.weak) this.player.weak += move.weak;
      if (move.vulnerable) this.player.vulnerable += move.vulnerable;
      if (move.burn) {
        this.say('The burn catches you.', '#ff9a3c');
        // Player burn: tracked as vulnerable-free damage over time is
        // complex; instead the burn lands as immediate damage.
        this.damagePlayer(move.burn * 2, e);
      }
    } else if (move.type === 'block') {
      e.block += move.block;
      this.say(e.def.name + ' blocks ' + move.block + '.', '#4cc3e8');
    } else if (move.type === 'block-buff') {
      e.block += move.block;
      e.strength += move.strength;
      this.say(e.def.name + ' blocks and grows stronger.', '#e8b64c');
    } else if (move.type === 'buff') {
      e.strength += move.strength;
      this.say(e.def.name + ' gains ' + move.strength + ' Strength.', '#e8b64c');
    } else if (move.type === 'debuff') {
      if (move.weak) this.player.weak += move.weak;
      if (move.vulnerable) this.player.vulnerable += move.vulnerable;
      this.say(e.def.name + ' hexes you.', '#c05ce8');
    } else if (move.type === 'heal') {
      e.hp = clampHp(e.hp + move.heal, e.maxHp);
      this.say(e.def.name + ' heals ' + move.heal + '.', '#a8e84c');
    }
    // Next intent: usually the next move, sometimes a skip.
    e.moveIndex += 1;
    if (rngChance(this.rng, 0.25)) e.moveIndex += 1;
    this.pickIntent(e);
  }

  winCombat() {
    this.phase = 'won';
    this.say('Victory.', '#ffd24c');
  }

  intentLabel(e) {
    return intentText(e.intent);
  }
}
