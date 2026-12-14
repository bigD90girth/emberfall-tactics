// main.js — Emberfall Tactics entry point: canvas, game loop, screen routing.
// A 4-unit squad defends a burning hilltop village across 11 maps in 3 acts.
// Height and spreading fire decide every battle.

import { G } from './state.js';
import { drawBoard } from './render-board.js';
import { drawUnits, drawFloatersAndParticles } from './render-units.js';
import { drawHud } from './hud.js';
import { drawTitle, drawRoster, drawVictory, drawDefeat, drawUpgrade, drawCampaignWon } from './screens.js';
import { onPointerDown, onPointerMove, onKey } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 800;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const p = toGameCoords(event);
  onPointerDown(p.x, p.y);
});
canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(event);
  onPointerMove(p.x, p.y);
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Tab'].includes(event.key)) event.preventDefault();
  onKey(event.key);
});

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(shot);

function update(dt) {
  if (G.shot) { G.time = 2.0; return; }
  G.time += dt;
  if (G.messageT > 0) G.messageT -= dt;
  if (G.forecast) G.forecastT = Math.min(1, (G.forecastT || 0) + dt * 3);
  if (G.shake > 0) G.shake -= dt;
  for (const unit of G.units) {
    // glide toward the logical tile (hop movement)
    unit.px += (unit.x - unit.px) * Math.min(1, dt * 7);
    unit.py += (unit.y - unit.py) * Math.min(1, dt * 7);
    if (unit.hop > 0) unit.hop -= dt;
    if (unit.lunge > 0) unit.lunge -= dt;
    if (unit.flash > 0) unit.flash -= dt;
    if (unit.dead && unit.deathT > 0) unit.deathT -= dt;
  }
  for (const f of G.floaters) f.t += dt;
  G.floaters = G.floaters.filter((f) => f.t < 1.35);
  for (const p of G.particles) p.t += dt;
  G.particles = G.particles.filter((p) => p.t < p.life);
}

function draw() {
  ctx.save();
  if (G.shake > 0) {
    ctx.translate((Math.random() - 0.5) * G.shake * 22, (Math.random() - 0.5) * G.shake * 16);
  }
  switch (G.screen) {
    case 'title': drawTitle(ctx); break;
    case 'roster': drawRoster(ctx); break;
    case 'victory': drawVictory(ctx); break;
    case 'defeat': drawDefeat(ctx); break;
    case 'upgrade': drawUpgrade(ctx); break;
    case 'campaign-won': drawCampaignWon(ctx); break;
    default:
      drawBoard(ctx, G.time);
      drawUnits(ctx);
      drawFloatersAndParticles(ctx);
      drawHud(ctx);
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
