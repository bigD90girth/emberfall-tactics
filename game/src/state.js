// state.js — one mutable game state, campaign progress, and battle setup.

import { CLASSES, ENEMY_KINDS, classById } from './classes.js';
import { MAPS, MAP_W, MAP_H, TERRAIN } from './maps.js';

export const G = {
  screen: 'title', // title | roster | battle | victory | defeat | upgrade | campaign-won
  time: 0,
  mapIndex: 0,
  squad: ['knight', 'archer', 'pyro', 'cleric'],
  boons: { hp: 0, atk: 0, move: 0 },
  stars: [],
  // battle fields, filled by startBattle
  tiles: [], units: [], round: 1, phase: 'player', wind: [1, 0],
  selected: null, ability: 0, moveTiles: new Map(), attackTiles: new Set(),
  forecast: null, cursor: { x: 4, y: 4 }, hover: null,
  log: [], floaters: [], particles: [], shake: 0, busy: false,
  gateHp: 30, escort: null, kills: 0, losses: 0, seed: 1,
  shot: null, message: '', messageT: 0,
};

let unitSeq = 0;
export function makeUnit(side, kindId, x, y) {
  const base = side === 'hero' ? classById(kindId) : ENEMY_KINDS[kindId];
  const scale = side === 'foe' ? 1 + G.mapIndex * 0.06 : 1;
  return {
    uid: ++unitSeq, side, kind: kindId,
    name: base.name, color: base.color, cloak: base.cloak, weapon: base.weapon,
    x, y, px: x, py: y, hop: 0, lunge: 0, flash: 0, dead: false, deathT: 0,
    maxHp: Math.round(base.hp * scale) + (side === 'hero' ? G.boons.hp : 0),
    hp: Math.round(base.hp * scale) + (side === 'hero' ? G.boons.hp : 0),
    atk: base.atk + (side === 'hero' ? G.boons.atk : 0), def: base.def,
    move: base.move + (side === 'hero' ? G.boons.move : 0), speed: base.speed,
    range: base.range || [1, 1], abilities: base.abilities || null,
    moved: false, acted: false, shield: 0, burn: 0, slow: 0, root: 0,
    evade: 0, shred: 0, cooldowns: [0, 0, 0], intent: null, fromX: x, fromY: y,
  };
}

export function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return null;
  return G.tiles[y * MAP_W + x];
}
export const unitAt = (x, y) => G.units.find((u) => !u.dead && u.x === x && u.y === y) || null;
export const heroes = () => G.units.filter((u) => u.side === 'hero' && !u.dead);
export const foes = () => G.units.filter((u) => u.side === 'foe' && !u.dead);
export const mapDef = () => MAPS[G.mapIndex];

export function logLine(text) {
  G.log.unshift(text);
  if (G.log.length > 6) G.log.pop();
}
export function banner(text) { G.message = text; G.messageT = 2.2; }

export function startBattle(mapIndex, squadIds) {
  G.mapIndex = mapIndex;
  const def = MAPS[mapIndex];
  G.tiles = [];
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const ch = def.terrain[y][x];
      G.tiles.push({
        x, y, ch, height: Number(def.heights[y][x]),
        fire: 0, scorched: false, oil: ch === 'o',
        deco: ((x * 31 + y * 17 + mapIndex * 13) % 7) / 7,
      });
    }
  }
  for (const [fx, fy] of def.fires || []) {
    const t = tileAt(fx, fy);
    if (t) t.fire = 3;
  }
  G.units = [];
  squadIds.forEach((id, i) => {
    const [x, y] = def.heroes[i % def.heroes.length];
    G.units.push(makeUnit('hero', id, x, y));
  });
  for (const [kind, x, y] of def.foes) G.units.push(makeUnit('foe', kind, x, y));
  G.escort = null;
  if (def.objective === 'escort' && def.escort) {
    const miller = makeUnit('hero', 'cleric', def.escort.from[0], def.escort.from[1]);
    Object.assign(miller, { name: 'Miller Bram', kind: 'miller', color: '#d8c9a3', cloak: '#6e5a3d', weapon: 'sack', maxHp: 18, hp: 18, atk: 0, abilities: null, npc: true });
    G.units.push(miller);
    G.escort = miller;
  }
  G.round = 1; G.phase = 'player'; G.wind = def.wind.slice();
  G.selected = null; G.forecast = null; G.moveTiles = new Map(); G.attackTiles = new Set();
  G.log = []; G.floaters = []; G.particles = []; G.busy = false;
  G.gateHp = 30; G.kills = 0; G.losses = 0;
  G.cursor = { x: def.heroes[0][0], y: def.heroes[0][1] };
  G.screen = 'battle';
  logLine(`${def.name} — ${def.goal}`);
}

export function turnOrder() {
  return G.units.filter((u) => !u.dead).slice().sort((a, b) => b.speed - a.speed || a.uid - b.uid);
}

export function terrainOf(tile) { return TERRAIN[tile.ch]; }
export { CLASSES };
