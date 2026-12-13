// board.js — isometric geometry, movement ranges, attack ranges, and fire spread.

import { G, tileAt, unitAt, terrainOf } from './state.js';
import { MAP_W, MAP_H } from './maps.js';

export const TILE_W = 88;
export const TILE_H = 44;
export const ORIGIN_X = 472;
export const ORIGIN_Y = 202;
export const HEIGHT_PX = 14;

export function iso(x, y, height = 0) {
  return {
    sx: ORIGIN_X + (x - y) * (TILE_W / 2),
    sy: ORIGIN_Y + (x + y) * (TILE_H / 2) - height * HEIGHT_PX,
  };
}

export function pickTile(mx, my) {
  let best = null, bestScore = 1e9;
  for (const t of G.tiles) {
    const { sx, sy } = iso(t.x, t.y, t.height);
    const dx = Math.abs(mx - sx) / (TILE_W / 2);
    const dy = Math.abs(my - sy) / (TILE_H / 2);
    const score = dx + dy;
    if (dx + dy <= 1.15 && score < bestScore) { best = t; bestScore = score; }
  }
  return best;
}

export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Cost to step onto a tile: terrain, climbing, fire and oil all tax movement.
export function stepCost(unit, from, to) {
  const terr = terrainOf(to);
  if (terr.blocks) return Infinity;
  const climb = to.height - from.height;
  if (climb >= 2) return Infinity; // a two-level cliff face cannot be climbed
  let cost = terr.cost + Math.max(0, climb);
  if (to.fire > 0) cost += 2;
  const occupant = unitAt(to.x, to.y);
  if (occupant && occupant.side !== unit.side) return Infinity;
  return cost;
}

// Dijkstra flood: every tile the unit can end its move on, with the path taken.
export function movementRange(unit) {
  const budget = Math.max(0, unit.move - (unit.slow > 0 ? 2 : 0));
  const dist = new Map(), prev = new Map();
  const start = tileAt(unit.x, unit.y);
  dist.set(start, 0);
  const queue = [[0, start]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [d, tile] = queue.shift();
    if (d > dist.get(tile)) continue;
    for (const [dx, dy] of DIRS) {
      const next = tileAt(tile.x + dx, tile.y + dy);
      if (!next) continue;
      const cost = stepCost(unit, tile, next);
      if (!isFinite(cost)) continue;
      const nd = d + cost;
      if (nd <= budget && nd < (dist.get(next) ?? Infinity)) {
        dist.set(next, nd); prev.set(next, tile); queue.push([nd, next]);
      }
    }
  }
  const reachable = new Map();
  for (const [tile, d] of dist) {
    if (unitAt(tile.x, tile.y) && !(tile.x === unit.x && tile.y === unit.y)) continue;
    const path = [];
    let cur = tile;
    while (cur) { path.unshift(cur); cur = prev.get(cur); }
    reachable.set(`${tile.x},${tile.y}`, { tile, cost: d, path });
  }
  return reachable;
}

// Ranged attacks gain +1 range from height 2 or more: roofs and terraces matter.
export function effectiveRange(unit, ability) {
  const [lo, hi] = ability.range;
  const here = tileAt(unit.x, unit.y);
  const bonus = hi >= 2 && here && here.height >= 2 ? 1 : 0;
  return [lo, hi + bonus];
}

export function attackTiles(unit, ability) {
  const [lo, hi] = effectiveRange(unit, ability);
  const out = new Set();
  for (const t of G.tiles) {
    const d = Math.abs(t.x - unit.x) + Math.abs(t.y - unit.y);
    if (d >= lo && d <= hi) out.add(`${t.x},${t.y}`);
  }
  return out;
}

// Fire spreads to flammable neighbours; wind makes downwind tiles near-certain.
export function fireSpreadPreview() {
  const preview = new Set();
  for (const t of G.tiles) {
    if (t.fire <= 0) continue;
    for (const [dx, dy] of DIRS) {
      const n = tileAt(t.x + dx, t.y + dy);
      if (!n || n.fire > 0 || n.scorched) continue;
      if (!terrainOf(n).flammable) continue;
      const downwind = dx === G.wind[0] && dy === G.wind[1];
      if (downwind || n.oil || terrainOf(n).cover > 0) preview.add(`${n.x},${n.y}`);
    }
  }
  return preview;
}

export function spreadFire(rng) {
  const igniting = [];
  for (const t of G.tiles) {
    if (t.fire <= 0) continue;
    for (const [dx, dy] of DIRS) {
      const n = tileAt(t.x + dx, t.y + dy);
      if (!n || n.fire > 0 || n.scorched || !terrainOf(n).flammable) continue;
      const downwind = dx === G.wind[0] && dy === G.wind[1];
      const chance = n.oil ? 0.95 : downwind ? 0.85 : 0.38;
      if (rng() < chance) igniting.push(n);
    }
  }
  for (const n of igniting) n.fire = n.oil ? 4 : 3;
  return igniting.length;
}

export function tickFire() {
  for (const t of G.tiles) {
    if (t.fire > 0) {
      t.fire -= 1;
      if (t.fire === 0) { t.scorched = true; t.oil = false; }
    }
  }
}

export { MAP_W, MAP_H };
