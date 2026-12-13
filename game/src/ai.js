// ai.js — enemy intents (shown above heads) and enemy decision-making.
// Enemies path around fire, prefer high ground, and focus wounded heroes.

import { G, tileAt, heroes, foes, mapDef } from './state.js';
import { movementRange, manhattan } from './board.js';
import { ENEMY_KINDS } from './classes.js';

function targetScore(foe, hero) {
  let score = 100 - hero.hp; // focus the wounded
  if (hero.hp <= foe.atk) score += 60; // finish kills
  if (hero.npc) score += 45; // the miller is worth hunting
  score -= manhattan(foe, hero) * 4;
  return score;
}

export function pickTarget(foe) {
  const list = heroes();
  if (!list.length) return null;
  return list.slice().sort((a, b) => targetScore(foe, b) - targetScore(foe, a))[0];
}

// Intent shown during the player phase: who this enemy means to hit, for how much.
export function computeIntents() {
  for (const foe of foes()) {
    const target = pickTarget(foe);
    if (!target) { foe.intent = null; continue; }
    const kind = ENEMY_KINDS[foe.kind];
    const dmg = Math.max(1, foe.atk - target.def);
    foe.intent = {
      targetName: target.npc ? 'Miller' : target.name,
      damage: dmg,
      icon: kind.burn ? '🔥' : kind.range[1] > 1 ? '🏹' : '⚔',
      lethal: dmg >= target.hp,
    };
  }
}

// Best tile to move to: in range of the target if possible, high, not burning.
export function planMove(foe) {
  const target = pickTarget(foe);
  const options = [...movementRange(foe).values()];
  if (!options.length) return { tile: tileAt(foe.x, foe.y), target };
  let best = options[0], bestScore = -Infinity;
  const [lo, hi] = foe.range;
  for (const opt of options) {
    const t = opt.tile;
    let score = t.height * 14 - opt.cost;
    if (t.fire > 0) score -= 90;
    if (t.oil) score -= 12;
    if (target) {
      const d = Math.abs(t.x - target.x) + Math.abs(t.y - target.y);
      if (d >= lo && d <= hi) score += 120 + (t.height - tileAt(target.x, target.y).height) * 10;
      score -= d * 9;
    }
    if (mapDef().objective === 'defend') {
      const gate = G.tiles.find((gt) => gt.ch === 'g');
      if (gate) score -= (Math.abs(t.x - gate.x) + Math.abs(t.y - gate.y)) * 3;
    }
    if (score > bestScore) { bestScore = score; best = opt; }
  }
  return { tile: best.tile, path: best.path, target };
}

export function foeAbility(foe) {
  const kind = ENEMY_KINDS[foe.kind];
  return {
    id: 'foe-attack', name: kind.burn ? 'Ember Spit' : kind.range[1] > 1 ? 'Ash Arrow' : 'Raider Strike',
    icon: '⚔', range: kind.range, power: foe.atk, cd: 0, kind: 'attack',
    knock: kind.knock || 0, burn: kind.burn || 0,
  };
}
