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
  // FFT-style gold corner brackets
  ctx.strokeStyle = 'rgba(232,182,76,0.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const [cx, cy, dx, dy] of [[x+3,y+3,1,1],[x+w-3,y+3,-1,1],[x+3,y+h-3,1,-1],[x+w-3,y+h-3,-1,-1]]) {
    ctx.beginPath(); ctx.moveTo(cx + dx*13, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy*13); ctx.stroke();
    ctx.fillStyle = 'rgba(232,182,76,0.95)';
    ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, 7); ctx.fill();
  }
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

// Wargroove-range saturated tops (deep dive): board luminance up, dusk stays
// in the backdrop so tiles and units pop like a lit stage.
const TOP_COLORS = {
  '.': ['#6fa843', '#8cc255'], p: ['#b98a56', '#d9b078'], f: ['#4a7d3a', '#5d9a48'],
  h: ['#9a7a52', '#b08d5e'], c: ['#d9a94e', '#f0c96a'], s: ['#9a8f7d', '#b8ab94'],
  r: ['#7d7488', '#968ca3'], w: ['#2e8fb8', '#5fc8e8'], b: ['#a87c4e', '#c09468'],
  g: ['#9a7a52', '#b08d5e'], t: ['#c4b294', '#d8c6a4'], o: ['#5a4636', '#6e5744'],
};
const SIDE_COLORS = ['#5a4030', '#6e4c36', '#7f5a3e', '#916846'];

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
    // brick courses + staggered seams on the cliff face (FFT terrain material)
    ctx.strokeStyle = 'rgba(30,16,10,0.4)'; ctx.lineWidth = 1.5;
    for (let i = 1; i <= tile.height * 2; i++) {
      const yy = sy + i * HEIGHT_PX / 2;
      ctx.beginPath(); ctx.moveTo(sx - TILE_W / 2 + 3, yy); ctx.lineTo(sx, yy + TILE_H / 2 - 2);
      ctx.lineTo(sx + TILE_W / 2 - 3, yy); ctx.stroke();
      for (let j = 0; j < 3; j++) {
        const off = ((tile.x * 7 + tile.y * 13 + i * 5 + j * 17) % 26) - 13;
        ctx.beginPath();
        ctx.moveTo(sx + off - 20, yy - HEIGHT_PX / 2 + 8); ctx.lineTo(sx + off - 20, yy + 6);
        ctx.moveTo(sx + off + 20, yy - HEIGHT_PX / 2 + 8); ctx.lineTo(sx + off + 20, yy + 6);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255,214,150,0.20)'; // sunlit right face
    ctx.beginPath();
    ctx.moveTo(sx + TILE_W / 2, sy); ctx.lineTo(sx, sy + TILE_H / 2);
    ctx.lineTo(sx, sy + TILE_H / 2 + drop); ctx.lineTo(sx + TILE_W / 2, sy + drop);
    ctx.closePath(); ctx.fill();
  }
  const [c1, c2] = TOP_COLORS[tile.ch] || TOP_COLORS['.'];
  diamond(ctx, sx, sy);
  const grad = ctx.createLinearGradient(sx, sy - TILE_H / 2, sx, sy + TILE_H / 2);
  grad.addColorStop(0, tile.scorched ? '#33302e' : c2);
  grad.addColorStop(1, tile.scorched ? '#242220' : c1);
  ctx.fillStyle = grad; ctx.fill();
  // per-tile material texture: speckles, lit top edge, shaded bottom edge
  ctx.save(); diamond(ctx, sx, sy); ctx.clip();
  const seed = tile.x * 73 + tile.y * 149;
  for (let i = 0; i < 14; i++) {
    const px = sx - 36 + ((seed * (i + 3) * 37) % 72);
    const py = sy - 16 + ((seed * (i + 5) * 53) % 32);
    ctx.fillStyle = i % 3 ? 'rgba(255,240,200,0.13)' : 'rgba(20,30,10,0.16)';
    ctx.beginPath(); ctx.ellipse(px, py, 3.4, 1.7, 0, 0, 7); ctx.fill();
  }
  if (tile.ch === 's' || tile.ch === 't') { // stone slab cracks
    ctx.strokeStyle = 'rgba(60,50,40,0.28)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(sx - 30, sy + 2); ctx.lineTo(sx - 8, sy - 6); ctx.lineTo(sx + 14, sy + 3);
    ctx.moveTo(sx - 8, sy - 6); ctx.lineTo(sx - 2, sy + 12); ctx.stroke();
    ctx.fillStyle = 'rgba(90,140,70,0.5)'; // moss in the cracks
    ctx.beginPath(); ctx.ellipse(sx - 14, sy + 6, 6, 2.6, 0, 0, 7);
    ctx.ellipse(sx + 18, sy - 4, 5, 2.2, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,12,28,0.55)'; ctx.lineWidth = 1.4; diamond(ctx, sx, sy); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,236,190,0.5)'; ctx.lineWidth = 1.8; // lit NW edge
  ctx.beginPath(); ctx.moveTo(sx - TILE_W / 2 + 2, sy); ctx.lineTo(sx, sy - TILE_H / 2 + 1);
  ctx.lineTo(sx + TILE_W / 2 - 2, sy); ctx.stroke();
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
  if (tile.ch === 'f') { // layered round canopies + pines = cover (Wargroove forest)
    for (const [ox, sc, pine] of [[-16, 1, 0], [13, 0.85, 1], [0, 0.66, 0]]) {
      const bx = sx + ox, by = sy + 6 - (sc === 0.66 ? 9 : 0);
      ctx.fillStyle = 'rgba(15,25,10,0.35)';
      ctx.beginPath(); ctx.ellipse(bx, by + 2, 15 * sc, 5 * sc, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a4030'; ctx.fillRect(bx - 2.4 * sc, by - 12 * sc, 4.8 * sc, 13 * sc);
      ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 1.6; ctx.strokeRect(bx - 2.4 * sc, by - 12 * sc, 4.8 * sc, 13 * sc);
      if (pine) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(bx - (16 - i * 4) * sc, by - 8 * sc - i * 10 * sc);
          ctx.lineTo(bx, by - 27 * sc - i * 10 * sc);
          ctx.lineTo(bx + (16 - i * 4) * sc, by - 8 * sc - i * 10 * sc);
          ctx.closePath();
          ctx.fillStyle = ['#2c5c34', '#37753f', '#45904c'][i]; ctx.fill();
          ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 1.8; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,220,160,0.55)'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(bx, by - 27 * sc - i * 10 * sc);
          ctx.lineTo(bx + (16 - i * 4) * sc, by - 8 * sc - i * 10 * sc); ctx.stroke();
        }
      } else {
        for (const [cx, cy, r, col] of [[-8, -20, 11, '#2c5c34'], [8, -20, 11, '#37753f'],
          [0, -30, 13, '#45904c'], [-5, -26, 9, '#55a856']]) {
          ctx.beginPath(); ctx.arc(bx + cx * sc, by + cy * sc, r * sc, 0, 7);
          ctx.fillStyle = col; ctx.fill();
          ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 1.8; ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,240,180,0.75)'; // sunlit leaf sparkle
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(bx + (-8 + ((d * 97 + i * 29) % 17)) * sc, by + (-34 + ((d * 57 + i * 13) % 12)) * sc, 1.9, 0, 7);
          ctx.fill();
        }
        if (d > 0.5) { ctx.fillStyle = '#ff8a6e'; ctx.beginPath(); ctx.arc(bx + 6 * sc, by - 24 * sc, 2.4, 0, 7); ctx.fill(); }
      }
    }
  } else if (tile.ch === 'h') { // timber-frame house, shingled teal roof, chimney smoke
    ctx.fillStyle = 'rgba(20,10,20,0.35)';
    ctx.beginPath(); ctx.ellipse(sx, sy + 6, 30, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8d3ac'; ctx.fillRect(sx - 22, sy - 26, 44, 32);
    ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 2.2; ctx.strokeRect(sx - 22, sy - 26, 44, 32);
    ctx.fillStyle = '#c9ae82'; ctx.fillRect(sx + 8, sy - 26, 14, 32); // shaded side
    ctx.strokeStyle = '#6e4c30'; ctx.lineWidth = 3; // timber frame
    ctx.strokeRect(sx - 22, sy - 26, 44, 32);
    ctx.beginPath();
    ctx.moveTo(sx - 22, sy - 10); ctx.lineTo(sx + 22, sy - 10);
    ctx.moveTo(sx - 8, sy - 26); ctx.lineTo(sx - 8, sy + 6);
    ctx.moveTo(sx + 10, sy - 26); ctx.lineTo(sx + 10, sy + 6);
    ctx.moveTo(sx - 22, sy - 26); ctx.lineTo(sx - 8, sy - 10);
    ctx.moveTo(sx + 22, sy - 26); ctx.lineTo(sx + 10, sy - 10);
    ctx.stroke();
    // roof with shingle rows
    ctx.beginPath();
    ctx.moveTo(sx - 29, sy - 24); ctx.lineTo(sx, sy - 50); ctx.lineTo(sx + 29, sy - 24);
    ctx.lineTo(sx + 20, sy - 15); ctx.lineTo(sx, sy - 38); ctx.lineTo(sx - 20, sy - 15);
    ctx.closePath();
    const rg = ctx.createLinearGradient(sx - 29, sy - 50, sx + 29, sy - 15);
    rg.addColorStop(0, '#2a8a8a'); rg.addColorStop(0.55, '#1f6e6e'); rg.addColorStop(1, '#175454');
    ctx.fillStyle = rg; ctx.fill(); ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(10,40,40,0.55)'; ctx.lineWidth = 1.6;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(sx - 29 + i * 6.4, sy - 24 - i * 2); ctx.lineTo(sx, sy - 50 + i * 6.4);
      ctx.lineTo(sx + 29 - i * 6.4, sy - 24 - i * 2); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,230,180,0.8)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(sx - 29, sy - 24); ctx.lineTo(sx, sy - 50); ctx.lineTo(sx + 29, sy - 24); ctx.stroke();
    // chimney + smoke puffs
    ctx.fillStyle = '#8a6a52'; ctx.fillRect(sx + 13, sy - 52, 8, 14);
    ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 1.8; ctx.strokeRect(sx + 13, sy - 52, 8, 14);
    for (let i = 0; i < 3; i++) {
      const rise = ((t * 9 + i * 13 + tile.x * 7) % 30);
      ctx.fillStyle = `rgba(235,225,235,${(0.5 * (1 - rise / 30)).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx + 17 + rise * 0.35, sy - 56 - rise, 4 + rise * 0.22, 0, 7); ctx.fill();
    }
    // lit windows with cross frames + door
    for (const wx of [-16, 13]) {
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(sx + wx, sy - 20, 9, 11);
      ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 2; ctx.strokeRect(sx + wx, sy - 20, 9, 11);
      ctx.beginPath(); ctx.moveTo(sx + wx + 4.5, sy - 20); ctx.lineTo(sx + wx + 4.5, sy - 9);
      ctx.moveTo(sx + wx, sy - 14.5); ctx.lineTo(sx + wx + 9, sy - 14.5); ctx.stroke();
    }
    ctx.fillStyle = '#5a4030'; ctx.fillRect(sx - 4.5, sy - 12, 9, 18);
    ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 2; ctx.strokeRect(sx - 4.5, sy - 12, 9, 18);
    ctx.fillStyle = '#ffd24f'; ctx.beginPath(); ctx.arc(sx + 2.4, sy - 3, 1.7, 0, 7); ctx.fill();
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
  } else if (tile.ch === 'c') { // dry wheat, two rows, very flammable
    ctx.strokeStyle = 'rgba(120,80,30,0.5)'; ctx.lineWidth = 2.4; // furrows
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(sx + i * 13 - 16, sy + 10); ctx.lineTo(sx + i * 13 + 16, sy - 8); ctx.stroke();
    }
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 8; i++) {
        const ox = -26 + i * 7.4 + row * 4 + d * 3, base = sy + 9 - row * 8;
        const sway = Math.sin(t * 1.8 + i * 1.3 + tile.x + row) * 2.4;
        const hgt = 19 + (i % 3) * 4 + row * 3;
        ctx.strokeStyle = row ? '#c9963e' : '#e0b45a'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(sx + ox, base);
        ctx.quadraticCurveTo(sx + ox + sway * 0.5, base - hgt * 0.6, sx + ox + sway, base - hgt); ctx.stroke();
        ctx.fillStyle = '#f0c96a'; // grain head: stacked kernels
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.ellipse(sx + ox + sway + (k % 2 ? 2 : -2), base - hgt - k * 3.4, 2.7, 3.6, sway * 0.08, 0, 7);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(160,110,40,0.8)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(sx + ox + sway, base - hgt - 6);
        ctx.lineTo(sx + ox + sway - 3, base - hgt - 13);
        ctx.moveTo(sx + ox + sway, base - hgt - 6);
        ctx.lineTo(sx + ox + sway + 3.4, base - hgt - 13); ctx.stroke();
      }
    }
  } else if (tile.ch === 'w') {
    ctx.strokeStyle = 'rgba(200,245,255,0.85)'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      const yy = sy - 7 + i * 7, off = Math.sin(t * 2.2 + i * 2 + tile.y) * 5;
      ctx.beginPath(); ctx.moveTo(sx - 20 + off, yy); ctx.quadraticCurveTo(sx + off, yy - 4, sx + 20 + off, yy); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; // sparkle glints
    for (let i = 0; i < 4; i++) {
      const gx = sx - 24 + ((d * 131 + i * 37 + Math.floor(t * 2) * 11) % 48);
      const gy = sy - 10 + ((d * 71 + i * 17) % 20);
      ctx.beginPath(); ctx.arc(gx, gy, 1.7, 0, 7); ctx.fill();
    }
  } else if (tile.ch === 'b') {
    for (let i = -2; i <= 2; i++) { // planks with gaps, grain and nails
      ctx.save(); ctx.translate(sx + i * 13, sy); ctx.rotate(-0.46);
      ctx.fillStyle = i % 2 ? '#b8895a' : '#a87c4e';
      ctx.fillRect(-5.4, -17, 10.8, 34);
      ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 1.7; ctx.strokeRect(-5.4, -17, 10.8, 34);
      ctx.strokeStyle = 'rgba(90,60,30,0.6)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-1.6, -15); ctx.lineTo(-1.6, 15); ctx.stroke();
      ctx.fillStyle = '#4a3a2a';
      ctx.beginPath(); ctx.arc(0, -13, 1.5, 0, 7); ctx.arc(0, 13, 1.5, 0, 7); ctx.fill();
      ctx.restore();
    }
  } else if (tile.ch === 'r') { // faceted crag, sunlit face, scree
    ctx.fillStyle = 'rgba(20,14,28,0.35)';
    ctx.beginPath(); ctx.ellipse(sx, sy + 8, 26, 7, 0, 0, 7); ctx.fill();
    const faces = [
      [[-24, 9], [-12, -20], [-2, -34], [2, 9], '#6e6478'],
      [[-2, -34], [10, -26], [16, 9], [2, 9], '#968ca3'],
      [[10, -26], [24, 9], [16, 9], '#7d7488'],
      [[-12, -20], [-2, -34], [-6, -12], '#857b94'],
    ];
    for (const [a, b, c, dd, col] of faces) {
      ctx.beginPath(); ctx.moveTo(sx + a[0], sy + a[1]); ctx.lineTo(sx + b[0], sy + b[1]);
      ctx.lineTo(sx + c[0], sy + c[1]); if (dd) ctx.lineTo(sx + dd[0], sy + dd[1]);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,230,190,0.85)'; ctx.lineWidth = 2.2; // ridge light
    ctx.beginPath(); ctx.moveTo(sx - 2, sy - 34); ctx.lineTo(sx + 10, sy - 26); ctx.stroke();
    ctx.fillStyle = '#8a8098';
    for (const [ox, oy, r] of [[-20, 10, 4], [18, 11, 3.4], [6, 12, 2.8]]) {
      ctx.beginPath(); ctx.arc(sx + ox, sy + oy, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 1.6; ctx.stroke();
    }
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
      for (let i = 0; i < 7; i++) { // blade clusters
        const ox = -24 + ((d * 131 + i * 23) % 48), oy = 8 - ((d * 57 + i * 11) % 15);
        ctx.strokeStyle = i % 2 ? 'rgba(190,235,130,0.75)' : 'rgba(70,130,50,0.8)';
        ctx.lineWidth = 1.9;
        for (const lean of [-3, 0, 3]) {
          ctx.beginPath(); ctx.moveTo(sx + ox, sy + oy);
          ctx.quadraticCurveTo(sx + ox + lean * 0.5, sy + oy - 5, sx + ox + lean, sy + oy - 9);
          ctx.stroke();
        }
      }
      if (d > 0.4) { // wildflowers
        for (const [fx, fy, col] of [[-12, 2, '#ffb7d5'], [9, -3, '#ffe9a8'], [18, 5, '#c9a8ff']]) {
          if ((d * 10 + fx) % 3 < 1) continue;
          ctx.fillStyle = col;
          for (let p = 0; p < 5; p++) {
            const a = p / 5 * Math.PI * 2;
            ctx.beginPath(); ctx.arc(sx + fx + Math.cos(a) * 2.4, sy + fy + Math.sin(a) * 2.4, 2, 0, 7); ctx.fill();
          }
          ctx.fillStyle = '#f28a3d'; ctx.beginPath(); ctx.arc(sx + fx, sy + fy, 1.7, 0, 7); ctx.fill();
        }
      }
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
