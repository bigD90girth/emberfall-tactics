// render-units.js — distinct class silhouettes, HP bars, status pips, intent bubbles.
// Rim light and a warm glow keep every unit readable against the dusk board.

import { G, tileAt } from './state.js';
import { iso } from './board.js';
import { roundRect } from './render-board.js';

export function unitScreenPos(unit) {
  const tile = tileAt(unit.x, unit.y);
  const height = tile ? tile.height : 0;
  const { sx, sy } = iso(unit.px, unit.py, height);
  const hopLift = unit.hop > 0 ? Math.sin((0.45 - Math.min(0.45, unit.hop)) / 0.45 * Math.PI) * 16 : 0;
  const idle = Math.sin(G.time * 2.4 + unit.uid * 1.7) * 1.6;
  const selectedLift = G.selected === unit ? 7 + Math.sin(G.time * 4) * 2 : 0;
  return { sx, sy: sy - hopLift - selectedLift, baseSy: sy, idle };
}

function drawWeapon(ctx, unit, x, y, dir) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.lineCap = 'round';
  switch (unit.weapon) {
    case 'sword':
      ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(10, -26); ctx.lineTo(26, -46); ctx.stroke();
      ctx.strokeStyle = '#c9a24f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(6, -22); ctx.lineTo(14, -30); ctx.stroke(); break;
    case 'bow':
      ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(16, -30, 17, -1.25, 1.25); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,210,0.85)'; ctx.lineWidth = 1.2;
      const bx = 16 + Math.cos(1.25) * 17, by = Math.sin(1.25) * 17;
      ctx.beginPath(); ctx.moveTo(bx, -30 - by); ctx.lineTo(bx, -30 + by); ctx.stroke();
      ctx.strokeStyle = '#e8d9b0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(2, -30); ctx.lineTo(28, -30); ctx.stroke(); break;
    case 'staff':
      ctx.strokeStyle = '#6e4c30'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(18, -52); ctx.stroke();
      ctx.fillStyle = unit.side === 'hero' ? '#ffb36e' : '#ff6e4f';
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(19, -56, 6.5, 0, 7); ctx.fill(); ctx.shadowBlur = 0; break;
    case 'mace':
      ctx.strokeStyle = '#7a6a55'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(10, -20); ctx.lineTo(22, -40); ctx.stroke();
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(24, -44, 7.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9a24f';
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2;
        ctx.beginPath(); ctx.arc(24 + Math.cos(a) * 8, -44 + Math.sin(a) * 8, 2.2, 0, 7); ctx.fill();
      } break;
    case 'dagger':
      ctx.strokeStyle = '#dfe6f4'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(10, -24); ctx.lineTo(22, -34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -24); ctx.lineTo(-20, -16); ctx.stroke(); break;
    case 'lance':
      ctx.strokeStyle = '#a88a5f'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(34, -44); ctx.stroke();
      ctx.fillStyle = '#e8ecf4';
      ctx.beginPath(); ctx.moveTo(34, -44); ctx.lineTo(44, -52); ctx.lineTo(38, -38); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6ec3e8';
      ctx.beginPath(); ctx.moveTo(28, -40); ctx.lineTo(16, -30); ctx.lineTo(30, -32); ctx.closePath(); ctx.fill(); break;
    case 'axe':
      ctx.strokeStyle = '#6e4c30'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(10, -16); ctx.lineTo(22, -44); ctx.stroke();
      ctx.fillStyle = '#c7cedb';
      ctx.beginPath(); ctx.moveTo(22, -48); ctx.quadraticCurveTo(38, -42, 34, -28);
      ctx.quadraticCurveTo(26, -34, 21, -34); ctx.closePath(); ctx.fill(); break;
    case 'flask':
      ctx.fillStyle = '#7fe8c9'; ctx.shadowColor = '#7fe8c9'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(17, -34, 7, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#c9a24f'; ctx.fillRect(14.5, -45, 5, 6); break;
    case 'fang':
      ctx.fillStyle = '#e8e2f4';
      ctx.beginPath(); ctx.moveTo(14, -22); ctx.lineTo(20, -12); ctx.lineTo(24, -22); ctx.closePath(); ctx.fill(); break;
    case 'sack':
      ctx.fillStyle = '#b89a6e'; ctx.beginPath(); ctx.ellipse(-14, -26, 9, 12, 0.3, 0, 7); ctx.fill(); break;
  }
  ctx.restore();
}

export function drawUnitFigure(ctx, unit, x, y, scale = 1, opts = {}) {
  const dir = unit.side === 'hero' ? 1 : -1;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  if (opts.ghost) ctx.globalAlpha = 0.45;
  const wolf = unit.kind === 'wolf';
  if (wolf) {
    ctx.fillStyle = unit.cloak;
    ctx.beginPath(); ctx.ellipse(0, -16, 20, 11, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(dir * 18, -24, 9, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(dir * 14, -31); ctx.lineTo(dir * 17, -40); ctx.lineTo(dir * 21, -31); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = unit.cloak; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-dir * 18, -20); ctx.quadraticCurveTo(-dir * 30, -30, -dir * 27, -12); ctx.stroke();
    ctx.fillStyle = '#ffb36e'; ctx.beginPath(); ctx.arc(dir * 21, -25, 2.2, 0, 7); ctx.fill();
    drawWeapon(ctx, unit, 0, 0, dir);
    ctx.restore();
    return;
  }
  // cloak body with a lit edge (rim light from the fire side)
  const body = ctx.createLinearGradient(-16, 0, 16, 0);
  body.addColorStop(0, unit.cloak); body.addColorStop(0.72, unit.cloak); body.addColorStop(1, unit.color);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-17, -30, -8, -40);
  ctx.lineTo(8, -40); ctx.quadraticCurveTo(17, -30, 15, 0);
  ctx.quadraticCurveTo(0, 5, -15, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(15,8,24,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  // hard rim light on the fire side, so silhouettes separate from the board
  ctx.strokeStyle = 'rgba(255,196,120,0.95)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -40); ctx.quadraticCurveTo(17, -30, 15, -2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,180,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, -48, 9.5, -0.9, 0.9); ctx.stroke();
  // sash / chest plate in class colour
  ctx.fillStyle = unit.color;
  ctx.beginPath(); ctx.moveTo(-9, -38); ctx.lineTo(9, -38); ctx.lineTo(5, -24); ctx.lineTo(-5, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(-9, -38, 18, 3);
  // head + hood/hair silhouette per class
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(0, -48, 9.5, 0, 7); ctx.fill();
  ctx.fillStyle = unit.cloak;
  ctx.beginPath(); ctx.arc(0, -50, 10.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  if (unit.kind === 'knight' || unit.kind === 'captain') { // helm plume
    ctx.fillStyle = unit.color;
    ctx.beginPath(); ctx.moveTo(-2, -60); ctx.quadraticCurveTo(12, -66, 14, -54);
    ctx.quadraticCurveTo(6, -58, 0, -54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c7cedb'; ctx.fillRect(-10, -54, 20, 5);
  } else if (unit.kind === 'emberlord') { // horned crown, lit from inside
    ctx.fillStyle = '#ffd24f'; ctx.shadowColor = '#ff8a3d'; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-10, -54); ctx.lineTo(-13, -72); ctx.lineTo(-4, -60); ctx.lineTo(0, -76);
    ctx.lineTo(4, -60); ctx.lineTo(13, -72); ctx.lineTo(10, -54); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
  } else if (unit.kind === 'pyro' || unit.kind === 'cultist') { // tall hat
    ctx.fillStyle = unit.cloak;
    ctx.beginPath(); ctx.moveTo(-11, -54); ctx.lineTo(3, -80); ctx.lineTo(11, -54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = unit.color; ctx.fillRect(-11, -56, 22, 4);
  } else if (unit.kind === 'cleric') { // halo lantern ring
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.4; ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.ellipse(0, -62, 9, 3.4, 0, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
  } else if (unit.kind === 'rogue') { // mask
    ctx.fillStyle = '#241f38'; ctx.fillRect(-9, -50, 18, 6);
  } else if (unit.kind === 'warden') { // antler circlet
    ctx.strokeStyle = '#c9b18e'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-7, -56); ctx.lineTo(-13, -68); ctx.moveTo(-10, -62); ctx.lineTo(-17, -64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(7, -56); ctx.lineTo(13, -68); ctx.moveTo(10, -62); ctx.lineTo(17, -64); ctx.stroke();
  } else if (unit.kind === 'alchemist') { // goggles
    ctx.fillStyle = '#33304d'; ctx.fillRect(-10, -52, 20, 6);
    ctx.fillStyle = '#7fe8c9';
    ctx.beginPath(); ctx.arc(-4.5, -49, 3.4, 0, 7); ctx.arc(4.5, -49, 3.4, 0, 7); ctx.fill();
  }
  // eyes
  ctx.fillStyle = '#241a20';
  ctx.beginPath(); ctx.arc(dir * 3.4 - 3, -47, 1.5, 0, 7); ctx.arc(dir * 3.4 + 3, -47, 1.5, 0, 7); ctx.fill();
  drawWeapon(ctx, unit, 0, 0, dir);
  if (unit.flash > 0) {
    ctx.globalAlpha = Math.min(0.85, unit.flash * 2.2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -30, 17, 32, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawIntentBubble(ctx, unit, sx, sy) {
  if (!unit.intent || G.phase !== 'player') return;
  const label = `${unit.intent.icon} ${unit.intent.damage} → ${unit.intent.targetName}`;
  ctx.font = 'bold 14px Georgia';
  const w = ctx.measureText(label).width + 18;
  const x = sx - w / 2, y = sy - 138;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  roundRect(ctx, x, y, w, 25, 12);
  ctx.fillStyle = unit.intent.lethal ? 'rgba(150,26,32,0.94)' : 'rgba(38,20,44,0.92)'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = unit.intent.lethal ? '#ff8a7a' : 'rgba(255,170,110,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 5, y + 25); ctx.lineTo(sx + 5, y + 25); ctx.lineTo(sx, y + 32); ctx.closePath();
  ctx.fillStyle = unit.intent.lethal ? 'rgba(150,26,32,0.94)' : 'rgba(38,20,44,0.92)'; ctx.fill();
  ctx.fillStyle = '#ffe9d2'; ctx.textAlign = 'center';
  ctx.fillText(label, sx, y + 17.5);
  ctx.restore();
}

export function drawUnits(ctx) {
  const sorted = G.units.slice().sort((a, b) => (a.px + a.py) - (b.px + b.py));
  for (const unit of sorted) {
    if (unit.dead && unit.deathT <= 0) continue;
    const { sx, sy, baseSy, idle } = unitScreenPos(unit);
    // shadow + team ring on the tile
    ctx.fillStyle = 'rgba(10,5,18,0.45)';
    ctx.beginPath(); ctx.ellipse(sx, baseSy + 4, 26, 10, 0, 0, 7); ctx.fill();
    const ringColor = unit.side === 'hero' ? '#57c8ff' : '#ff5a4f';
    ctx.strokeStyle = ringColor; ctx.lineWidth = G.selected === unit ? 3.4 : 2.2;
    ctx.globalAlpha = unit.acted && unit.side === 'hero' ? 0.35 : 0.95;
    ctx.beginPath(); ctx.ellipse(sx, baseSy + 4, 30, 12, 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = 1;
    if (G.selected === unit) { // selected-unit juice: glow + bouncing chevron
      const glow = ctx.createRadialGradient(sx, sy - 36, 6, sx, sy - 36, 72);
      glow.addColorStop(0, 'rgba(120,210,255,0.4)'); glow.addColorStop(1, 'rgba(120,210,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy - 36, 72, 0, 7); ctx.fill();
      const bob = Math.sin(G.time * 5) * 4;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.moveTo(sx - 11, sy - 122 + bob); ctx.lineTo(sx + 11, sy - 122 + bob);
      ctx.lineTo(sx, sy - 108 + bob); ctx.closePath(); ctx.fill();
    }
    const lungeX = unit.lunge > 0 ? Math.sin((0.3 - unit.lunge) / 0.3 * Math.PI) * 12 * (unit.side === 'hero' ? 1 : -1) : 0;
    const alpha = unit.dead ? Math.max(0, unit.deathT) : 1;
    ctx.save(); ctx.globalAlpha = alpha;
    if (unit.acted && unit.side === 'hero' && !unit.dead) ctx.filter = 'saturate(0.35) brightness(0.8)';
    drawUnitFigure(ctx, unit, sx + lungeX, sy + idle, 1.22);
    ctx.restore();

    // HP bar + shield + status pips
    const bw = 58, bx = sx - bw / 2, by = sy - 98;
    ctx.fillStyle = 'rgba(14,8,22,0.85)';
    roundRect(ctx, bx - 1.5, by - 1.5, bw + 3, 12, 4); ctx.fill();
    const frac = Math.max(0, unit.hp / unit.maxHp);
    ctx.fillStyle = unit.side === 'hero' ? (frac > 0.35 ? '#57d977' : '#ffb36e') : (frac > 0.35 ? '#ff6e5a' : '#ffb36e');
    if (frac > 0) { roundRect(ctx, bx, by, bw * frac, 9, 3); ctx.fill(); }
    if (unit.shield > 0) {
      ctx.fillStyle = '#9ad8ff';
      roundRect(ctx, bx, by - 6, Math.min(bw, unit.shield * 3), 4, 2); ctx.fill();
    }
    ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(`${Math.max(0, unit.hp)}`, sx, by + 8);
    const pips = [];
    if (unit.burn > 0) pips.push('🔥');
    if (unit.slow > 0) pips.push('❄');
    if (unit.root > 0) pips.push('🌿');
    if (unit.shred > 0) pips.push('🧪');
    if (unit.evade > 0) pips.push('💨');
    if (pips.length) {
      ctx.font = '14px Georgia';
      ctx.fillText(pips.join(' '), sx, by - 12);
    }
    if (unit.side === 'foe') drawIntentBubble(ctx, unit, sx, sy);
    if (unit.npc) {
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('★ MILLER — escort east ★', sx, sy - 118);
    }
  }
}

export function drawFloatersAndParticles(ctx) {
  for (const p of G.particles) {
    const { sx, sy } = iso(p.x, p.y, tileAt(Math.round(p.x), Math.round(p.y))?.height || 0);
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(sx + p.vx * p.t, sy - 26 + p.vy * p.t + 130 * p.t * p.t, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // ambient embers drifting on the wind
  ctx.fillStyle = 'rgba(255,170,80,0.8)';
  for (let i = 0; i < 72; i++) {
    const speed = 14 + (i % 5) * 6;
    const x = ((i * 211 + G.time * speed * (G.wind[0] || 0.4)) % 1320 + 1320) % 1320 - 20;
    const y = 720 - ((i * 137 + G.time * (22 + (i % 4) * 9)) % 640);
    ctx.globalAlpha = 0.25 + ((i * 29) % 10) / 16;
    ctx.beginPath(); ctx.arc(x, y + Math.sin(G.time * 2 + i) * 6, 2.1 + (i % 3) * 1.1, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of G.floaters) {
    const tile = tileAt(f.x, f.y);
    const { sx, sy } = iso(f.x, f.y, tile ? tile.height : 0);
    const rise = f.t * 54, pop = f.t < 0.16 ? 0.6 + (f.t / 0.16) * 0.55 : 1.15 - Math.min(0.15, (f.t - 0.16) * 0.4);
    ctx.save();
    ctx.translate(sx, sy - 112 - rise);
    ctx.scale(pop, pop);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, f.t - 0.85) / 0.45);
    ctx.font = `bold ${f.big ? 34 : 23}px Georgia`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(18,8,26,0.9)';
    ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle = f.color; ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }
}
