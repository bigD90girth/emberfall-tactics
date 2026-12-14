// render-units.js — Wargroove-grade chibi units: big heads, thick outlines,
// 3-tone cel shading, oversized weapons; HP bars, status pips, intent bubbles.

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

// --- Wargroove-grade chibi figures (deep dive 2026-12-14) ---
// Big head, thick blue-black outline, 3-tone cel shading, oversized shaded
// weapons, armour/cloth in class colour, shared skin + steel neutrals so the
// team reads at thumbnail size. All original canvas vector drawing.
const OUTLINE = '#1a1428';
const SKIN = '#f6c99b', SKIN_SHADE = '#d99a68';
const STEEL = '#d7e2f0', STEEL_MID = '#9db2c9', STEEL_DARK = '#5f728c';
const GOLD = '#e8b64c', GOLD_DARK = '#b07f2a';

function shade(hex, amt) { // amt -1..1 toward black/white
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
  return `rgb(${r},${g},${b})`;
}
// fill current path with cel shading: base, shadow on the left third, rim band
// on the fire side, then the thick outline. Caller builds the path first.
function cel(ctx, base, opts = {}) {
  ctx.fillStyle = base; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = shade(base.startsWith('#') ? base : '#888888', -0.32);
  ctx.globalAlpha = 0.55;
  ctx.fillRect(-40, -110, opts.shadowW ?? 26, 120);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,214,150,0.5)'; // warm rim from the burning village
  ctx.fillRect(opts.rimX ?? 9, -110, 7, 120);
  ctx.restore();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = opts.lw ?? 2.6; ctx.lineJoin = 'round';
  ctx.stroke();
}
function poly(ctx, pts) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
function limb(ctx, x1, y1, x2, y2, w, color) { // outlined capsule arm/leg
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = w + 3.4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,170,0.45)'; ctx.lineWidth = Math.max(1.4, w * 0.32);
  ctx.beginPath(); ctx.moveTo(x1 + 1.6, y1); ctx.lineTo(x2 + 1.6, y2); ctx.stroke();
}
function hand(ctx, x, y, r = 4.6) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = SKIN; ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.stroke();
}

function drawWeapon2(ctx, unit, dir) {
  ctx.save(); ctx.scale(dir, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const grip = (x, y) => hand(ctx, x, y);
  switch (unit.weapon) {
    case 'sword': { // broad blade, fuller line, gold guard, gem pommel
      poly(ctx, [[13, -30], [34, -58], [40, -64], [38, -50], [20, -24]]);
      const g = ctx.createLinearGradient(13, -30, 38, -58);
      g.addColorStop(0, STEEL_MID); g.addColorStop(0.5, STEEL); g.addColorStop(1, '#ffffff');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = STEEL_DARK; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(19, -31); ctx.lineTo(35, -55); ctx.stroke();
      ctx.strokeStyle = GOLD_DARK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(8, -27); ctx.lineTo(20, -35); ctx.stroke();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(8, -27); ctx.lineTo(20, -35); ctx.stroke();
      limb(ctx, 8, -24, 14, -30, 4.4, '#5a4030'); grip(11, -27);
      ctx.fillStyle = unit.color; ctx.beginPath(); ctx.arc(6, -21, 3.6, 0, 7); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      break; }
    case 'bow': { // recurve bow, string, nocked arrow, quiver on back
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(20, -62); ctx.quadraticCurveTo(40, -36, 20, -10); ctx.stroke();
      ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(20, -62); ctx.quadraticCurveTo(40, -36, 20, -10); ctx.stroke();
      ctx.strokeStyle = '#c98d54'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(22, -60); ctx.quadraticCurveTo(40, -36, 22, -12); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,244,220,0.95)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(20, -62); ctx.lineTo(20, -10); ctx.stroke();
      limb(ctx, -2, -36, 34, -36, 2.6, '#e8d9b0'); // arrow shaft
      poly(ctx, [[34, -40], [44, -36], [34, -32]]); ctx.fillStyle = STEEL; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      poly(ctx, [[-2, -41], [5, -36], [-2, -31]]); ctx.fillStyle = unit.color; ctx.fill(); ctx.stroke();
      grip(27, -36); grip(2, -36, 4.2);
      break; }
    case 'staff': { // gnarled staff, claw-held ember crystal
      limb(ctx, 14, -4, 22, -58, 5, '#6e4c30');
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(20, -30); ctx.moveTo(18, -36); ctx.lineTo(22, -48); ctx.stroke();
      const cry = unit.side === 'hero' ? '#ffb36e' : '#ff5a3d';
      ctx.save(); ctx.shadowColor = cry; ctx.shadowBlur = 16;
      poly(ctx, [[22, -78], [30, -66], [25, -56], [17, -58], [15, -68]]);
      ctx.fillStyle = cry; ctx.fill(); ctx.restore();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.stroke();
      poly(ctx, [[22, -78], [25, -66], [20, -60], [17, -68]]);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
      ctx.strokeStyle = GOLD_DARK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(15, -58); ctx.quadraticCurveTo(22, -52, 28, -58); ctx.stroke();
      grip(19, -38);
      break; }
    case 'mace': { // spiked sun mace
      limb(ctx, 10, -18, 24, -42, 5, '#7a6a55');
      ctx.beginPath(); ctx.arc(28, -50, 11, 0, 7);
      const g = ctx.createRadialGradient(24, -55, 2, 28, -50, 12);
      g.addColorStop(0, '#fff0c0'); g.addColorStop(0.6, GOLD); g.addColorStop(1, GOLD_DARK);
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = GOLD_DARK;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        poly(ctx, [[28 + Math.cos(a - 0.22) * 10, -50 + Math.sin(a - 0.22) * 10],
          [28 + Math.cos(a) * 16, -50 + Math.sin(a) * 16],
          [28 + Math.cos(a + 0.22) * 10, -50 + Math.sin(a + 0.22) * 10]]);
        ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(24, -55, 3, 0, 7); ctx.fill();
      grip(15, -27);
      break; }
    case 'dagger': { // twin curved daggers
      for (const [gx, gy, flip] of [[16, -28, 1], [-15, -22, -1]]) {
        poly(ctx, [[gx, gy], [gx + flip * 16, gy - 14], [gx + flip * 19, gy - 6], [gx + flip * 6, gy + 3]]);
        ctx.fillStyle = STEEL; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.strokeStyle = STEEL_DARK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx + flip * 3, gy - 1); ctx.lineTo(gx + flip * 15, gy - 11); ctx.stroke();
        grip(gx, gy, 4.2);
      }
      break; }
    case 'lance': { // long lance, steel tip, class pennant
      limb(ctx, -16, -12, 38, -52, 5, '#a88a5f');
      ctx.strokeStyle = '#7a5f3d'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(30, -46); ctx.stroke();
      poly(ctx, [[36, -56], [54, -66], [44, -44]]);
      const g = ctx.createLinearGradient(36, -56, 54, -66);
      g.addColorStop(0, STEEL_MID); g.addColorStop(1, '#ffffff');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
      const wave = Math.sin(G.time * 6) * 3;
      poly(ctx, [[30, -46], [10, -38 + wave], [28, -34]]);
      ctx.fillStyle = unit.color; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.stroke();
      poly(ctx, [[30, -46], [18, -40 + wave * 0.6], [28, -36]]);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
      grip(8, -30); grip(-4, -21, 4.2);
      break; }
    case 'axe': { // crescent axe head, wrapped haft
      limb(ctx, 10, -12, 24, -52, 5.4, '#6e4c30');
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(13 + i * 3, -20 - i * 6); ctx.lineTo(18 + i * 3, -17 - i * 6); ctx.stroke(); }
      ctx.beginPath();
      ctx.moveTo(20, -62); ctx.quadraticCurveTo(46, -58, 44, -34);
      ctx.quadraticCurveTo(34, -42, 24, -42); ctx.quadraticCurveTo(28, -52, 20, -62);
      ctx.closePath();
      const g = ctx.createLinearGradient(20, -62, 46, -34);
      g.addColorStop(0, STEEL); g.addColorStop(1, STEEL_MID);
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(24, -60); ctx.quadraticCurveTo(43, -56, 42, -38); ctx.stroke();
      ctx.fillStyle = unit.color; ctx.beginPath(); ctx.arc(25, -50, 3.4, 0, 7); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
      grip(16, -30);
      break; }
    case 'flask': { // bubbling acid flask, cork, shine
      ctx.save(); ctx.shadowColor = '#7fe8c9'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(19, -32, 10, 0, 7); ctx.fillStyle = '#3fae8a'; ctx.fill(); ctx.restore();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(19, -29, 8.4, 0.3, Math.PI - 0.3); ctx.lineTo(10.6, -29); ctx.closePath();
      ctx.fillStyle = '#7fe8c9'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.arc(15, -37, 2.6, 0, 7); ctx.arc(22, -27, 1.8, 0, 7); ctx.fill();
      poly(ctx, [[15, -41], [23, -41], [22, -48], [16, -48]]);
      ctx.fillStyle = '#c9a24f'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.stroke();
      grip(13, -26, 4.2);
      break; }
    case 'sack': {
      ctx.beginPath(); ctx.ellipse(-17, -28, 11, 14, 0.3, 0, 7);
      cel(ctx, '#b89a6e', { shadowW: 18 });
      ctx.strokeStyle = '#8a6f4a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-24, -34); ctx.quadraticCurveTo(-17, -28, -10, -36); ctx.stroke();
      break; }
  }
  ctx.restore();
}

const ROBED = new Set(['pyro', 'cleric', 'cultist', 'emberlord', 'alchemist']);
const ARMORED = new Set(['knight', 'captain', 'lancer', 'brute']);

function drawHead(ctx, unit, dir) {
  const foe = unit.side === 'foe';
  // ears
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(s * 12.5, -58, 3.6, 0, 7);
    ctx.fillStyle = SKIN_SHADE; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
  }
  // face: big chibi head, cel shade + warm rim
  ctx.beginPath(); ctx.arc(0, -60, 13.5, 0, 7);
  cel(ctx, SKIN, { shadowW: 22, rimX: 7 });
  // cheek blush / war paint
  ctx.fillStyle = foe ? 'rgba(220,70,50,0.5)' : 'rgba(244,150,130,0.45)';
  ctx.beginPath(); ctx.ellipse(-8, -54, 3.4, 2.2, 0, 0, 7); ctx.ellipse(8, -54, 3.4, 2.2, 0, 0, 7); ctx.fill();
  // eyes: big, with highlight; foes glare
  for (const s of [-1, 1]) {
    const ex = dir * 2 + s * 5.2;
    ctx.beginPath(); ctx.ellipse(ex, -59, 2.5, 3.4, 0, 0, 7);
    ctx.fillStyle = foe ? '#7a1610' : '#241a20'; ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex + 0.8, -60.4, 1.1, 0, 7); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    if (foe) { ctx.moveTo(ex - s * 3.4, -65.5); ctx.lineTo(ex + s * 3, -63.4); }
    else { ctx.moveTo(ex - 3, -64.6); ctx.quadraticCurveTo(ex, -66, ex + 3, -64.6); }
    ctx.stroke();
  }
  // nose + mouth
  ctx.strokeStyle = SKIN_SHADE; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(dir * 2, -56); ctx.lineTo(dir * 2 + 1.6, -53.6); ctx.stroke();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  ctx.beginPath();
  if (foe) { ctx.moveTo(dir * 2 - 3.4, -49.6); ctx.lineTo(dir * 2 + 3.4, -50.8); }
  else ctx.arc(dir * 2, -52.4, 3.2, 0.25, Math.PI - 0.25);
  ctx.stroke();
  if (unit.kind === 'brute' || unit.kind === 'captain') { // beard
    ctx.beginPath();
    ctx.moveTo(-11, -54); ctx.quadraticCurveTo(-9, -40, 0, -38);
    ctx.quadraticCurveTo(9, -40, 11, -54); ctx.quadraticCurveTo(5, -47, 0, -47.4);
    ctx.quadraticCurveTo(-5, -47, -11, -54); ctx.closePath();
    cel(ctx, unit.kind === 'brute' ? '#3a2430' : '#5a4030', { shadowW: 20 });
  }
  // --- headgear / hair silhouette per kind ---
  const hair = { archer: '#7a4a26', rogue: '#2c2742', warden: '#4a5d2e', lancer: '#3a2c20',
    raider: '#241a20', bowman: '#54402a', miller: '#8a7a66' }[unit.kind];
  if (unit.kind === 'knight' || unit.kind === 'captain') { // great helm + plume
    ctx.beginPath(); ctx.arc(0, -62, 14.5, Math.PI, 0);
    ctx.lineTo(14.5, -56); ctx.lineTo(-14.5, -56); ctx.closePath();
    const g = ctx.createLinearGradient(-14, -76, 14, -56);
    g.addColorStop(0, STEEL_MID); g.addColorStop(0.55, STEEL); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = GOLD; ctx.fillRect(-14.5, -58.5, 29, 3.6);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.strokeRect(-14.5, -58.5, 29, 3.6);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(7, -70, 4.6, 2.4, -0.6, 0, 7); ctx.fill();
    // plume sweeping back
    ctx.beginPath();
    ctx.moveTo(-2, -76); ctx.quadraticCurveTo(-24, -80, -28, -62);
    ctx.quadraticCurveTo(-16, -68, -6, -66); ctx.quadraticCurveTo(-14, -60, -20, -54);
    ctx.quadraticCurveTo(-8, -58, -1, -64); ctx.closePath();
    cel(ctx, unit.color, { shadowW: 16 });
  } else if (unit.kind === 'emberlord') { // horned crown, lit from inside
    ctx.save(); ctx.shadowColor = '#ff8a3d'; ctx.shadowBlur = 12;
    poly(ctx, [[-13, -68], [-18, -90], [-7, -74], [0, -94], [7, -74], [18, -90], [13, -68]]);
    ctx.fillStyle = '#ffd24f'; ctx.fill(); ctx.restore();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#ff5a2e'; ctx.beginPath(); ctx.arc(0, -72, 3.6, 0, 7); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
    // ember hair spilling down
    ctx.beginPath(); ctx.arc(0, -63, 14, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(15, -48, 11, -44); ctx.quadraticCurveTo(8, -56, 4, -58);
    ctx.lineTo(-4, -58); ctx.quadraticCurveTo(-8, -56, -11, -44);
    ctx.quadraticCurveTo(-15, -48, -14, -63); ctx.closePath();
    cel(ctx, '#8a2a1e', { shadowW: 22 });
  } else if (unit.kind === 'pyro' || unit.kind === 'cultist') { // tall bent wizard hat
    ctx.beginPath();
    ctx.moveTo(-14, -66); ctx.quadraticCurveTo(-6, -92, 6, -98);
    ctx.quadraticCurveTo(4, -86, 12, -78); ctx.quadraticCurveTo(14, -70, 14, -66);
    ctx.closePath();
    cel(ctx, unit.cloak, { shadowW: 20 });
    ctx.beginPath(); ctx.ellipse(0, -65, 17, 4.6, 0, 0, 7);
    cel(ctx, shade(unit.cloak, -0.18), { shadowW: 26 });
    ctx.fillStyle = unit.color; ctx.fillRect(-12, -70, 24, 4.4);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.strokeRect(-12, -70, 24, 4.4);
    ctx.fillStyle = '#ffe9a8'; // star pin
    ctx.beginPath(); ctx.arc(8, -88, 2.6, 0, 7); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (unit.kind === 'cleric') { // hood + lantern halo
    ctx.beginPath(); ctx.arc(0, -61, 15.5, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(16, -46, 12, -42); ctx.lineTo(8, -52);
    ctx.quadraticCurveTo(0, -58, -8, -52); ctx.lineTo(-12, -42);
    ctx.quadraticCurveTo(-16, -46, -15.5, -61); ctx.closePath();
    cel(ctx, unit.cloak, { shadowW: 24 });
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -62, 14.6, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.save(); ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 10;
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, -82, 10, 3.8, 0, 0, 7); ctx.stroke(); ctx.restore();
  } else if (unit.kind === 'alchemist') { // wild hair + goggles up
    ctx.beginPath();
    ctx.moveTo(-13, -64); ctx.lineTo(-17, -76); ctx.lineTo(-8, -72); ctx.lineTo(-7, -84);
    ctx.lineTo(0, -74); ctx.lineTo(6, -85); ctx.lineTo(9, -73); ctx.lineTo(17, -77);
    ctx.lineTo(13, -64); ctx.quadraticCurveTo(0, -70, -13, -64); ctx.closePath();
    cel(ctx, '#3fae8a', { shadowW: 20 });
    ctx.fillStyle = '#33304d'; ctx.fillRect(-13, -71, 26, 6.4);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.strokeRect(-13, -71, 26, 6.4);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.arc(s * 6.4, -67.8, 4.6, 0, 7);
      ctx.fillStyle = '#7fe8c9'; ctx.fill(); ctx.strokeStyle = GOLD_DARK; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(s * 6.4 - 1.4, -69.4, 1.4, 0, 7); ctx.fill();
    }
  } else if (unit.kind === 'warden') { // antler circlet + leaf hair
    ctx.beginPath(); ctx.arc(0, -63, 14, Math.PI, 0);
    ctx.quadraticCurveTo(13, -54, 9, -52); ctx.quadraticCurveTo(4, -59, 0, -58);
    ctx.quadraticCurveTo(-5, -59, -9, -52); ctx.quadraticCurveTo(-13, -54, -14, -63); ctx.closePath();
    cel(ctx, hair, { shadowW: 22 });
    ctx.strokeStyle = '#c9b18e'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 8, -72); ctx.quadraticCurveTo(s * 16, -80, s * 17, -90);
      ctx.moveTo(s * 13, -79); ctx.lineTo(s * 20, -82);
      ctx.moveTo(s * 15, -84); ctx.lineTo(s * 21, -88); ctx.stroke();
    }
    ctx.fillStyle = GOLD; ctx.fillRect(-12, -70, 24, 3.4);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.strokeRect(-12, -70, 24, 3.4);
  } else if (unit.kind === 'rogue') { // hood + mask
    ctx.beginPath(); ctx.arc(0, -61, 15.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(17, -44, 12, -40); ctx.lineTo(8, -52);
    ctx.quadraticCurveTo(0, -58, -8, -52); ctx.lineTo(-12, -40);
    ctx.quadraticCurveTo(-17, -44, -15.5, -61); ctx.closePath();
    cel(ctx, unit.cloak, { shadowW: 24 });
    ctx.fillStyle = '#241f38'; ctx.fillRect(-11, -56, 22, 7);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.strokeRect(-11, -56, 22, 7);
  } else if (unit.kind === 'brute') { // mohawk + headband
    poly(ctx, [[-4, -72], [0, -88], [5, -72], [3, -66], [-3, -66]]);
    cel(ctx, '#c22630', { shadowW: 10 });
    ctx.fillStyle = unit.color; ctx.fillRect(-13, -70, 26, 5);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.strokeRect(-13, -70, 26, 5);
  } else { // hair cap with fringe spikes (archer/lancer/raider/bowman/miller)
    ctx.beginPath(); ctx.arc(0, -63, 14.2, Math.PI * 0.98, Math.PI * 2.02);
    ctx.lineTo(13, -56); ctx.lineTo(8, -61); ctx.lineTo(4, -55.4); ctx.lineTo(0, -61);
    ctx.lineTo(-4, -55.4); ctx.lineTo(-8, -61); ctx.lineTo(-13, -56); ctx.closePath();
    cel(ctx, hair || '#4a3220', { shadowW: 22 });
    if (unit.kind === 'archer') { // side braid
      ctx.strokeStyle = hair; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-12, -60); ctx.quadraticCurveTo(-17, -48, -14, -38); ctx.stroke();
      ctx.fillStyle = unit.color; ctx.beginPath(); ctx.arc(-14, -36, 3, 0, 7); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
    }
    if (unit.kind === 'lancer') { // circlet
      ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -64, 13.6, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    }
  }
}

export function drawUnitFigure(ctx, unit, x, y, scale = 1, opts = {}) {
  const dir = unit.side === 'hero' ? 1 : -1;
  const bulk = unit.kind === 'brute' ? 1.22 : unit.kind === 'emberlord' ? 1.14
    : unit.kind === 'captain' ? 1.1 : 1;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale * bulk, scale * bulk);
  if (opts.ghost) ctx.globalAlpha = 0.45;
  if (unit.kind === 'wolf') { drawWolf(ctx, unit, dir); ctx.restore(); return; }
  const robed = ROBED.has(unit.kind), armored = ARMORED.has(unit.kind);

  // cape behind, wind-blown hem
  const sway = Math.sin(G.time * 3 + unit.uid) * 2.4;
  ctx.beginPath();
  ctx.moveTo(-dir * 6, -46);
  ctx.quadraticCurveTo(-dir * (24 + sway), -34, -dir * (20 + sway), -4);
  ctx.quadraticCurveTo(-dir * 10, -10, -dir * 4, -2);
  ctx.quadraticCurveTo(-dir * 12, -26, -dir * 10, -44);
  ctx.closePath();
  cel(ctx, shade(unit.cloak, -0.22), { shadowW: 30, rimX: dir > 0 ? 4 : -16 });

  // back arm
  limb(ctx, -dir * 11, -40, -dir * 18, -24, 7.4, shade(unit.cloak, -0.08));
  hand(ctx, -dir * 18, -22, 4.2);

  if (robed) {
    // robe: flared skirt with fold lines + gold hem trim, feet peeking out
    ctx.beginPath();
    ctx.moveTo(-11, -44); ctx.lineTo(11, -44);
    ctx.quadraticCurveTo(16, -22, 18, -2); ctx.quadraticCurveTo(9, 2.4, 0, 1);
    ctx.quadraticCurveTo(-9, 2.4, -18, -2); ctx.quadraticCurveTo(-16, -22, -11, -44);
    ctx.closePath();
    cel(ctx, unit.cloak, { shadowW: 24 });
    ctx.strokeStyle = 'rgba(10,6,18,0.45)'; ctx.lineWidth = 2;
    for (const fx of [-9, -3, 4, 10]) {
      ctx.beginPath(); ctx.moveTo(fx * 0.7, -26);
      ctx.quadraticCurveTo(fx, -14, fx * 1.25, -3); ctx.stroke();
    }
    ctx.strokeStyle = unit.color; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-17, -4.6); ctx.quadraticCurveTo(0, 0.6, 17, -4.6); ctx.stroke();
    for (const s of [-1, 1]) { // boot tips
      poly(ctx, [[s * 5 - 4, 0], [s * 5 + 5, 0], [s * 5 + 7, 3.4], [s * 5 - 4, 3.4]]);
      ctx.fillStyle = '#3a2a1e'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    }
  } else {
    // legs: pants + cuffed boots, stance apart
    for (const s of [-1, 1]) {
      limb(ctx, s * 6, -18, s * 8, -6, 8, shade(unit.cloak, -0.3));
      poly(ctx, [[s * 8 - 5, -7], [s * 8 + 5, -7], [s * 8 + 6.4, 1.6], [s * 8 + 9, 3.6],
        [s * 8 - 5, 3.6]]);
      cel(ctx, '#4a3220', { shadowW: 14, lw: 2.2 });
      ctx.fillStyle = GOLD_DARK; ctx.fillRect(s * 8 - 5, -8.4, 10, 3);
    }
    // tassets / skirt of cloth or steel
    ctx.beginPath();
    ctx.moveTo(-13, -27); ctx.lineTo(13, -27); ctx.lineTo(15, -13);
    ctx.lineTo(7, -16.4); ctx.lineTo(0, -13); ctx.lineTo(-7, -16.4); ctx.lineTo(-15, -13);
    ctx.closePath();
    cel(ctx, armored ? STEEL_MID : shade(unit.cloak, -0.12), { shadowW: 22 });
  }

  // torso
  ctx.beginPath();
  ctx.moveTo(-12.5, -46); ctx.quadraticCurveTo(0, -50, 12.5, -46);
  ctx.lineTo(11, -25); ctx.quadraticCurveTo(0, -22, -11, -25); ctx.closePath();
  if (armored) {
    const g = ctx.createLinearGradient(-13, -48, 13, -24);
    g.addColorStop(0, STEEL_MID); g.addColorStop(0.5, STEEL); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.strokeStyle = STEEL_DARK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -47); ctx.lineTo(0, -26); ctx.stroke(); // centre ridge
    ctx.beginPath(); ctx.arc(0, -38, 8.6, 0.25, Math.PI - 0.25); ctx.stroke(); // pec line
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(6.4, -43, 3.6, 2, -0.6, 0, 7); ctx.fill();
    // class-colour tabard strip + emblem
    poly(ctx, [[-4.4, -47], [4.4, -47], [3.6, -25], [-3.6, -25]]);
    ctx.fillStyle = unit.color; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff4e0'; ctx.beginPath(); ctx.arc(0, -39, 2.7, 0, 7); ctx.fill();
  } else {
    cel(ctx, unit.cloak, { shadowW: 22 });
    // chest sash / vest in class colour
    poly(ctx, [[-11, -46], [2, -48], [11, -30], [11, -25], [-2, -24], [-11, -34]]);
    ctx.fillStyle = unit.color; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-9, -44); ctx.lineTo(9, -29); ctx.stroke();
  }
  // pauldrons
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(s * 12.5, -44, 7, Math.PI * 0.95, Math.PI * 2.15);
    ctx.quadraticCurveTo(s * 12.5, -36, s * 6, -38); ctx.closePath();
    if (armored) {
      const g = ctx.createLinearGradient(s * 6, -51, s * 19, -38);
      g.addColorStop(0, STEEL); g.addColorStop(1, STEEL_MID);
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(s * 13, -48, 3.2, 1.8, s * -0.5, 0, 7); ctx.fill();
    } else cel(ctx, shade(unit.cloak, 0.14), { shadowW: 16, lw: 2.4 });
  }
  // belt + buckle + pouch
  ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-11.4, -27.4, 22.8, 5);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.strokeRect(-11.4, -27.4, 22.8, 5);
  ctx.fillStyle = GOLD; ctx.fillRect(-3, -27, 6, 4.4);
  ctx.strokeRect(-3, -27, 6, 4.4);
  poly(ctx, [[7, -22.4], [12.4, -22.4], [11.4, -15], [8, -15]]);
  ctx.fillStyle = '#8a6844'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();

  // front arm reaching to the weapon grip
  limb(ctx, dir * 12, -41, dir * 17, -29, 7.4, armored ? STEEL_MID : shade(unit.cloak, 0.05));

  // shield for knight / captain, on the front side
  if (unit.kind === 'knight' || unit.kind === 'captain') {
    ctx.save(); ctx.translate(dir * 17, -30); ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(-11, -16); ctx.lineTo(11, -16); ctx.lineTo(11, 2);
    ctx.quadraticCurveTo(11, 14, 0, 20); ctx.quadraticCurveTo(-11, 14, -11, 2);
    ctx.closePath();
    const g = ctx.createLinearGradient(-11, -16, 11, 16);
    g.addColorStop(0, shade(unit.color, 0.24)); g.addColorStop(0.55, unit.color);
    g.addColorStop(1, shade(unit.color, -0.3));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, -13); ctx.lineTo(8, -13); ctx.lineTo(8, 1);
    ctx.quadraticCurveTo(8, 11, 0, 16.4); ctx.quadraticCurveTo(-8, 11, -8, 1); ctx.closePath(); ctx.stroke();
    // flame emblem
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.quadraticCurveTo(6, -2, 4, 4); ctx.quadraticCurveTo(2, 8, 0, 8);
    ctx.quadraticCurveTo(-4, 6, -4, 0); ctx.quadraticCurveTo(-4, -5, 0, -10); ctx.closePath();
    ctx.fillStyle = '#ffd24f'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-5.4, -10, 2.6, 5, 0.3, 0, 7); ctx.fill();
    ctx.restore();
  }

  drawHead(ctx, unit, dir);
  drawWeapon2(ctx, unit, dir);

  if (unit.flash > 0) {
    ctx.globalAlpha = Math.min(0.85, unit.flash * 2.2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -42, 24, 46, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawWolf(ctx, unit, dir) {
  ctx.scale(dir, 1);
  const fur = unit.cloak, furLight = shade(fur, 0.3);
  // tail, bushy with pale tip
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, -26); ctx.quadraticCurveTo(-34, -34, -36, -18); ctx.stroke();
  ctx.strokeStyle = fur; ctx.lineWidth = 7.6;
  ctx.beginPath(); ctx.moveTo(-20, -26); ctx.quadraticCurveTo(-34, -34, -36, -18); ctx.stroke();
  ctx.strokeStyle = furLight; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-35, -24); ctx.quadraticCurveTo(-36, -20, -36, -17); ctx.stroke();
  // legs with paws
  for (const [lx, front] of [[-14, 0], [-7, 0], [11, 1], [18, 1]]) {
    limb(ctx, lx, -16, lx + (front ? 2 : -2), -3, 6.4, front ? fur : shade(fur, -0.25));
    ctx.beginPath(); ctx.ellipse(lx + (front ? 4 : 0), -1.6, 5, 2.8, 0, 0, 7);
    ctx.fillStyle = shade(fur, -0.15); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
  }
  // body with spiky back fur
  ctx.beginPath();
  ctx.moveTo(-24, -22);
  for (let i = 0; i < 6; i++) {
    const bx = -22 + i * 8;
    ctx.lineTo(bx + 3, -38 - (i % 2) * 3); ctx.lineTo(bx + 7, -33);
  }
  ctx.quadraticCurveTo(28, -30, 27, -18);
  ctx.quadraticCurveTo(10, -10, -8, -12);
  ctx.quadraticCurveTo(-24, -13, -24, -22); ctx.closePath();
  cel(ctx, fur, { shadowW: 34 });
  ctx.beginPath(); ctx.ellipse(2, -17, 17, 6.4, 0, 0, 7); // pale belly
  ctx.fillStyle = 'rgba(232,226,244,0.5)'; ctx.fill();
  // head: ears, snout, fangs, ember eye
  poly(ctx, [[14, -40], [16, -54], [23, -43]]); cel(ctx, shade(fur, -0.1), { shadowW: 12 });
  poly(ctx, [[24, -42], [29, -55], [33, -41]]); cel(ctx, fur, { shadowW: 12 });
  ctx.beginPath(); ctx.arc(24, -34, 12, 0, 7); cel(ctx, fur, { shadowW: 26 });
  poly(ctx, [[30, -38], [46, -31], [45, -25], [30, -24]]); // snout
  cel(ctx, furLight, { shadowW: 16 });
  ctx.beginPath(); ctx.arc(45, -29, 3.2, 0, 7);
  ctx.fillStyle = '#241a20'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
  poly(ctx, [[36, -24.4], [39, -17], [41.4, -24.6]]); // fang
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.save(); ctx.shadowColor = '#ffb36e'; ctx.shadowBlur = 8;
  ctx.fillStyle = '#ffb36e'; ctx.beginPath(); ctx.arc(27, -37, 2.8, 0, 7); ctx.fill(); ctx.restore();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(21, -42); ctx.lineTo(31, -39.6); ctx.stroke(); // glare brow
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
      ctx.beginPath(); ctx.moveTo(sx - 11, sy - 134 + bob); ctx.lineTo(sx + 11, sy - 134 + bob);
      ctx.lineTo(sx, sy - 120 + bob); ctx.closePath(); ctx.fill();
    }
    const lungeX = unit.lunge > 0 ? Math.sin((0.3 - unit.lunge) / 0.3 * Math.PI) * 12 * (unit.side === 'hero' ? 1 : -1) : 0;
    const alpha = unit.dead ? Math.max(0, unit.deathT) : 1;
    ctx.save(); ctx.globalAlpha = alpha;
    if (unit.acted && unit.side === 'hero' && !unit.dead) ctx.filter = 'saturate(0.35) brightness(0.8)';
    drawUnitFigure(ctx, unit, sx + lungeX, sy + idle, 1.1);
    ctx.restore();

    // HP bar + shield + status pips
    const bw = 60, bx = sx - bw / 2, by = sy - 112;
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
