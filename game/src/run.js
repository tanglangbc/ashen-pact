// The run: one descent through three acts. The run owns the deck, gold,
// relics, potions and the map; combat.js owns a single fight. Screens
// read this and ask it to move: enter a node, take a reward, buy, rest,
// resolve an event.
import { BASE_HP, START_GOLD, ACTS } from './config.js';
import { makeRng, rngInt, rngPick, rngShuffle, rngChance } from './random.js';
import { CARDS, makeCard, cardPrice, starterDeck } from './cards.js';
import { RELICS } from './relics.js';
import { POTIONS, POTION_BY_ID } from './potions.js';
import { EVENTS } from './events.js';
import { enemiesForAct, eliteForAct, bossForAct } from './enemies.js';
import { generateMap, availableNext, pickEvent } from './map.js';
import { Combat } from './combat.js';

export class Run {
  constructor(seed, opts) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.daily = !!(opts && opts.daily);
    this.hp = BASE_HP;
    this.maxHp = BASE_HP;
    this.gold = START_GOLD;
    this.deck = starterDeck();
    this.relics = [];
    this.potions = [];
    this.act = 1;
    this.map = generateMap(1, this.rng);
    this.currentNodeId = this.map.start;
    this.visited = [this.map.start];
    this.combat = null;
    this.reward = null;
    this.shop = null;
    this.event = null;
    this.eventResult = null;
    this.stats = { combats: 0, elites: 0, bosses: 0, cardsPlayed: 0, goldEarned: 0, turns: 0 };
    this.achievements = new Set((opts && opts.achievements) || []);
    this.over = false;
    this.victory = false;
  }

  hasRelic(id) {
    return this.relics.indexOf(id) !== -1;
  }

  nextNodes() {
    return availableNext(this.map, this.currentNodeId);
  }

  enterNode(nodeId) {
    const node = this.map.byId[nodeId];
    if (!node) return null;
    if (this.nextNodes().indexOf(node) === -1) return null;
    this.currentNodeId = nodeId;
    this.visited.push(nodeId);
    if (node.type === 'combat') return this.startCombat(false, false);
    if (node.type === 'elite') return this.startCombat(true, false);
    if (node.type === 'boss') return this.startCombat(false, true);
    if (node.type === 'shop') return this.openShop();
    if (node.type === 'rest') return 'rest';
    if (node.type === 'event') return this.openEvent();
    return 'map';
  }

  pickEnemies(elite, boss) {
    if (boss) {
      if (this.act === 3) return ['the-pactkeeper'];
      return [eliteForAct(this.act, this.rng).id];
    }
    if (elite) {
      const eliteDef = eliteForAct(this.act, this.rng);
      if (!eliteDef) {
        // Defensive: an act without an elite enemy fights two normals.
        const pool = enemiesForAct(this.act, this.rng);
        return rngShuffle(this.rng, pool).slice(0, 2).map((e) => e.id);
      }
      const id = eliteDef.id;
      if (this.act >= 2 && rngChance(this.rng, 0.5)) {
        const pool = enemiesForAct(this.act, this.rng);
        return [id, rngPick(this.rng, pool).id];
      }
      return [id];
    }
    const pool = enemiesForAct(this.act, this.rng);
    const count = this.act === 1 ? 1 : rngChance(this.rng, this.act === 2 ? 0.4 : 0.4) ? 2 : 1;
    const picks = rngShuffle(this.rng, pool).slice(0, count);
    return picks.map((e) => e.id);
  }

  startCombat(elite, boss) {
    const enemyIds = this.pickEnemies(elite, boss);
    this.combat = new Combat({ run: this, enemyIds, rng: this.rng, elite, boss });
    this.combatElite = elite;
    this.combatBoss = boss;
    return 'combat';
  }

  // Called when combat.phase becomes 'won'.
  resolveCombatWin() {
    const c = this.combat;
    this.stats.combats += 1;
    this.stats.turns += c.turn;
    if (this.combatElite) this.stats.elites += 1;
    if (this.combatBoss) this.stats.bosses += 1;
    let gold = this.combatBoss ? rngInt(this.rng, 45, 60) : this.combatElite ? rngInt(this.rng, 30, 45) : rngInt(this.rng, 15, 25);
    if (this.hasRelic('coin-purse')) gold += 5;
    if (this.hasRelic('thiefs-glove')) gold += 8;
    this.gold += gold;
    this.stats.goldEarned += gold;
    if (this.hasRelic('old-bandage')) {
      this.hp = Math.min(this.maxHp, this.hp + 6);
      c.player.hp = this.hp;
    }
    const cardCount = this.hasRelic('lucky-die') ? 4 : 3;
    const pool = CARDS.filter((card) => card.type !== 'curse');
    const choices = rngShuffle(this.rng, pool).slice(0, cardCount).map((card) => makeCard(card.id));
    let relic = null;
    if (this.combatElite || this.combatBoss) {
      const owned = this.relics;
      const available = RELICS.filter((r) => owned.indexOf(r.id) === -1);
      if (available.length > 0) relic = rngPick(this.rng, available).id;
    } else if (rngChance(this.rng, 0.1)) {
      const available = RELICS.filter((r) => this.relics.indexOf(r.id) === -1);
      if (available.length > 0) relic = rngPick(this.rng, available).id;
    }
    let potion = null;
    if (this.potions.length < 3 && rngChance(this.rng, this.combatElite || this.combatBoss ? 0.5 : 0.25)) {
      potion = rngPick(this.rng, POTIONS).id;
    }
    this.reward = { gold, cards: choices, relic, potion };
    this.combat = null;
    return 'reward';
  }

  resolveCombatLoss() {
    this.over = true;
    this.combat = null;
    return 'over';
  }

  takeRewardCard(index) {
    if (!this.reward) return 'map';
    if (index !== null && index !== undefined && this.reward.cards[index]) {
      this.deck.push(this.reward.cards[index]);
    }
    if (this.reward.relic) this.relics.push(this.reward.relic);
    if (this.reward.potion && this.potions.length < 3) this.potions.push(POTION_BY_ID[this.reward.potion]);
    const wasBoss = this.combatBoss;
    const bossAct = this.act;
    this.reward = null;
    this.combatBoss = false;
    this.combatElite = false;
    if (wasBoss) {
      if (bossAct >= ACTS) {
        this.victory = true;
        this.achievements.add('victory');
        return 'win';
      }
      // A boss falls: the pact releases a little of what it took.
      this.hp = Math.min(this.maxHp, this.hp + Math.floor(this.maxHp * 0.25));
      this.act = bossAct + 1;
      this.map = generateMap(this.act, this.rng);
      this.currentNodeId = this.map.start;
      this.visited = [this.map.start];
      this.achievements.add('act-' + bossAct);
    }
    return 'map';
  }

  openShop() {
    const cards = rngShuffle(this.rng, CARDS.filter((c) => c.type !== 'curse')).slice(0, 5).map((c) => ({
      card: makeCard(c.id),
      price: this.shopPrice(cardPrice(c)),
    }));
    const availableRelics = RELICS.filter((r) => this.relics.indexOf(r.id) === -1);
    const relic = availableRelics.length > 0 ? { id: rngPick(this.rng, availableRelics).id, price: this.shopPrice(150) } : null;
    const potionDef = rngPick(this.rng, POTIONS);
    const potion = { id: potionDef.id, price: this.shopPrice(potionDef.price) };
    this.shop = { cards, relic, potion, removalPrice: this.shopPrice(75), bought: [] };
    return 'shop';
  }

  shopPrice(base) {
    if (this.hasRelic('cursed-coin')) return Math.max(1, Math.floor(base * 0.8));
    return base;
  }

  buyShopCard(i) {
    if (!this.shop) return false;
    const item = this.shop.cards[i];
    if (!item || this.shop.bought.indexOf('card' + i) !== -1) return false;
    if (this.gold < item.price) return false;
    this.gold -= item.price;
    this.deck.push(item.card);
    this.shop.bought.push('card' + i);
    return true;
  }

  buyShopRelic() {
    if (!this.shop || !this.shop.relic || this.shop.bought.indexOf('relic') !== -1) return false;
    if (this.gold < this.shop.relic.price) return false;
    this.gold -= this.shop.relic.price;
    this.relics.push(this.shop.relic.id);
    if (this.shop.relic.id === 'iron-heart') {
      this.maxHp += 8;
      this.hp = Math.min(this.maxHp, this.hp + 8);
    }
    if (this.shop.relic.id === 'coin-purse') this.gold += 25;
    this.shop.bought.push('relic');
    return true;
  }

  buyShopPotion() {
    if (!this.shop || !this.shop.potion || this.shop.bought.indexOf('potion') !== -1) return false;
    if (this.gold < this.shop.potion.price || this.potions.length >= 3) return false;
    this.gold -= this.shop.potion.price;
    this.potions.push(POTION_BY_ID[this.shop.potion.id]);
    this.shop.bought.push('potion');
    return true;
  }

  buyRemoval(cardIndex) {
    if (!this.shop || this.shop.bought.indexOf('removal') !== -1) return false;
    if (this.gold < this.shop.removalPrice) return false;
    const card = this.deck[cardIndex];
    if (!card) return false;
    this.gold -= this.shop.removalPrice;
    this.deck.splice(cardIndex, 1);
    this.shop.bought.push('removal');
    return true;
  }

  leaveShop() {
    this.shop = null;
    return 'map';
  }

  restHeal() {
    const heal = Math.floor(this.maxHp * 0.4);
    this.hp = Math.min(this.maxHp, this.hp + heal);
    return 'map';
  }

  restUpgrade(cardIndex) {
    const card = this.deck[cardIndex];
    if (!card || card.upgraded) return false;
    card.upgraded = true;
    return 'map';
  }

  openEvent() {
    const idx = pickEvent(this.rng);
    this.event = EVENTS[idx];
    this.eventResult = null;
    return 'event';
  }

  chooseEvent(choiceIndex) {
    if (!this.event) return 'map';
    if (this.eventResult) return 'event-done';
    const choice = this.event.choices[choiceIndex];
    if (!choice) return 'event';
    const fx = choice.effect;
    let result = choice.label;
    if (fx.type === 'none') {
      result = 'You move on.';
    } else if (fx.type === 'gold') {
      if (this.gold + fx.amount < 0) {
        this.eventResult = 'Not enough Gold.';
        return 'event';
      }
      this.gold += fx.amount;
      result = fx.amount >= 0 ? 'Gained ' + fx.amount + ' Gold.' : 'Paid ' + (-fx.amount) + ' Gold.';
    } else if (fx.type === 'heal') {
      this.hp = Math.min(this.maxHp, this.hp + fx.amount);
      result = 'Healed ' + fx.amount + ' HP.';
    } else if (fx.type === 'relic') {
      if (this.gold < fx.cost) {
        this.eventResult = 'Not enough Gold.';
        return 'event';
      }
      this.gold -= fx.cost;
      const available = RELICS.filter((r) => this.relics.indexOf(r.id) === -1);
      if (available.length > 0) {
        const relic = rngPick(this.rng, available);
        this.relics.push(relic.id);
        result = 'Gained relic: ' + relic.name + '.';
      } else {
        result = 'No relics left to find.';
      }
    } else if (fx.type === 'upgrade-random') {
      if (this.hp <= fx.costHp) {
        this.eventResult = 'Too weak to pay in blood.';
        return 'event';
      }
      this.hp -= fx.costHp;
      const candidates = this.deck.filter((c) => !c.upgraded);
      if (candidates.length > 0) {
        const card = rngPick(this.rng, candidates);
        card.upgraded = true;
        result = 'Upgraded ' + card.id + '.';
      } else {
        result = 'Every card is already sharp.';
      }
    } else if (fx.type === 'fight-elite') {
      this.event = null;
      return this.startCombat(true, false);
    } else if (fx.type === 'gold-curse') {
      this.gold += fx.amount;
      this.deck.push(makeCard('ash-curse'));
      result = 'Gained ' + fx.amount + ' Gold — and an Ash Curse.';
    } else if (fx.type === 'maxhp-gold') {
      if (this.maxHp + fx.maxHp < 10) {
        this.eventResult = 'Too frail for this bargain.';
        return 'event';
      }
      this.maxHp += fx.maxHp;
      this.hp = Math.min(this.hp, this.maxHp);
      this.gold += fx.amount;
      result = 'Lost ' + (-fx.maxHp) + ' max HP. Gained ' + fx.amount + ' Gold.';
    }
    this.eventResult = result;
    return 'event-done';
  }

  leaveEvent() {
    this.event = null;
    this.eventResult = null;
    return 'map';
  }
}
