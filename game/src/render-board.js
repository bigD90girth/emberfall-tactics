// render-board.js — dusk sky, layered hills, isometric terrain, fire and range overlays.
// Warm grading, teal roofs against orange fire; overlays tint tiles, never hide them.

import { G, tileAt } from './state.js';
import { iso, TILE_W, TILE_H, HEIGHT_PX, fireSpreadPreview } from './board.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = 'rgba(24,16,38,0.88)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 12); ctx.fillStyle = fill; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,196,110,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 9);
  ctx.strokeStyle = 'rgba(255,196,110,0.18)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

export function drawBackdrop(ctx, W, H) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#241536'); sky.addColorStop(0.42, '#57284a');
  sky.addColorStop(0.68, '#a34a3a'); sky.addColorStop(1, '#2a1830');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // low sun + glow
  const sun = ctx.createRadialGradient(1010, 150, 8, 1010, 150, 260);
  sun.addColorStop(0, 'rgba(255,190,90,0.85)'); sun.addColorStop(0.25, 'rgba(255,130,60,0.35)');
  sun.addColorStop(1, 'rgba(255,110,50,0)');
  ctx.fillStyle = sun; ctx.fillRect(700, 0, 580, 460);
  ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(1010, 150, 34, 0, 7); ctx.fill();
  // stars up top
  ctx.fillStyle = 'rgba(255,240,210,0.7)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % 190;
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 14;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // three ridges of hills for depth
  const ridges = [
    ['#3c2350', 300, 46], ['#2e1a40', 390, 60], ['#21122f', 520, 80],
  ];
  for (const [color, base, amp] of ridges) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 40) {
      ctx.lineTo(x, base + Math.sin(x * 0.006 + base) * amp * 0.5 + Math.sin(x * 0.017 + base * 2) * amp * 0.28);
    }
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }
  // distant village silhouettes with lit windows
  ctx.fillStyle = '#1a0f28';
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 148 + (i % 3) * 22, y = 600 + (i % 2) * 46, w = 74, h = 52 + (i % 3) * 16;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, y - 30); ctx.lineTo(x + w + 8, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,196,110,0.9)';
    ctx.fillRect(x + 14, y + 16, 7, 9); ctx.fillRect(x + w - 24, y + 24, 7, 9);
    ctx.fillStyle = '#1a0f28';
  }
  // foreground pine silhouettes framing the bottom corners (depth layer)
  ctx.fillStyle = '#130920';
  for (const [bx, s] of [[26, 1.5], [86, 1.05], [150, 1.3], [228, 0.85], [1058, 0.9], [1136, 1.35], [1218, 1.1]]) {
    const by = H + 6;
    ctx.fillRect(bx - 4 * s, by - 46 * s, 8 * s, 48 * s);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(bx - (34 - i * 8) * s, by - 34 * s - i * 30 * s);
      ctx.lineTo(bx, by - 92 * s - i * 30 * s);
      ctx.lineTo(bx + (34 - i * 8) * s, by - 34 * s - i * 30 * s);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,170,100,0.20)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(bx, by - 152 * s); ctx.lineTo(bx + 18 * s, by - 94 * s); ctx.stroke();
  }
}

const TOP_COLORS = {
  '.': ['#5d7a3a', '#6d8a44'], p: ['#9a7d55', '#a98a5f'], f: ['#3f6636', '#4a7440'],
  h: ['#7a5a44', '#86664e'], c: ['#b08a3e', '#c09a48'], s: ['#8a7f74', '#978b80'],
  r: ['#6e6672', '#7c7482'], w: ['#2e6e8a', '#37809c'], b: ['#8a6844', '#99744e'],
  g: ['#7a5a44', '#86664e'], t: ['#a89a86', '#b5a892'], o: ['#4a3a30', '#56443a'],
};
const SIDE_COLORS = ['#4a3527', '#5a4030', '#6b4c36', '#7c583e'];

function diamond(ctx, sx, sy, inset = 0) {
  const w = TILE_W / 2 - inset, h = TILE_H / 2 - inset / 2;
  ctx.beginPath();
  ctx.moveTo(sx, sy - h); ctx.lineTo(sx + w, sy); ctx.lineTo(sx, sy + h); ctx.lineTo(sx - w, sy);
  ctx.closePath();
}

function drawTile(ctx, tile, t) {
  const { sx, sy } = iso(tile.x, tile.y, tile.height);
  const ground = iso(tile.x, tile.y, 0);
  // cliff faces down to ground level: height must read at a glance
  if (tile.height > 0) {
    const drop = ground.sy - sy;
    ctx.fillStyle = SIDE_COLORS[Math.min(3, tile.height)];
    ctx.beginPath();
    ctx.moveTo(sx - TILE_W / 2, sy); ctx.lineTo(sx, sy + TILE_H / 2);
    ctx.lineTo(sx, sy + TILE_H / 2 + drop); ctx.lineTo(sx - TILE_W / 2, sy + drop);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = SIDE_COLORS[Math.max(0, tile.height - 1)];
    ctx.beginPath();
    ctx.moveTo(sx + TILE_W / 2, sy); ctx.lineTo(sx, sy + TILE_H / 2);
    ctx.lineTo(sx, sy + TILE_H / 2 + drop); ctx.lineTo(sx + TILE_W / 2, sy + drop);
    ctx.closePath(); ctx.fill();
    // strata lines on the cliff
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.4;
    for (let i = 1; i <= tile.height; i++) {
      const yy = sy + i * HEIGHT_PX;
      ctx.beginPath(); ctx.moveTo(sx - TILE_W / 2 + 4, yy); ctx.lineTo(sx, yy + TILE_H / 2 - 2);
      ctx.lineTo(sx + TILE_W / 2 - 4, yy); ctx.stroke();
    }
  }
  const [c1, c2] = TOP_COLORS[tile.ch] || TOP_COLORS['.'];
  diamond(ctx, sx, sy);
  const grad = ctx.createLinearGradient(sx, sy - TILE_H / 2, sx, sy + TILE_H / 2);
  grad.addColorStop(0, tile.scorched ? '#33302e' : c2);
  grad.addColorStop(1, tile.scorched ? '#242220' : c1);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(20,12,28,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (tile.height > 0) { // rim light on high ground
    diamond(ctx, sx, sy, 2);
    ctx.strokeStyle = 'rgba(255,214,150,0.35)'; ctx.stroke();
  }
  drawTerrainProp(ctx, tile, sx, sy, t);
}

function drawTerrainProp(ctx, tile, sx, sy, t) {
  const d = tile.deco;
  ctx.save();
  ctx.translate(sx, sy); ctx.scale(1.12, 1.12); ctx.translate(-sx, -sy);
  if (tile.ch === 'f') { // pine trees = cover
    for (const [ox, s] of [[-14, 1], [10, 0.8], [0, 0.62]]) {
      const bx = sx + ox, by = sy + 4 - (s === 0.62 ? 8 : 0);
      ctx.fillStyle = '#4a3220'; ctx.fillRect(bx - 2, by - 8 * s, 4, 9 * s);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = ['#274d2e', '#2f5c36', '#39703f'][i];
        ctx.beginPath();
        ctx.moveTo(bx - (15 - i * 4) * s, by - 6 * s - i * 9 * s);
        ctx.lineTo(bx, by - 24 * s - i * 9 * s);
        ctx.lineTo(bx + (15 - i * 4) * s, by - 6 * s - i * 9 * s);
        ctx.closePath(); ctx.fill();
      }
    }
  } else if (tile.ch === 'h') { // house, teal roof against the fire
    ctx.fillStyle = '#c9b18e'; ctx.fillRect(sx - 21, sy - 24, 42, 28);
    ctx.fillStyle = '#a8906c'; ctx.fillRect(sx - 21, sy - 24, 42, 6);
    ctx.fillStyle = '#1f6e6e';
    ctx.beginPath(); ctx.moveTo(sx - 27, sy - 22); ctx.lineTo(sx, sy - 46); ctx.lineTo(sx + 27, sy - 22);
    ctx.lineTo(sx + 18, sy - 14); ctx.lineTo(sx, sy - 34); ctx.lineTo(sx - 18, sy - 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,170,0.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(sx - 27, sy - 22); ctx.lineTo(sx, sy - 46); ctx.lineTo(sx + 27, sy - 22); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(sx - 13, sy - 14, 8, 9); ctx.fillRect(sx + 6, sy - 14, 8, 9);
    ctx.fillStyle = '#5a4030'; ctx.fillRect(sx - 4, sy - 12, 8, 16);
  } else if (tile.ch === 'g') { // village gate
    ctx.fillStyle = '#6e4c30';
    ctx.fillRect(sx - 26, sy - 44, 9, 48); ctx.fillRect(sx + 17, sy - 44, 9, 48);
    ctx.fillRect(sx - 30, sy - 52, 60, 10);
    ctx.fillStyle = '#1f6e6e';
    ctx.beginPath(); ctx.moveTo(sx - 34, sy - 50); ctx.lineTo(sx, sy - 70); ctx.lineTo(sx + 34, sy - 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6844'; ctx.fillRect(sx - 15, sy - 34, 30, 38);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(sx + i * 10, sy - 34); ctx.lineTo(sx + i * 10, sy + 4); ctx.stroke(); }
    ctx.fillStyle = '#ffd24f'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(`GATE ${Math.max(0, G.gateHp)}`, sx, sy - 76);
  } else if (tile.ch === 'c') { // dry crops, very flammable
    ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const ox = -22 + i * 7 + d * 4, sway = Math.sin(t * 1.6 + i + tile.x) * 2;
      ctx.beginPath(); ctx.moveTo(sx + ox, sy + 8);
      ctx.quadraticCurveTo(sx + ox + sway, sy - 6, sx + ox + sway * 2, sy - 15 - (i % 3) * 3); ctx.stroke();
      ctx.fillStyle = '#e8c96e'; ctx.beginPath(); ctx.arc(sx + ox + sway * 2, sy - 16 - (i % 3) * 3, 2.6, 0, 7); ctx.fill();
    }
  } else if (tile.ch === 'w') {
    ctx.strokeStyle = 'rgba(180,235,255,0.75)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const yy = sy - 7 + i * 7, off = Math.sin(t * 2.2 + i * 2 + tile.y) * 5;
      ctx.beginPath(); ctx.moveTo(sx - 20 + off, yy); ctx.quadraticCurveTo(sx + off, yy - 4, sx + 20 + off, yy); ctx.stroke();
    }
  } else if (tile.ch === 'b') {
    ctx.strokeStyle = 'rgba(60,40,24,0.65)'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(sx + i * 13 - 8, sy + 9); ctx.lineTo(sx + i * 13 + 8, sy - 9); ctx.stroke();
    }
  } else if (tile.ch === 'r') {
    ctx.fillStyle = '#7c7482';
    ctx.beginPath(); ctx.moveTo(sx - 20, sy + 8); ctx.lineTo(sx - 8, sy - 22); ctx.lineTo(sx + 6, sy - 30);
    ctx.lineTo(sx + 20, sy + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,180,0.35)';
    ctx.beginPath(); ctx.moveTo(sx - 8, sy - 22); ctx.lineTo(sx + 6, sy - 30); ctx.lineTo(sx + 10, sy + 8); ctx.lineTo(sx - 2, sy + 8); ctx.closePath(); ctx.fill();
  } else if (tile.ch === 't') { // shrine: torii + lanterns
    ctx.fillStyle = '#b8433a';
    ctx.fillRect(sx - 18, sy - 34, 5, 36); ctx.fillRect(sx + 13, sy - 34, 5, 36);
    ctx.fillRect(sx - 24, sy - 42, 48, 6); ctx.fillRect(sx - 19, sy - 30, 38, 4);
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(sx, sy - 18, 5, 0, 7); ctx.fill();
    const glow = ctx.createRadialGradient(sx, sy - 18, 2, sx, sy - 18, 34);
    glow.addColorStop(0, 'rgba(255,200,100,0.5)'); glow.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy - 18, 34, 0, 7); ctx.fill();
  } else if (tile.ch === '.' || tile.ch === 'p' || tile.ch === 's') {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(sx - 18 + ((d * 97 + i * 29) % 36), sy - 6 + ((d * 57 + i * 13) % 14), 4.5, 2, 0, 0, 7);
      ctx.fill();
    }
    if (tile.ch === '.') { // grass tufts + occasional flower
      ctx.strokeStyle = 'rgba(160,210,110,0.42)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) {
        const ox = -16 + ((d * 131 + i * 23) % 32);
        ctx.beginPath(); ctx.moveTo(sx + ox, sy + 6); ctx.lineTo(sx + ox - 2, sy - 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx + ox + 3, sy + 6); ctx.lineTo(sx + ox + 5, sy - 4); ctx.stroke();
      }
      if (d > 0.72) { ctx.fillStyle = '#ffb7d5'; ctx.beginPath(); ctx.arc(sx + 10, sy - 2, 2.6, 0, 7); ctx.fill(); }
    }
    if (tile.ch === 's' && d > 0.45) { // terrace shrubs soften the stone
      ctx.fillStyle = '#4a7440';
      ctx.beginPath(); ctx.arc(sx - 20 + d * 14, sy + 2, 6, 0, 7); ctx.arc(sx - 13 + d * 14, sy - 2, 7.5, 0, 7);
      ctx.arc(sx - 6 + d * 14, sy + 2, 5.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffb7d5'; ctx.beginPath(); ctx.arc(sx - 13 + d * 14, sy - 5, 2.2, 0, 7); ctx.fill();
    }
  }
  if (tile.oil && tile.fire === 0) { // rainbow sheen warns: ignite me
    const sheen = ctx.createLinearGradient(sx - 24, sy, sx + 24, sy);
    sheen.addColorStop(0, 'rgba(120,80,200,0.35)'); sheen.addColorStop(0.5, 'rgba(80,200,220,0.3)');
    sheen.addColorStop(1, 'rgba(230,110,160,0.35)');
    diamond(ctx, sx, sy, 7); ctx.fillStyle = sheen; ctx.fill();
  }
  ctx.restore();
}

function drawFire(ctx, tile, t) {
  const { sx, sy } = iso(tile.x, tile.y, tile.height);
  const glow = ctx.createRadialGradient(sx, sy - 10, 4, sx, sy - 10, 86);
  glow.addColorStop(0, 'rgba(255,160,55,0.62)'); glow.addColorStop(0.55, 'rgba(255,105,35,0.28)');
  glow.addColorStop(1, 'rgba(255,90,30,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy - 10, 86, 0, 7); ctx.fill();
  // smoke column leaning downwind, so the wind reads even without the arrow
  for (let i = 0; i < 4; i++) {
    const rise = ((t * 16 + i * 23 + tile.x * 7 + tile.y * 11) % 92);
    const a = 0.20 * (1 - rise / 92);
    ctx.fillStyle = `rgba(52,40,58,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(sx + G.wind[0] * rise * 0.55 + Math.sin(t + i * 2) * 4, sy - 44 - rise,
      13 + rise * 0.24, 8 + rise * 0.13, 0, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const ox = -27 + i * 9, phase = t * 7.5 + i * 1.7 + tile.x * 3 + tile.y;
    const hgt = 40 + Math.sin(phase) * 11 + (i === 3 ? 20 : i % 2 ? 7 : 0);
    const sway = Math.sin(phase * 0.8) * 6 + G.wind[0] * 9;
    const flame = ctx.createLinearGradient(sx + ox, sy + 8, sx + ox, sy - hgt);
    flame.addColorStop(0, 'rgba(255,90,25,0.95)'); flame.addColorStop(0.55, 'rgba(255,160,45,0.9)');
    flame.addColorStop(1, 'rgba(255,230,140,0.15)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(sx + ox - 8, sy + 8);
    ctx.quadraticCurveTo(sx + ox - 3, sy - hgt * 0.55, sx + ox + sway, sy - hgt);
    ctx.quadraticCurveTo(sx + ox + 5, sy - hgt * 0.5, sx + ox + 8, sy + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,170,0.9)';
    ctx.beginPath();
    ctx.moveTo(sx + ox - 3.5, sy + 7);
    ctx.quadraticCurveTo(sx + ox, sy - hgt * 0.4, sx + ox + sway * 0.7, sy - hgt * 0.68);
    ctx.quadraticCurveTo(sx + ox + 3.5, sy - hgt * 0.35, sx + ox + 3.5, sy + 7);
    ctx.closePath(); ctx.fill();
  }
  // sparks torn off the flame tips, drifting downwind
  for (let i = 0; i < 9; i++) {
    const life = ((t * (0.55 + (i % 3) * 0.22) + i * 0.37 + tile.x * 0.61 + tile.y * 0.43) % 1);
    const ex = sx + Math.sin(i * 12.9 + tile.x) * 22 + G.wind[0] * life * 46;
    const ey = sy - 18 - life * 74;
    ctx.globalAlpha = (1 - life) * 0.95;
    ctx.fillStyle = i % 3 ? '#ffb36e' : '#ffe9a8';
    ctx.beginPath(); ctx.arc(ex, ey, 2.6 - life * 1.5, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function overlayTile(ctx, tile, fill, stroke) {
  const { sx, sy } = iso(tile.x, tile.y, tile.height);
  diamond(ctx, sx, sy, 1.5);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke();
}

export function drawBoard(ctx, t) {
  drawBackdrop(ctx, 1280, 800);
  // board shadow plinth
  ctx.save();
  ctx.fillStyle = 'rgba(12,7,20,0.55)';
  ctx.beginPath();
  const corners = [iso(0, 0, 0), iso(11, 0, 0), iso(11, 8, 0), iso(0, 8, 0)];
  ctx.moveTo(corners[0].sx, corners[0].sy - 8);
  ctx.lineTo(corners[1].sx + 44, corners[1].sy + 14);
  ctx.lineTo(corners[2].sx, corners[2].sy + 34);
  ctx.lineTo(corners[3].sx - 44, corners[3].sy + 14);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  const sorted = G.tiles.slice().sort((a, b) => (a.x + a.y) - (b.x + b.y));
  for (const tile of sorted) drawTile(ctx, tile, t);

  // hatched preview: where the fire goes next round
  const preview = fireSpreadPreview();
  for (const key of preview) {
    const [x, y] = key.split(',').map(Number);
    const tile = tileAt(x, y);
    const { sx, sy } = iso(x, y, tile.height);
    ctx.save();
    diamond(ctx, sx, sy, 2); ctx.clip();
    ctx.fillStyle = 'rgba(255,110,35,0.20)'; ctx.fillRect(sx - 40, sy - 22, 80, 44);
    ctx.strokeStyle = 'rgba(255,150,60,0.85)'; ctx.lineWidth = 2.4;
    const shift = (t * 14) % 11;
    for (let i = -5; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(sx + i * 11 + shift - 22, sy + 20);
      ctx.lineTo(sx + i * 11 + shift + 2, sy - 20);
      ctx.stroke();
    }
    ctx.restore();
    diamond(ctx, sx, sy, 2);
    ctx.strokeStyle = 'rgba(255,170,80,0.95)'; ctx.lineWidth = 1.8; ctx.stroke();
  }

  // movement (blue) and attack (red) ranges: tinted, board stays readable
  for (const { tile } of G.moveTiles.values()) {
    if (G.selected && tile.x === G.selected.x && tile.y === G.selected.y) continue;
    overlayTile(ctx, tile, 'rgba(70,150,255,0.27)', 'rgba(165,215,255,0.92)');
  }
  for (const key of G.attackTiles) {
    const [x, y] = key.split(',').map(Number);
    const tile = tileAt(x, y);
    overlayTile(ctx, tile, 'rgba(255,60,50,0.42)', 'rgba(255,155,125,1)');
  }

  for (const tile of sorted) if (tile.fire > 0) drawFire(ctx, tile, t);

  // dusk grade: warm centre, darkened corners — the board is the lit stage
  const grade = ctx.createRadialGradient(470, 410, 180, 470, 410, 760);
  grade.addColorStop(0, 'rgba(255,170,90,0.07)');
  grade.addColorStop(0.62, 'rgba(20,10,34,0)');
  grade.addColorStop(1, 'rgba(12,6,24,0.42)');
  ctx.fillStyle = grade; ctx.fillRect(0, 0, 1280, 800);

  // keyboard cursor + hover
  const cursorTile = tileAt(G.cursor.x, G.cursor.y);
  if (cursorTile && G.screen === 'battle') {
    const { sx, sy } = iso(cursorTile.x, cursorTile.y, cursorTile.height);
    diamond(ctx, sx, sy, -1);
    ctx.strokeStyle = 'rgba(255,240,190,0.95)'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  if (G.hover) {
    const { sx, sy } = iso(G.hover.x, G.hover.y, G.hover.height);
    diamond(ctx, sx, sy, 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
}
