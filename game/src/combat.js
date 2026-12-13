// combat.js — damage forecasts, hit rolls with reasons, knockback and fall damage.

import { G, tileAt, unitAt, terrainOf, logLine } from './state.js';
import { manhattan } from './board.js';
import { sfx } from './audio.js';

export function addFloater(unit, text, color, big = false) {
  G.floaters.push({ x: unit.x, y: unit.y, text, color, t: 0, big, seed: Math.random() * 6 });
}
export function burst(x, y, color, n = 14, speed = 60) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    G.particles.push({ x, y, vx: Math.cos(a) * speed * Math.random(), vy: -30 - Math.random() * 70, t: 0, life: 0.5 + Math.random() * 0.6, color, size: 2 + Math.random() * 3 });
  }
}

// Where a knockback would land the defender, and what the fall costs.
export function knockbackResult(attacker, defender, tiles) {
  if (!tiles) return null;
  const dx = Math.sign(defender.x - attacker.x), dy = Math.sign(defender.y - attacker.y);
  let cx = defender.x, cy = defender.y, fall = 0, intoFire = false, blocked = false;
  for (let i = 0; i < tiles; i++) {
    const next = tileAt(cx + dx, cy + dy);
    if (!next || terrainOf(next).blocks || unitAt(next.x, next.y)) { blocked = true; break; }
    const drop = tileAt(cx, cy).height - next.height;
    if (drop > 0) fall += drop * 4;
    cx = next.x; cy = next.y;
    if (next.fire > 0) intoFire = true;
  }
  if (cx === defender.x && cy === defender.y) return { x: cx, y: cy, fall: 0, intoFire: false, blocked: true };
  return { x: cx, y: cy, fall, intoFire, blocked };
}

// The forecast panel's numbers: hit chance, damage, counter, and every bonus named.
export function forecast(attacker, defender, ability) {
  const aTile = tileAt(attacker.x, attacker.y), dTile = tileAt(defender.x, defender.y);
  const heightDiff = aTile.height - dTile.height;
  const notes = [];
  let damage = ability.power + Math.max(0, attacker.atk - 8);
  if (heightDiff > 0) { damage += heightDiff * 2; notes.push(`Height +${heightDiff * 2}`); }
  if (heightDiff < 0) { damage += heightDiff; notes.push(`Uphill ${heightDiff}`); }
  if (ability.charge && heightDiff > 0) { damage += 3; notes.push('Downhill charge +3'); }
  const def = ability.pierce ? 0 : Math.max(0, defender.def - defender.shred);
  if (def > 0) notes.push(`Armour −${def}`);
  damage = Math.max(1, damage - def);

  let hit = 92;
  const cover = terrainOf(dTile).cover;
  if (cover) { hit -= cover; notes.push(`Cover −${cover}% hit`); }
  if (heightDiff < 0) hit -= 10;
  if (defender.evade) { hit -= defender.evade; notes.push(`Smoke −${defender.evade}% hit`); }
  if (dTile.fire > 0) notes.push('Target burning +4/round');
  hit = Math.max(35, Math.min(100, hit));

  const kb = knockbackResult(attacker, defender, ability.knock || 0);
  if (kb && kb.fall > 0) notes.push(`Fall +${kb.fall} dmg`);
  if (kb && kb.intoFire) notes.push('Knocked into FIRE +5');
  if (ability.burn) notes.push(`Burns ${ability.burn} rounds`);
  if (ability.root) notes.push('Roots in place');
  if (ability.slow) notes.push('Slows movement');
  if (ability.shred) notes.push(`Armour −${ability.shred}`);

  let counter = null;
  const dist = manhattan(attacker, defender);
  const [clo, chi] = defender.range || [1, 1];
  if (defender.side !== attacker.side && dist >= clo && dist <= chi && defender.hp > damage) {
    counter = { damage: Math.max(1, defender.atk - attacker.def), hit: 85 };
  }
  const crit = 10 + (ability.critBonus || 0) + (heightDiff > 0 ? 10 : 0);
  return { attacker, defender, ability, hit, damage, crit, counter, notes, kb, lethal: damage >= defender.hp + defender.shield };
}

export function hurt(unit, amount, label, color = '#ffd24f') {
  let left = amount;
  if (unit.shield > 0) {
    const absorbed = Math.min(unit.shield, left);
    unit.shield -= absorbed; left -= absorbed;
    if (absorbed) addFloater(unit, `🛡 −${absorbed}`, '#9ad8ff');
  }
  unit.hp -= left;
  unit.flash = 0.35;
  addFloater(unit, label || `−${amount}`, color, amount >= 12);
  burst(unit.x, unit.y, color, amount >= 12 ? 22 : 12);
  if (unit.hp <= 0 && !unit.dead) {
    unit.dead = true; unit.deathT = 0.9;
    addFloater(unit, '✝ DOWN', '#ff6e6e', true);
    burst(unit.x, unit.y, '#ffffff', 26, 90);
    logLine(`${unit.name} is down!`);
    if (unit.side === 'foe') G.kills += 1; else G.losses += 1;
    sfx('down');
  }
}

// Resolves one attack. Returns a short report; miss reasons are always explained.
export function resolveAttack(attacker, defender, ability, rng = Math.random) {
  const f = forecast(attacker, defender, ability);
  attacker.lunge = 0.3;
  sfx(ability.range[1] > 1 ? 'shoot' : 'hit');
  const roll = rng() * 100;
  if (roll > f.hit) {
    const why = terrainOf(tileAt(defender.x, defender.y)).cover ? 'cover!' : defender.evade ? 'smoke!' : 'dodged!';
    addFloater(defender, `MISS — ${why}`, '#cfd6ff', true);
    logLine(`${attacker.name} missed ${defender.name} (${why})`);
    sfx('miss');
    return { hit: false, forecast: f };
  }
  let damage = f.damage;
  const crit = rng() * 100 < f.crit;
  if (crit) { damage = Math.round(damage * 1.6); addFloater(defender, 'CRITICAL!', '#ff9a3d', true); G.shake = 0.25; }
  hurt(defender, damage, `−${damage}${crit ? '!' : ''}`, crit ? '#ff9a3d' : '#ffd24f');
  if (ability.burn) defender.burn = Math.max(defender.burn, ability.burn);
  if (ability.slow) defender.slow = Math.max(defender.slow, ability.slow);
  if (ability.root) defender.root = Math.max(defender.root, ability.root);
  if (ability.shred) defender.shred += ability.shred;
  if (ability.aoe) splash(attacker, defender, ability, damage);
  if (f.kb && !defender.dead && (f.kb.x !== defender.x || f.kb.y !== defender.y)) {
    defender.x = f.kb.x; defender.y = f.kb.y; defender.hop = 0.4;
    if (f.kb.fall) hurt(defender, f.kb.fall, `FALL −${f.kb.fall}`, '#ffb36e');
    if (f.kb.intoFire) hurt(defender, 5, 'INTO FIRE −5', '#ff6e3d');
  }
  logLine(`${attacker.name} ${ability.name} → ${defender.name} −${damage}`);
  return { hit: true, damage, forecast: f };
}

function splash(attacker, center, ability, mainDamage) {
  for (const u of G.units) {
    if (u.dead || u === center || u.side === attacker.side) continue;
    if (Math.abs(u.x - center.x) + Math.abs(u.y - center.y) <= ability.aoe) {
      hurt(u, Math.max(1, Math.round(mainDamage / 2)), 'SPLASH', '#ffab6e');
      if (ability.burn) u.burn = Math.max(u.burn, ability.burn);
      if (ability.slow) u.slow = Math.max(u.slow, ability.slow);
    }
  }
  burst(center.x, center.y, '#ff8a3d', 30, 110);
}

// Support abilities: heal, shield, douse, dash, ignite a line, oil a tile.
export function resolveSupport(caster, target, ability, tile) {
  caster.lunge = 0.3;
  if (ability.kind === 'heal' && target) {
    const healed = Math.min(ability.power, target.maxHp - target.hp);
    target.hp += healed; target.burn = 0;
    addFloater(target, `✚ +${healed}`, '#8affa8', true);
    burst(target.x, target.y, '#8affa8', 16, 50);
    sfx('heal');
    logLine(`${caster.name} mends ${target.name} +${healed}`);
  }
  if (ability.kind === 'buff' && target) {
    target.shield += ability.shield || 0;
    addFloater(target, `🛡 +${ability.shield}`, '#9ad8ff', true);
    sfx('buff');
  }
  if (ability.kind === 'self') {
    if (ability.shield) { caster.shield += ability.shield; addFloater(caster, `🛡 +${ability.shield}`, '#9ad8ff', true); }
    if (ability.evade) { caster.evade = ability.evade; addFloater(caster, '💨 SMOKE', '#cfd6ff', true); }
    if (ability.dash) { caster.move += 0; caster.dashBonus = ability.dash; addFloater(caster, `+${ability.dash} MOVE`, '#b48ce8', true); }
    if (ability.aoe && ability.power) {
      for (const u of G.units) {
        if (!u.dead && u.side !== caster.side && manhattan(u, caster) <= ability.aoe) {
          hurt(u, ability.power, `NOVA −${ability.power}`, '#ff8a3d');
          const kb = knockbackResult(caster, u, ability.knock || 0);
          if (kb && !u.dead) { u.x = kb.x; u.y = kb.y; u.hop = 0.4; }
        }
      }
      burst(caster.x, caster.y, '#ff8a3d', 36, 130); G.shake = 0.3; sfx('boom');
    }
    if (ability.douse) {
      for (const t of G.tiles) if (Math.abs(t.x - caster.x) + Math.abs(t.y - caster.y) <= (ability.aoe || 1) && t.fire > 0) { t.fire = 0; t.scorched = true; }
      for (const u of G.units) if (!u.dead && u.side === caster.side && manhattan(u, caster) <= (ability.aoe || 1)) {
        u.burn = 0; if (ability.shield) u.shield += ability.shield;
      }
      addFloater(caster, '🌧 DOUSED', '#9ad8ff', true); sfx('heal');
    }
    if (!ability.aoe) sfx('buff');
  }
  if (ability.kind === 'terrain' && tile) {
    if (ability.igniteLine) {
      const dx = Math.sign(tile.x - caster.x), dy = Math.sign(tile.y - caster.y);
      for (let i = 0; i < 3; i++) {
        const t = tileAt(tile.x + dx * i, tile.y + dy * i);
        if (t && terrainOf(t).flammable) t.fire = 3;
        const u = t && unitAt(t.x, t.y);
        if (u && u.side !== caster.side) hurt(u, ability.power, '🔥', '#ff8a3d');
      }
      burst(tile.x, tile.y, '#ff8a3d', 30, 100); sfx('boom');
      logLine(`${caster.name} raises a fire wall`);
    }
    if (ability.oil) {
      tile.oil = true;
      addFloater(caster, '🛢 OIL — ignite it!', '#e86e9a', true);
      const u = unitAt(tile.x, tile.y);
      if (u && u.side !== caster.side) hurt(u, ability.power, 'ACID', '#e86e9a');
      sfx('buff');
    }
  }
}
