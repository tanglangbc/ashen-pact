// Map events: six short scenes, each with two or three choices. Choices
// are data — run.js applies the effect, so the event screen stays dumb.
export const EVENTS = [
  {
    id: 'merchant', title: 'Wandering Merchant', art: '◆', color: '#e8b64c',
    text: 'A merchant in a soot-stained coat opens a case of relics. "One of these, for thirty gold. No refunds, no questions."',
    choices: [
      { label: 'Buy a relic — 30 Gold', desc: 'Gain a random relic.', effect: { type: 'relic', cost: 30 } },
      { label: 'Walk on', desc: 'Leave.', effect: { type: 'none' } },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of Embers', art: '✦', color: '#ff9a3c',
    text: 'A shrine of banked coals hums. An inscription reads: give blood, and the flame will sharpen one of your cards.',
    choices: [
      { label: 'Offer blood — lose 6 HP', desc: 'Upgrade a random card.', effect: { type: 'upgrade-random', costHp: 6 } },
      { label: 'Walk on', desc: 'Leave.', effect: { type: 'none' } },
    ],
  },
  {
    id: 'duelist', title: 'The Old Duelist', art: '⚔', color: '#e86a4c',
    text: 'An old duelist blocks the stair. "A fight, or a toll. Twenty gold buys my respect. A fight buys you more."',
    choices: [
      { label: 'Fight the duelist', desc: 'An elite fight. Win a relic.', effect: { type: 'fight-elite' } },
      { label: 'Pay 20 Gold', desc: 'Leave in peace.', effect: { type: 'gold', amount: -20 } },
    ],
  },
  {
    id: 'fountain', title: 'Mysterious Fountain', art: '✚', color: '#4cc3e8',
    text: 'A fountain runs with clear water in a place that should have none. Drink, or bottle it and sell it later?',
    choices: [
      { label: 'Drink — heal 15 HP', desc: 'Restore 15 HP.', effect: { type: 'heal', amount: 15 } },
      { label: 'Bottle it — gain 40 Gold', desc: 'Take 40 Gold.', effect: { type: 'gold', amount: 40 } },
    ],
  },
  {
    id: 'chest', title: 'Cursed Chest', art: '■', color: '#c05ce8',
    text: 'A chest sits open, gold spilling out — and a cold draft rises from it. The gold is real. So is the curse inside.',
    choices: [
      { label: 'Take the gold — gain 60 Gold', desc: 'Add an Ash Curse to your deck.', effect: { type: 'gold-curse', amount: 60 } },
      { label: 'Leave it', desc: 'Walk away.', effect: { type: 'none' } },
    ],
  },
  {
    id: 'pact', title: 'The Pact', art: '♥', color: '#ff5c5c',
    text: 'A voice in the dark offers a trade, plain as a ledger line: eight of your life, for eighty gold. It will not ask twice.',
    choices: [
      { label: 'Accept — lose 8 max HP', desc: 'Gain 80 Gold.', effect: { type: 'maxhp-gold', maxHp: -8, amount: 80 } },
      { label: 'Refuse', desc: 'Leave.', effect: { type: 'none' } },
    ],
  },
];
