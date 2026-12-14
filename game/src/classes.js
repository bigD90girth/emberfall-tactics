// classes.js — the eight hero classes, their three abilities each, and enemy kinds.
// Every ability is data: combat.js resolves range, power, cooldown and effect tags.

export const CLASSES = [
  {
    id: 'knight', name: 'Knight', title: 'Oathbound wall', color: '#e8b64c', cloak: '#7a2e35',
    hp: 34, atk: 9, def: 4, move: 4, speed: 5, weapon: 'sword', blurb: 'Holds the gate. Shoves raiders off ledges.',
    abilities: [
      { id: 'slash', name: 'Oath Slash', icon: '⚔', range: [1, 1], power: 9, cd: 0, kind: 'attack' },
      { id: 'shove', name: 'Ledge Shove', icon: '⤢', range: [1, 1], power: 4, cd: 2, kind: 'attack', knock: 2 },
      { id: 'bulwark', name: 'Bulwark', icon: '🛡', range: [0, 0], power: 0, cd: 3, kind: 'self', shield: 10 },
    ],
  },
  {
    id: 'archer', name: 'Archer', title: 'Roofline hunter', color: '#7fd08a', cloak: '#2e5d43',
    hp: 24, atk: 8, def: 1, move: 5, speed: 8, weapon: 'bow', blurb: 'High ground stretches her bow range.',
    abilities: [
      { id: 'shot', name: 'Long Shot', icon: '🏹', range: [2, 4], power: 8, cd: 0, kind: 'attack' },
      { id: 'volley', name: 'Ember Volley', icon: '☄', range: [2, 4], power: 6, cd: 3, kind: 'attack', aoe: 1, burn: 2 },
      { id: 'pin', name: 'Pinning Arrow', icon: '📌', range: [2, 3], power: 5, cd: 2, kind: 'attack', slow: 2 },
    ],
  },
  {
    id: 'pyro', name: 'Pyromancer', title: 'Fire answers fire', color: '#ff8a3d', cloak: '#5d2a6e',
    hp: 22, atk: 10, def: 0, move: 4, speed: 6, weapon: 'staff', blurb: 'Sets the field alight and lets wind work.',
    abilities: [
      { id: 'bolt', name: 'Ember Bolt', icon: '🔥', range: [1, 3], power: 9, cd: 0, kind: 'attack', burn: 2 },
      { id: 'wall', name: 'Fire Wall', icon: '🧱', range: [1, 3], power: 3, cd: 3, kind: 'terrain', igniteLine: true },
      { id: 'nova', name: 'Backdraft Nova', icon: '💥', range: [0, 0], power: 7, cd: 4, kind: 'self', aoe: 1, knock: 1 },
    ],
  },
  {
    id: 'cleric', name: 'Cleric', title: 'Lantern of the hill', color: '#ffe9a8', cloak: '#2e6e7a',
    hp: 26, atk: 6, def: 2, move: 4, speed: 6, weapon: 'mace', blurb: 'Heals, shields, and douses burning allies.',
    abilities: [
      { id: 'smite', name: 'Dawn Smite', icon: '✦', range: [1, 2], power: 7, cd: 0, kind: 'attack' },
      { id: 'mend', name: 'Mend', icon: '✚', range: [0, 3], power: 12, cd: 1, kind: 'heal' },
      { id: 'rain', name: 'Cinder Rain Ward', icon: '🌧', range: [0, 0], power: 0, cd: 4, kind: 'self', aoe: 2, douse: true, shield: 6 },
    ],
  },
  {
    id: 'rogue', name: 'Rogue', title: 'Smoke between houses', color: '#b48ce8', cloak: '#33304d',
    hp: 25, atk: 9, def: 1, move: 6, speed: 10, weapon: 'dagger', blurb: 'Fast, fragile, lethal from behind or above.',
    abilities: [
      { id: 'stab', name: 'Quiet Stab', icon: '🗡', range: [1, 1], power: 9, cd: 0, kind: 'attack', critBonus: 25 },
      { id: 'fan', name: 'Fan of Knives', icon: '✣', range: [1, 2], power: 5, cd: 3, kind: 'attack', aoe: 1 },
      { id: 'smoke', name: 'Smoke Step', icon: '💨', range: [0, 0], power: 0, cd: 3, kind: 'self', dash: 3, evade: 40 },
    ],
  },
  {
    id: 'lancer', name: 'Lancer', title: 'Terrace charger', color: '#6ec3e8', cloak: '#274b73',
    hp: 30, atk: 9, def: 2, move: 6, speed: 7, weapon: 'lance', blurb: 'Charges downhill; knockback into fire.',
    abilities: [
      { id: 'pierce', name: 'Terrace Pierce', icon: '🔱', range: [1, 2], power: 9, cd: 0, kind: 'attack', pierce: true },
      { id: 'charge', name: 'Downhill Charge', icon: '🐎', range: [2, 3], power: 8, cd: 2, kind: 'attack', knock: 1, charge: true },
      { id: 'sweep', name: 'Sweeping Arc', icon: '🌙', range: [1, 1], power: 6, cd: 3, kind: 'attack', aoe: 1, knock: 1 },
    ],
  },
  {
    id: 'warden', name: 'Warden', title: 'Keeper of the grove', color: '#4fae7d', cloak: '#3d4a26',
    hp: 32, atk: 7, def: 3, move: 4, speed: 4, weapon: 'axe', blurb: 'Roots enemies in place — often in the fire.',
    abilities: [
      { id: 'chop', name: 'Grove Axe', icon: '🪓', range: [1, 1], power: 8, cd: 0, kind: 'attack' },
      { id: 'roots', name: 'Binding Roots', icon: '🌿', range: [1, 3], power: 3, cd: 2, kind: 'attack', root: 1 },
      { id: 'bark', name: 'Barkskin', icon: '🌳', range: [0, 2], power: 0, cd: 3, kind: 'buff', shield: 8 },
    ],
  },
  {
    id: 'alchemist', name: 'Alchemist', title: 'Bottled weather', color: '#e86e9a', cloak: '#6e2e4a',
    hp: 24, atk: 8, def: 1, move: 5, speed: 7, weapon: 'flask', blurb: 'Acid, frost and oil: sets up everyone else.',
    abilities: [
      { id: 'acid', name: 'Acid Flask', icon: '🧪', range: [1, 3], power: 7, cd: 0, kind: 'attack', shred: 2 },
      { id: 'frost', name: 'Frost Bomb', icon: '❄', range: [1, 3], power: 5, cd: 3, kind: 'attack', aoe: 1, slow: 2, douse: true },
      { id: 'oil', name: 'Oil Slick', icon: '🛢', range: [1, 3], power: 2, cd: 2, kind: 'terrain', oil: true },
    ],
  },
];

export const ENEMY_KINDS = {
  raider: { name: 'Raider', color: '#c94f4f', cloak: '#4d2126', hp: 22, atk: 8, def: 1, move: 4, speed: 6, weapon: 'axe', range: [1, 1] },
  bowman: { name: 'Ash Bowman', color: '#d98a4f', cloak: '#54402a', hp: 18, atk: 7, def: 0, move: 4, speed: 7, weapon: 'bow', range: [2, 3] },
  brute: { name: 'Cinder Brute', color: '#a83d5e', cloak: '#3d1f33', hp: 40, atk: 11, def: 3, move: 3, speed: 3, weapon: 'mace', range: [1, 1], knock: 1 },
  cultist: { name: 'Ember Cultist', color: '#ff6e4f', cloak: '#5e2430', hp: 19, atk: 9, def: 0, move: 4, speed: 6, weapon: 'staff', range: [1, 3], burn: 2 },
  wolf: { name: 'Ash Wolf', color: '#9a8fa8', cloak: '#3a3644', hp: 16, atk: 7, def: 0, move: 6, speed: 9, weapon: 'fang', range: [1, 1] },
  captain: { name: 'Captain Vess', color: '#ffd24f', cloak: '#6e1f2e', hp: 52, atk: 12, def: 4, move: 4, speed: 8, weapon: 'sword', range: [1, 1], knock: 1 },
  emberlord: { name: 'The Emberlord', color: '#ff5a2e', cloak: '#2e1226', hp: 42, atk: 11, def: 2, move: 4, speed: 7, weapon: 'staff', range: [1, 3], burn: 2, knock: 1 },
};

export const classById = (id) => CLASSES.find((c) => c.id === id);
