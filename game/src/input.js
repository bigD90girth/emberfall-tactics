// input.js — mouse, keyboard and touch: select, move, forecast, confirm, undo.

import { G, unitAt, tileAt, startBattle, logLine } from './state.js';
import { movementRange, attackTiles, pickTile, manhattan } from './board.js';
import { forecast, resolveAttack, resolveSupport } from './combat.js';
import { endPlayerTurn, checkObjectives, beginPlayerPhase } from './flow.js';
import { computeIntents } from './ai.js';
import { sfx, unlockAudio } from './audio.js';

export function refreshRanges() {
  const unit = G.selected;
  if (!unit || unit.acted) { G.moveTiles = new Map(); G.attackTiles = new Set(); return; }
  G.moveTiles = unit.moved || unit.root > 0 ? new Map() : movementRange(unit);
  const ability = unit.abilities[G.ability];
  G.attackTiles = ability && unit.cooldowns[G.ability] === 0 ? attackTiles(unit, ability) : new Set();
}

export function selectUnit(unit) {
  G.selected = unit;
  G.inspect = unit;
  G.ability = 0;
  G.forecast = null;
  if (unit) { G.cursor = { x: unit.x, y: unit.y }; sfx('select'); }
  refreshRanges();
}

function finishUnit(unit) {
  unit.acted = true;
  unit.dashBonus = 0;
  G.forecast = null;
  const next = G.units.find((u) => u.side === 'hero' && !u.npc && !u.dead && !u.acted);
  selectUnit(next || null);
  computeIntents();
  checkObjectives();
}

export function confirmAttack() {
  const f = G.forecast;
  if (!f) return;
  const { attacker, defender, ability } = f;
  G.forecast = null;
  resolveAttack(attacker, defender, ability);
  if (f.counter && !defender.dead && !attacker.dead) {
    const counterAbility = { name: 'Counter', icon: '↩', range: defender.range, power: defender.atk, cd: 0, kind: 'attack' };
    setTimeout(() => { if (!attacker.dead && !defender.dead) resolveAttack(defender, attacker, counterAbility); }, 380);
  }
  attacker.cooldowns[G.ability] = ability.cd;
  finishUnit(attacker);
}

function useSupport(caster, target, ability, tile) {
  resolveSupport(caster, target, ability, tile);
  caster.cooldowns[G.ability] = ability.cd;
  // Smoke Step / dash grants a second move instead of ending the turn.
  if (ability.dash) {
    caster.moved = false;
    caster.move += ability.dash;
    setTimeout(() => { caster.move -= ability.dash; }, 0);
    caster.dashLeft = ability.dash;
    selectUnit(caster);
    G.moveTiles = movementRange(caster);
    logLine(`${caster.name} slips through smoke — move again!`);
    return;
  }
  finishUnit(caster);
}

function clickBattleTile(tile) {
  if (G.busy || G.phase !== 'player' || !tile) return;
  G.cursor = { x: tile.x, y: tile.y };
  const clicked = unitAt(tile.x, tile.y);
  const unit = G.selected;

  if (G.forecast) {
    if (clicked === G.forecast.defender) { confirmAttack(); return; }
    G.forecast = null; // clicking elsewhere re-aims
  }
  if (clicked && clicked.side === 'hero' && !clicked.npc) {
    // Heal/buff targeting takes priority over re-selecting.
    if (unit && unit !== clicked && !unit.acted) {
      const ability = unit.abilities[G.ability];
      if ((ability.kind === 'heal' || ability.kind === 'buff') &&
          manhattan(unit, clicked) <= ability.range[1] && unit.cooldowns[G.ability] === 0) {
        useSupport(unit, clicked, ability, tile);
        return;
      }
    }
    selectUnit(clicked.acted ? null : clicked);
    G.inspect = clicked;
    return;
  }
  if (!unit || unit.acted) { G.inspect = clicked; return; }
  const ability = unit.abilities[G.ability];
  const key = `${tile.x},${tile.y}`;

  if (clicked && clicked.side === 'foe' && G.attackTiles.has(key) && ability.kind === 'attack') {
    G.forecast = forecast(unit, clicked, ability);
    G.forecastT = 0;
    sfx('select');
    return;
  }
  if (ability.kind === 'terrain' && G.attackTiles.has(key) && unit.cooldowns[G.ability] === 0) {
    useSupport(unit, clicked, ability, tile);
    return;
  }
  if ((ability.kind === 'heal' || ability.kind === 'buff') && clicked === unit) {
    useSupport(unit, unit, ability, tile);
    return;
  }
  if (ability.kind === 'self' && tile.x === unit.x && tile.y === unit.y && unit.cooldowns[G.ability] === 0) {
    useSupport(unit, unit, ability, tile);
    return;
  }
  if (!unit.moved && unit.root === 0 && G.moveTiles.has(key) && !clicked) {
    unit.fromX = unit.x; unit.fromY = unit.y;
    unit.x = tile.x; unit.y = tile.y;
    unit.moved = true; unit.hop = 0.45;
    sfx('move');
    if (tile.fire > 0) logLine(`${unit.name} stands in fire — 4 dmg at round end!`);
    refreshRanges();
    computeIntents();
    return;
  }
  G.inspect = clicked;
}

export function undoMove() {
  const unit = G.selected;
  if (!unit || !unit.moved || unit.acted) return;
  unit.x = unit.fromX; unit.y = unit.fromY; unit.moved = false; unit.hop = 0.4;
  G.forecast = null;
  sfx('move');
  refreshRanges();
  computeIntents();
  logLine(`${unit.name} takes the move back`);
}

function handleButton(id, data) {
  sfx('select');
  switch (id) {
    case 'to-roster': G.screen = 'roster'; break;
    case 'back-title': G.screen = 'title'; break;
    case 'roster-card': {
      const i = G.squad.indexOf(data);
      if (i >= 0) G.squad.splice(i, 1);
      else if (G.squad.length < 4) G.squad.push(data);
      else G.squad[G.squad.length - 1] = data;
      break;
    }
    case 'start-battle':
      startBattle(G.mapIndex, G.squad);
      beginPlayerPhase();
      break;
    case 'end-turn': endPlayerTurn(); break;
    case 'ability': G.ability = data; G.forecast = null; refreshRanges(); break;
    case 'confirm-attack': confirmAttack(); break;
    case 'cancel-attack': G.forecast = null; break;
    case 'undo-move': undoMove(); break;
    case 'wait-unit': if (G.selected) finishUnit(G.selected); break;
    case 'to-upgrade': G.screen = 'upgrade'; break;
    case 'boon':
      if (data === 'hp') G.boons.hp += 6;
      else G.boons[data] += 1;
      G.mapIndex = Math.min(9, G.mapIndex + 1);
      G.screen = 'roster';
      break;
    case 'replay-map': case 'retry-map':
      startBattle(G.mapIndex, G.squad); beginPlayerPhase(); break;
    case 'campaign-won': G.screen = 'campaign-won'; break;
    case 'new-campaign':
      G.mapIndex = 0; G.boons = { hp: 0, atk: 0, move: 0 }; G.stars = [];
      G.screen = 'roster';
      break;
  }
}

export function onPointerDown(mx, my) {
  unlockAudio();
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
      handleButton(b.id, b.data);
      return;
    }
  }
  if (G.screen === 'battle') clickBattleTile(pickTile(mx, my));
}

export function onPointerMove(mx, my) {
  G.mouse = { x: mx, y: my };
  G.hover = G.screen === 'battle' ? pickTile(mx, my) : null;
}

export function onKey(key) {
  unlockAudio();
  if (G.screen === 'title' && (key === 'Enter' || key === ' ')) { G.screen = 'roster'; return; }
  if (G.screen === 'roster' && key === 'Enter' && G.squad.length === 4) {
    startBattle(G.mapIndex, G.squad); beginPlayerPhase(); return;
  }
  if (G.screen !== 'battle') return;
  const cursor = G.cursor;
  if (key === 'ArrowLeft') cursor.x = Math.max(0, cursor.x - 1);
  else if (key === 'ArrowRight') cursor.x = Math.min(11, cursor.x + 1);
  else if (key === 'ArrowUp') cursor.y = Math.max(0, cursor.y - 1);
  else if (key === 'ArrowDown') cursor.y = Math.min(8, cursor.y + 1);
  else if (key === 'Enter') {
    if (G.forecast) confirmAttack();
    else clickBattleTile(tileAt(cursor.x, cursor.y));
  }
  else if (key === 'Escape') { G.forecast = null; selectUnit(null); }
  else if (key === 'e' || key === 'E' || key === ' ') endPlayerTurn();
  else if (key === 'u' || key === 'U') undoMove();
  else if (key === 'Tab') {
    const ready = G.units.filter((u) => u.side === 'hero' && !u.npc && !u.dead && !u.acted);
    if (ready.length) {
      const i = ready.indexOf(G.selected);
      selectUnit(ready[(i + 1) % ready.length]);
    }
  }
  else if (['1', '2', '3'].includes(key) && G.selected) {
    G.ability = Number(key) - 1; G.forecast = null; refreshRanges();
  }
}
