// shots.js — seeded demo states for screenshots (?shot=cover|roster|summit|victory).
// Real renders of the game's own code: a mid-battle moment, frozen for the camera.

import { G, startBattle, tileAt, logLine } from './state.js';
import { forecast, addFloater, burst } from './combat.js';
import { computeIntents } from './ai.js';
import { selectUnit, refreshRanges } from './input.js';

function place(unit, x, y, hp) {
  unit.x = x; unit.y = y; unit.px = x; unit.py = y; unit.fromX = x; unit.fromY = y;
  if (hp) unit.hp = hp;
  return unit;
}
function ignite(x, y) { const t = tileAt(x, y); if (t) t.fire = 3; }
function freezeFloaters() { for (const f of G.floaters) f.t = 0.32; }

function coverShot() {
  startBattle(4, ['lancer', 'archer', 'pyro', 'knight']);
  const [lancer, archer, pyro, knight] = G.units;
  place(lancer, 6, 4, 26); place(archer, 6, 1, 24); place(pyro, 5, 6, 19); place(knight, 7, 6, 31);
  const foes = G.units.filter((u) => u.side === 'foe');
  // map foes: raider, bowman, raider, brute, cultist
  place(foes[0], 8, 3, 14); place(foes[1], 10, 4, 18); place(foes[2], 7, 1, 22);
  place(foes[3], 4, 4, 11); place(foes[4], 9, 6, 12);
  foes[3].burn = 2; foes[0].shield = 0; knight.shield = 8;
  ignite(3, 4); ignite(8, 2); ignite(7, 3); ignite(2, 6);
  ignite(6, 6); ignite(6, 2); ignite(2, 2); ignite(7, 7);
  G.round = 4;
  G.log = [];
  logLine('Pyromancer Ember Bolt → Cinder Brute −9, burning!');
  logLine('Fire spreads east with the wind');
  logLine('Archer holds the high terrace (+range)');
  computeIntents();
  selectUnit(lancer);
  G.ability = 1; // Downhill Charge
  refreshRanges();
  G.forecast = forecast(lancer, foes[3], lancer.abilities[1]);
  G.forecastT = 1;
  // the kill moment, frozen mid-lunge: brute flashing, sparks in the air
  lancer.lunge = 0.16; foes[3].flash = 0.1;
  burst(foes[3].x, foes[3].y, '#ffb36e', 26, 95);
  burst(foes[0].x, foes[0].y, '#ffd24f', 16, 75);
  for (const p of G.particles) p.t = 0.12 + (p.vx % 1 + 1) % 1 * 0.4;
  addFloater(foes[0], '−9', '#ffd24f', true);
  addFloater(knight, '🛡 +8', '#9ad8ff');
  freezeFloaters();
  G.message = ''; G.messageT = 0;
}

function summitShot() {
  startBattle(7, ['knight', 'archer', 'cleric', 'rogue']);
  const [knight, archer, cleric, rogue] = G.units;
  place(knight, 6, 3, 29); place(archer, 5, 5, 21); place(cleric, 4, 4, 26); place(rogue, 6, 6, 18);
  const foes = G.units.filter((u) => u.side === 'foe');
  place(foes[0], 7, 2, 16); place(foes[1], 7, 6, 22); place(foes[2], 9, 1, 18);
  place(foes[3], 9, 7, 12); place(foes[4], 5, 3, 31);
  ignite(4, 3); ignite(3, 1); ignite(3, 7);
  G.round = 5;
  G.log = [];
  logLine('Shrine steps: height 3 vs height 2');
  logLine('Ledge Shove sends foes down — fall damage!');
  computeIntents();
  selectUnit(knight);
  G.ability = 1; // Ledge Shove
  refreshRanges();
  G.forecast = forecast(knight, foes[4], knight.abilities[1]);
  G.forecastT = 1;
  addFloater(foes[0], '−11 CRIT!', '#ff9a3d');
  freezeFloaters();
  G.message = ''; G.messageT = 0;
}

export function applyShot(name) {
  G.shot = name;
  if (name === 'cover') coverShot();
  else if (name === 'summit') summitShot();
  else if (name === 'roster') { G.mapIndex = 0; G.squad = ['knight', 'archer', 'pyro', 'lancer']; G.screen = 'roster'; }
  else if (name === 'victory') {
    G.mapIndex = 4;
    G.result = { won: true, stars: 3, rounds: 5, losses: 0, kills: 5, why: 'Every raider routed.' };
    G.screen = 'victory';
  } else if (name === 'title') G.screen = 'title';
  G.time = 2.0;
}
