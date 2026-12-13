// flow.js — turn order of play: player phase, enemy phase, fire, objectives.

import { G, heroes, foes, tileAt, mapDef, logLine, banner, makeUnit } from './state.js';
import { spreadFire, tickFire, movementRange, manhattan } from './board.js';
import { resolveAttack, hurt, addFloater } from './combat.js';
import { computeIntents, planMove, foeAbility } from './ai.js';
import { sfx } from './audio.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function beginPlayerPhase() {
  G.phase = 'player';
  for (const u of heroes()) { u.moved = false; u.acted = false; u.evade = 0; u.dashBonus = 0; }
  computeIntents();
  banner(`ROUND ${G.round} — YOUR MOVE`);
  sfx('turn');
}

export async function endPlayerTurn() {
  if (G.busy || G.screen !== 'battle' || G.phase !== 'player') return;
  G.selected = null; G.forecast = null; G.moveTiles = new Map(); G.attackTiles = new Set();
  if (checkObjectives()) return;
  G.busy = true; G.phase = 'enemy';
  banner('ENEMY PHASE');
  await sleep(650);
  for (const foe of foes().slice()) {
    if (foe.dead || G.screen !== 'battle') continue;
    await enemyAct(foe);
    if (checkObjectives()) { G.busy = false; return; }
    await sleep(320);
  }
  await roundEnd();
  G.busy = false;
  if (G.screen === 'battle') beginPlayerPhase();
}

async function enemyAct(foe) {
  if (foe.root > 0) { addFloater(foe, '🌿 ROOTED', '#8affa8', true); foe.root -= 1; return; }
  const plan = planMove(foe);
  if (plan.tile && (plan.tile.x !== foe.x || plan.tile.y !== foe.y)) {
    foe.x = plan.tile.x; foe.y = plan.tile.y; foe.hop = 0.45;
    sfx('move');
    await sleep(380);
  }
  const target = plan.target && !plan.target.dead ? plan.target : null;
  const [lo, hi] = foe.range;
  if (target && manhattan(foe, target) >= lo && manhattan(foe, target) <= hi) {
    resolveAttack(foe, target, foeAbility(foe));
    await sleep(420);
    return;
  }
  // No hero in reach on a defend map: batter the gate instead.
  if (mapDef().objective === 'defend') {
    const gate = G.tiles.find((t) => t.ch === 'g');
    if (gate && Math.abs(foe.x - gate.x) + Math.abs(foe.y - gate.y) <= 1) {
      G.gateHp -= foe.atk;
      foe.lunge = 0.3; G.shake = 0.2;
      addFloater(foe, `GATE −${foe.atk} (HP ${Math.max(0, G.gateHp)})`, '#ffab6e', true);
      logLine(`${foe.name} batters the gate — ${Math.max(0, G.gateHp)} HP left`);
      sfx('hit');
      await sleep(420);
    }
  }
}

async function roundEnd() {
  banner('🔥 THE FIRE SPREADS');
  sfx('fire');
  const lit = spreadFire(Math.random);
  if (lit) logLine(`Fire spreads to ${lit} new tile${lit > 1 ? 's' : ''} (wind ${windName()})`);
  await sleep(600);
  // Burning ground and burning units hurt at round end.
  for (const u of G.units) {
    if (u.dead) continue;
    const tile = tileAt(u.x, u.y);
    if (tile.fire > 0) hurt(u, 4, '🔥 −4', '#ff6e3d');
    else if (u.burn > 0) { hurt(u, 3, 'BURN −3', '#ff8a3d'); u.burn -= 1; }
    if (u.slow > 0) u.slow -= 1;
    for (let i = 0; i < 3; i++) if (u.cooldowns[i] > 0) u.cooldowns[i] -= 1;
  }
  tickFire();
  // The miller walks his route while you keep him breathing.
  if (G.escort && !G.escort.dead) {
    const dest = mapDef().escort.to;
    const options = [...movementRange(G.escort).values()];
    options.sort((a, b) =>
      (Math.abs(a.tile.x - dest[0]) + Math.abs(a.tile.y - dest[1])) -
      (Math.abs(b.tile.x - dest[0]) + Math.abs(b.tile.y - dest[1])));
    if (options.length) {
      G.escort.x = options[0].tile.x; G.escort.y = options[0].tile.y; G.escort.hop = 0.45;
      logLine('Miller Bram hurries toward the bridge');
    }
  }
  G.round += 1;
  for (const wave of mapDef().reinforcements || []) {
    if (wave.round === G.round) {
      for (const [kind, x, y] of wave.foes) G.units.push(makeUnit('foe', kind, x, y));
      banner('⚠ REINFORCEMENTS');
      logLine('More raiders pour in from the east!');
    }
  }
  checkObjectives();
}

export function windName() {
  const [wx, wy] = G.wind;
  if (wx === 1 && wy === 0) return 'east →';
  if (wx === -1 && wy === 0) return 'west ←';
  if (wx === 0 && wy === 1) return 'south ↓';
  if (wx === 0 && wy === -1) return 'north ↑';
  if (wx === 1 && wy === 1) return 'south-east ↘';
  if (wx === -1 && wy === 1) return 'south-west ↙';
  return 'shifting';
}

// Returns true when the battle ended (victory or defeat screen shown).
export function checkObjectives() {
  if (G.screen !== 'battle') return true;
  const def = mapDef();
  const squadAlive = heroes().filter((u) => !u.npc).length;
  let won = false, lost = false, why = '';
  if (squadAlive === 0) { lost = true; why = 'The squad has fallen.'; }
  else if (def.objective === 'rout' && foes().length === 0) { won = true; why = 'Every raider routed.'; }
  else if (def.objective === 'defend') {
    if (G.gateHp <= 0) { lost = true; why = 'The gate burned down.'; }
    else if (G.round > def.rounds) { won = true; why = `The gate held ${def.rounds} rounds.`; }
    else if (foes().length === 0) { won = true; why = 'Attackers routed early.'; }
  } else if (def.objective === 'escort') {
    if (!G.escort || G.escort.dead) { lost = true; why = 'Miller Bram did not make it.'; }
    else if (G.escort.x >= def.escort.to[0] - 1) { won = true; why = 'The miller crossed the bridge.'; }
  } else if (def.objective === 'seize') {
    const onShrine = heroes().some((u) => !u.npc && tileAt(u.x, u.y).ch === 't' && u.acted);
    if (onShrine) { won = true; why = 'The shrine is seized.'; }
    else if (foes().length === 0) { won = true; why = 'Defenders routed.'; }
  }
  if (!won && !lost) return false;
  G.result = { won, why, rounds: G.round, losses: G.losses, kills: G.kills };
  if (won) {
    const stars = 1 + (G.losses === 0 ? 1 : 0) + (G.round <= 6 ? 1 : 0);
    G.result.stars = stars;
    G.stars[G.mapIndex] = Math.max(G.stars[G.mapIndex] || 0, stars);
    G.screen = 'victory'; sfx('win');
  } else {
    G.screen = 'defeat'; sfx('lose');
  }
  return true;
}
