// screens.js — title, roster (pick 4 of 8 classes), victory, defeat, upgrade, campaign end.

import { G, mapDef } from './state.js';
import { CLASSES } from './classes.js';
import { MAPS } from './maps.js';
import { drawBackdrop, panel, roundRect } from './render-board.js';
import { drawUnitFigure } from './render-units.js';
import { button, wrapText } from './hud.js';

function titleText(ctx, text, x, y, size, color = '#ffd98a') {
  ctx.save();
  ctx.font = `bold ${size}px Georgia`; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(255,120,40,0.65)'; ctx.shadowBlur = 26;
  ctx.lineWidth = size / 9; ctx.strokeStyle = 'rgba(24,10,30,0.92)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawTitle(ctx) {
  G.buttons = [];
  drawBackdrop(ctx, 1280, 800);
  // hero line-up silhouettes on the ridge
  const showcase = ['knight', 'archer', 'pyro', 'cleric', 'rogue', 'lancer', 'warden', 'alchemist'];
  showcase.forEach((id, i) => {
    const cls = CLASSES.find((c) => c.id === id);
    const fake = { side: 'hero', kind: id, color: cls.color, cloak: cls.cloak, weapon: cls.weapon, flash: 0 };
    const x = 190 + i * 128, y = 694 + Math.sin(G.time * 2 + i) * 4;
    ctx.fillStyle = 'rgba(10,5,18,0.5)';
    ctx.beginPath(); ctx.ellipse(x, y + 6, 34, 11, 0, 0, 7); ctx.fill();
    drawUnitFigure(ctx, fake, x, y, 1.45);
    ctx.fillStyle = cls.color; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(cls.name, x, y + 34);
  });
  titleText(ctx, 'EMBERFALL', 640, 196, 108);
  titleText(ctx, 'T A C T I C S', 640, 262, 54, '#ffb36e');
  ctx.fillStyle = '#fff4e0'; ctx.font = 'italic 21px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('Height and spreading fire decide the battle. Defend the burning hilltop village.', 640, 308);
  ctx.fillStyle = '#ffd9a8'; ctx.font = 'bold 17px Georgia';
  ctx.fillText('8 classes · 24 abilities · 11 maps · 3 acts · enemy intents · damage forecasts · ledge knockback', 640, 342);
  panel(ctx, 340, 372, 600, 118);
  ctx.fillStyle = '#e8d9c0'; ctx.font = '16px Georgia'; ctx.textAlign = 'left';
  wrapText(ctx, 'Pick a squad of 4. Blue tiles move, red tiles strike. Fire spreads downwind every round — lure raiders into the burn, hold the high ground, and knock them off the terraces.', 640 - 272, 404, 544, 22);
  button(ctx, 'to-roster', 490, 512, 300, 58, '⚔  BEGIN THE DEFENCE', { primary: true, fontSize: 20, glow: 'rgba(255,140,60,0.6)' });
  ctx.fillStyle = '#c9b8a8'; ctx.font = '14px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('Mouse + keyboard · click hero, click tile, confirm the forecast · E ends turn', 640, 602);
}

export function drawRoster(ctx) {
  G.buttons = [];
  drawBackdrop(ctx, 1280, 800);
  const def = mapDef();
  titleText(ctx, 'CHOOSE YOUR SQUAD', 640, 74, 44);
  ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`${def.name} · ${def.act} — 🎯 ${def.goal}`, 640, 108);
  ctx.fillStyle = G.squad.length === 4 ? '#8affa8' : '#ffb36e'; ctx.font = 'bold 17px Georgia';
  ctx.fillText(`Squad ${G.squad.length}/4 — click cards to swap heroes`, 640, 136);
  CLASSES.forEach((cls, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 44 + col * 304, y = 156 + row * 262, w = 288, h = 246;
    const picked = G.squad.includes(cls.id);
    const lift = picked ? -6 + Math.sin(G.time * 3.4 + i) * 2 : 0;
    G.buttons.push({ id: 'roster-card', x, y: y + lift, w, h, data: cls.id });
    ctx.save();
    if (picked) { ctx.shadowColor = cls.color; ctx.shadowBlur = 22; }
    panel(ctx, x, y + lift, w, h, picked ? 'rgba(52,34,64,0.95)' : 'rgba(24,16,38,0.88)');
    ctx.restore();
    if (picked) {
      ctx.fillStyle = cls.color;
      roundRect(ctx, x + w - 96, y + lift + 10, 84, 26, 13); ctx.fill();
      ctx.fillStyle = '#241536'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'center';
      ctx.fillText(`★ SQUAD ${G.squad.indexOf(cls.id) + 1}`, x + w - 54, y + lift + 28);
    }
    const fake = { side: 'hero', kind: cls.id, color: cls.color, cloak: cls.cloak, weapon: cls.weapon, flash: 0 };
    ctx.fillStyle = 'rgba(10,5,18,0.45)';
    ctx.beginPath(); ctx.ellipse(x + 58, y + lift + 118, 36, 11, 0, 0, 7); ctx.fill();
    drawUnitFigure(ctx, fake, x + 58, y + lift + 116, 1.5);
    ctx.textAlign = 'left';
    ctx.fillStyle = cls.color; ctx.font = 'bold 23px Georgia';
    ctx.fillText(cls.name, x + 112, y + lift + 44);
    ctx.fillStyle = '#ffd9a8'; ctx.font = 'italic 14px Georgia';
    ctx.fillText(cls.title, x + 112, y + lift + 66);
    ctx.fillStyle = '#e8d9c0'; ctx.font = '14.5px Georgia';
    ctx.fillText(`HP ${cls.hp + G.boons.hp} · ATK ${cls.atk + G.boons.atk} · DEF ${cls.def}`, x + 112, y + lift + 92);
    ctx.fillText(`MOVE ${cls.move + G.boons.move} · SPD ${cls.speed}`, x + 112, y + lift + 114);
    ctx.font = '13.5px Georgia'; ctx.fillStyle = '#c9b8a8';
    wrapText(ctx, cls.blurb, x + 16, y + lift + 146, w - 32, 17);
    cls.abilities.forEach((ability, j) => {
      ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 13.5px Georgia';
      ctx.fillText(`${ability.icon} ${ability.name}`, x + 16, y + lift + 190 + j * 19);
      ctx.fillStyle = '#ffb36e'; ctx.font = '12.5px Georgia'; ctx.textAlign = 'right';
      const range = ability.range[0] === ability.range[1] ? `${ability.range[1]}` : `${ability.range[0]}-${ability.range[1]}`;
      ctx.fillText(`rng ${range}${ability.power ? ` · pow ${ability.power}` : ''}${ability.cd ? ` · cd ${ability.cd}` : ''}`, x + w - 14, y + lift + 190 + j * 19);
      ctx.textAlign = 'left';
    });
  });
  button(ctx, 'start-battle', 440, 700, 400, 56,
    G.squad.length === 4 ? `⚔  TO BATTLE — ${def.name.split('·')[1].trim().toUpperCase()}` : `PICK ${4 - G.squad.length} MORE`,
    { primary: G.squad.length === 4, disabled: G.squad.length !== 4, fontSize: 19, glow: 'rgba(255,140,60,0.6)' });
  if (G.mapIndex > 0) button(ctx, 'back-title', 44, 708, 170, 42, '← Title', {});
}

export function drawVictory(ctx) {
  G.buttons = [];
  drawBackdrop(ctx, 1280, 800);
  const r = G.result || { stars: 3, rounds: G.round, losses: 0, kills: 0, why: '' };
  titleText(ctx, 'VICTORY', 640, 210, 92, '#ffe9a8');
  ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) {
    const x = 640 + (i - 1) * 110, y = 300 + Math.sin(G.time * 3 + i * 1.3) * 5;
    ctx.font = '76px Georgia';
    ctx.fillStyle = i < r.stars ? '#ffd24f' : 'rgba(160,150,170,0.35)';
    if (i < r.stars) { ctx.shadowColor = '#ffb36e'; ctx.shadowBlur = 24; }
    ctx.fillText('★', x, y);
    ctx.shadowBlur = 0;
  }
  ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 22px Georgia';
  ctx.fillText(`${mapDef().name} — ${r.why}`, 640, 372);
  panel(ctx, 440, 400, 400, 118);
  ctx.fillStyle = '#e8d9c0'; ctx.font = '18px Georgia';
  ctx.fillText(`Rounds: ${r.rounds}      Raiders down: ${r.kills}`, 640, 442);
  ctx.fillText(`Heroes lost: ${r.losses}      ${r.losses === 0 ? 'Flawless!' : 'The hill remembers them.'}`, 640, 474);
  const last = G.mapIndex >= MAPS.length - 1;
  button(ctx, last ? 'campaign-won' : 'to-upgrade', 470, 548, 340, 58,
    last ? '👑 CLAIM THE SUMMIT' : '➡ CHOOSE A BOON', { primary: true, fontSize: 20, glow: 'rgba(255,200,90,0.6)' });
  button(ctx, 'replay-map', 520, 622, 240, 44, '↻ Replay map', {});
  // the squad, still standing, under a sky that is finally only dusk
  G.squad.forEach((id, i) => {
    const cls = CLASSES.find((c) => c.id === id);
    const fake = { side: 'hero', kind: id, color: cls.color, cloak: cls.cloak, weapon: cls.weapon, flash: 0 };
    const x = 440 + i * 134, y = 752 + Math.sin(G.time * 2.4 + i * 1.2) * 3;
    ctx.fillStyle = 'rgba(10,5,18,0.5)';
    ctx.beginPath(); ctx.ellipse(x, y + 5, 30, 9, 0, 0, 7); ctx.fill();
    drawUnitFigure(ctx, fake, x, y, 1.25);
  });
}

export function drawDefeat(ctx) {
  G.buttons = [];
  drawBackdrop(ctx, 1280, 800);
  titleText(ctx, 'THE HILL FALLS', 640, 240, 76, '#ff8a7a');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 21px Georgia';
  ctx.fillText(`${mapDef().name} — ${(G.result && G.result.why) || 'The fire took the village.'}`, 640, 310);
  ctx.fillStyle = '#e8d9c0'; ctx.font = '17px Georgia';
  ctx.fillText('Hold high ground, watch the hatched fire preview, and knock them into the burn.', 640, 348);
  button(ctx, 'retry-map', 470, 410, 340, 58, '↻ TRY AGAIN', { primary: true, fontSize: 20 });
  button(ctx, 'to-roster', 520, 484, 240, 44, 'Change squad', {});
}

const BOONS = [
  { id: 'hp', icon: '❤', name: 'Emberheart', text: 'Every hero +6 max HP for the rest of the campaign.' },
  { id: 'atk', icon: '⚔', name: 'Sharpened Resolve', text: 'Every hero +1 ATK. Forecasts get scarier.' },
  { id: 'move', icon: '👢', name: 'Ashwalker Boots', text: 'Every hero +1 MOVE. Outrun the fire line.' },
];

export function drawUpgrade(ctx) {
  G.buttons = [];
  drawBackdrop(ctx, 1280, 800);
  titleText(ctx, 'CHOOSE A BOON', 640, 150, 52);
  ctx.fillStyle = '#fff4e0'; ctx.font = '18px Georgia'; ctx.textAlign = 'center';
  const next = MAPS[G.mapIndex + 1];
  ctx.fillText(next ? `Next: ${next.name} · ${next.act} — ${next.goal}` : '', 640, 192);
  BOONS.forEach((boon, i) => {
    const x = 130 + i * 360, y = 250, w = 330, h = 300;
    G.buttons.push({ id: 'boon', x, y, w, h, data: boon.id });
    const hover = G.mouse && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
    panel(ctx, x, y + (hover ? -8 : 0), w, h, hover ? 'rgba(58,38,70,0.96)' : 'rgba(24,16,38,0.9)');
    ctx.font = '72px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(boon.icon, x + w / 2, y + 116 + (hover ? -8 : 0));
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 25px Georgia';
    ctx.fillText(boon.name, x + w / 2, y + 172 + (hover ? -8 : 0));
    ctx.fillStyle = '#e8d9c0'; ctx.font = '16px Georgia';
    wrapText(ctx, boon.text, x + 34, y + 208 + (hover ? -8 : 0), w - 68, 22);
    ctx.fillStyle = '#ffb36e'; ctx.font = 'bold 14px Georgia';
    ctx.fillText(`owned ×${G.boons[boon.id] === 0 ? 0 : boon.id === 'hp' ? G.boons.hp / 6 : G.boons[boon.id]}`, x + w / 2, y + h - 26 + (hover ? -8 : 0));
  });
}

export function drawCampaignWon(ctx) {
  G.buttons = [];
  drawBackdrop(ctx, 1280, 800);
  titleText(ctx, '👑 EMBERFALL HELD', 640, 230, 72, '#ffe9a8');
  ctx.textAlign = 'center';
  const total = G.stars.reduce((a, b) => a + (b || 0), 0);
  ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 24px Georgia';
  ctx.fillText(`Captain Vess is routed. The village still stands.`, 640, 300);
  ctx.fillStyle = '#ffd24f'; ctx.font = 'bold 34px Georgia';
  ctx.fillText(`★ ${total} / 33 stars across 11 maps`, 640, 356);
  ctx.fillStyle = '#e8d9c0'; ctx.font = '17px Georgia';
  ctx.fillText(MAPS.map((m, i) => `${i + 1}:${'★'.repeat(G.stars[i] || 0) || '—'}`).join('   '), 640, 400);
  button(ctx, 'new-campaign', 470, 460, 340, 58, '↻ NEW CAMPAIGN', { primary: true, fontSize: 20, glow: 'rgba(255,200,90,0.6)' });
}
