// hud.js — top bar, turn-order strip, unit card, ability buttons, forecast panel, log.
// Buttons register their rects in G.buttons each frame; input.js hit-tests them.

import { G, heroes, foes, mapDef, turnOrder, tileAt, terrainOf } from './state.js';
import { panel, roundRect } from './render-board.js';
import { drawUnitFigure } from './render-units.js';
import { windName } from './flow.js';

export function button(ctx, id, x, y, w, h, label, opts = {}) {
  G.buttons.push({ id, x, y, w, h, data: opts.data });
  const hover = G.mouse && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  ctx.save();
  if (opts.glow) { ctx.shadowColor = opts.glow; ctx.shadowBlur = 16; }
  roundRect(ctx, x, y, w, h, 10);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.disabled) { grad.addColorStop(0, '#3a3244'); grad.addColorStop(1, '#2c2636'); }
  else if (opts.primary) { grad.addColorStop(0, hover ? '#ffb36e' : '#f28a3d'); grad.addColorStop(1, '#c75a24'); }
  else if (opts.active) { grad.addColorStop(0, '#3d7ab8'); grad.addColorStop(1, '#2a5a8c'); }
  else { grad.addColorStop(0, hover ? '#4a3a63' : '#3a2c50'); grad.addColorStop(1, '#2a1f3e'); }
  ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = opts.active ? '#9ad8ff' : 'rgba(255,196,110,0.6)';
  ctx.lineWidth = opts.active ? 2.4 : 1.5; ctx.stroke();
  // Balatro sheen sweep on the primary button
  if (opts.primary && !opts.disabled) {
    ctx.save(); roundRect(ctx, x, y, w, h, 10); ctx.clip();
    const sweep = ((G.time * 0.45) % 1.6 - 0.3) * (w + 80);
    const sheen = ctx.createLinearGradient(x + sweep - 34, y, x + sweep + 34, y);
    sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(0.5, 'rgba(255,255,255,0.34)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen; ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  ctx.fillStyle = opts.disabled ? '#8a8199' : '#fff4e0';
  ctx.font = `bold ${opts.fontSize || 16}px Georgia`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function drawTopBar(ctx) {
  panel(ctx, 14, 12, 1252, 58);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 25px Georgia';
  ctx.fillText('🔥 EMBERFALL TACTICS', 30, 50);
  const def = mapDef();
  ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 17px Georgia';
  ctx.fillText(`${def.name} · ${def.act}`, 356, 38);
  ctx.fillStyle = '#e8d9c0'; ctx.font = '14.5px Georgia';
  const goalText = `🎯 ${def.goal}`;
  if (ctx.measureText(goalText).width > 420) ctx.font = '12.5px Georgia';
  ctx.fillText(goalText, 356, 60);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 19px Georgia';
  const defendNote = def.objective === 'defend' ? ` · GATE ${Math.max(0, G.gateHp)} HP` : '';
  ctx.fillText(`ROUND ${G.round}${def.objective === 'defend' ? '/' + def.rounds : ''}${defendNote}`, 1008, 38);
  ctx.fillStyle = '#ffb36e'; ctx.font = 'bold 14.5px Georgia';
  ctx.fillText(`🌬 ${windName()} · ${heroes().filter((u) => !u.npc).length} vs ${foes().length} · 🔥 spreads/round`, 1008, 60);
  ctx.textAlign = 'left';
  button(ctx, 'end-turn', 1022, 19, 228, 44,
    G.phase === 'player' ? 'END TURN ⏭  (E)' : 'ENEMY PHASE…',
    { primary: G.phase === 'player', disabled: G.phase !== 'player' || G.busy, glow: 'rgba(255,140,60,0.55)' });
}

function drawTurnStrip(ctx) {
  const order = turnOrder();
  panel(ctx, 14, 80, 52 + order.length * 54, 74);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('TURN', 24, 98); ctx.fillText('ORDER', 24, 112);
  ctx.fillStyle = '#c9b8a8'; ctx.font = '10.5px Georgia';
  ctx.fillText('by speed', 24, 128);
  order.forEach((unit, i) => {
    const x = 76 + i * 54, y = 84;
    const done = unit.side === 'hero' && unit.acted;
    ctx.save();
    roundRect(ctx, x, y, 48, 64, 8);
    ctx.fillStyle = unit.side === 'hero' ? 'rgba(46,90,140,0.85)' : 'rgba(120,40,44,0.85)';
    if (done) ctx.fillStyle = 'rgba(70,64,84,0.85)';
    ctx.fill();
    ctx.strokeStyle = G.selected === unit ? '#ffe9a8' : 'rgba(255,220,180,0.4)';
    ctx.lineWidth = G.selected === unit ? 2.6 : 1.2; ctx.stroke();
    ctx.beginPath(); roundRect(ctx, x, y, 48, 64, 8); ctx.clip();
    drawUnitFigure(ctx, unit, x + 24, y + 52, 0.62);
    ctx.restore();
    ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 10px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(unit.npc ? 'Miller' : unit.name.split(' ').pop(), x + 24, y + 62);
    // mini hp
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 4, y + 3, 40, 5);
    ctx.fillStyle = unit.side === 'hero' ? '#57d977' : '#ff6e5a';
    ctx.fillRect(x + 4, y + 3, 40 * Math.max(0, unit.hp / unit.maxHp), 5);
  });
}

function drawUnitCard(ctx, x, y, w) {
  const unit = G.selected || G.inspect;
  panel(ctx, x, y, w, 196);
  if (!unit) {
    ctx.fillStyle = '#e8d9c0'; ctx.font = '15px Georgia'; ctx.textAlign = 'left';
    ctx.fillText('Select a hero (blue ring).', x + 16, y + 34);
    ctx.fillText('Blue tiles = move · Red = attack range', x + 16, y + 58);
    ctx.fillText('Hatched orange = fire spreads there', x + 16, y + 82);
    ctx.fillText('next round. High ground: +damage,', x + 16, y + 106);
    ctx.fillText('+range, knock foes off ledges!', x + 16, y + 130);
    ctx.fillStyle = '#ffb36e'; ctx.font = 'bold 14px Georgia';
    ctx.fillText('Enemy bubbles show their intent.', x + 16, y + 160);
    return;
  }
  // portrait stage: arched backdrop in class colour + pedestal (FE presentation)
  ctx.save();
  roundRect(ctx, x + 12, y + 12, 68, 88, 10); ctx.clip();
  const pg = ctx.createLinearGradient(x + 12, y + 12, x + 12, y + 100);
  pg.addColorStop(0, unit.color); pg.addColorStop(1, 'rgba(24,16,38,0.9)');
  ctx.globalAlpha = 0.5; ctx.fillStyle = pg; ctx.fillRect(x + 12, y + 12, 68, 88);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,220,170,0.25)';
  ctx.beginPath(); ctx.arc(x + 46, y + 44, 27, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(10,6,18,0.55)';
  ctx.beginPath(); ctx.ellipse(x + 46, y + 95, 25, 6, 0, 0, 7); ctx.fill();
  ctx.restore();
  roundRect(ctx, x + 12, y + 12, 68, 88, 10);
  ctx.strokeStyle = 'rgba(232,182,76,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  drawUnitFigure(ctx, unit, x + 46, y + 97, 0.98);
  ctx.textAlign = 'left';
  ctx.fillStyle = unit.color; ctx.font = 'bold 21px Georgia';
  ctx.fillText(unit.name, x + 92, y + 34);
  ctx.fillStyle = '#e8d9c0'; ctx.font = '12.5px Georgia';
  const tile = tileAt(unit.x, unit.y);
  ctx.fillText(`${unit.side === 'hero' ? 'Hero' : 'Enemy'} · ${terrainOf(tile).name} · ht ${tile.height}${tile.fire ? ' · 🔥' : ''}`, x + 92, y + 54);
  // hp bar
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; roundRect(ctx, x + 92, y + 62, w - 112, 16, 5); ctx.fill();
  const frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = frac > 0.35 ? '#57d977' : '#ffb36e';
  if (frac > 0) { roundRect(ctx, x + 92, y + 62, (w - 112) * frac, 16, 5); ctx.fill(); }
  ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`HP ${Math.max(0, unit.hp)}/${unit.maxHp}${unit.shield ? `  🛡${unit.shield}` : ''}`, x + 92 + (w - 112) / 2, y + 74.5);
  ctx.textAlign = 'left'; ctx.fillStyle = '#e8d9c0'; ctx.font = '14.5px Georgia';
  ctx.fillText(`⚔ ATK ${unit.atk}   🛡 DEF ${unit.def - unit.shred}   👢 MOVE ${unit.move}${unit.slow ? '−2' : ''}   ⚡ SPD ${unit.speed}`, x + 16, y + 118);
  const status = [];
  if (unit.burn) status.push(`🔥 burning ${unit.burn}`);
  if (unit.slow) status.push(`❄ slowed ${unit.slow}`);
  if (unit.root) status.push(`🌿 rooted ${unit.root}`);
  if (unit.shred) status.push(`🧪 armour −${unit.shred}`);
  if (unit.evade) status.push(`💨 smoke evade`);
  if (unit.intent) status.push(`Intent: ${unit.intent.icon} ${unit.intent.damage} → ${unit.intent.targetName}`);
  ctx.fillStyle = '#ffb36e'; ctx.font = 'bold 13.5px Georgia';
  ctx.fillText(status.join(' · ') || (unit.side === 'hero' ? (unit.acted ? 'Done for this round.' : unit.moved ? 'Moved — attack, or undo (U).' : 'Ready: move, then attack.') : 'Watch its intent bubble.'), x + 16, y + 142);
  if (unit.side === 'hero' && unit.abilities && !unit.acted && G.phase === 'player') {
    unit.abilities.forEach((ability, i) => {
      const bx = x + 14 + i * ((w - 28) / 3);
      const cd = unit.cooldowns[i];
      button(ctx, 'ability', bx, y + 152, (w - 36) / 3, 36,
        `${ability.icon} ${ability.name.split(' ').slice(-1)[0]}${cd ? ` (${cd})` : ''}`,
        { active: G.ability === i, disabled: cd > 0, data: i, fontSize: 13.5 });
    });
  } else if (unit.abilities) {
    ctx.fillStyle = '#c9b8a8'; ctx.font = '13px Georgia';
    ctx.fillText(unit.abilities.map((a) => `${a.icon} ${a.name}`).join('  ·  '), x + 16, y + 172);
  }
}

function drawForecast(ctx, x, y, w) {
  const f = G.forecast;
  if (!f) return;
  const lift = Math.min(1, (G.forecastT || 0) * 6);
  const yy = y + (1 - lift) * 18;
  ctx.save(); ctx.globalAlpha = lift;
  panel(ctx, x, yy, w, 228, f.lethal ? 'rgba(64,18,26,0.96)' : 'rgba(46,20,30,0.94)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 17px Georgia';
  ctx.fillText('⚔ DAMAGE FORECAST', x + 16, yy + 27);
  if (f.lethal) { // the kill, called before you commit
    ctx.save();
    ctx.shadowColor = 'rgba(255,60,40,0.8)'; ctx.shadowBlur = 14;
    roundRect(ctx, x + w - 104, yy + 9, 88, 26, 13);
    ctx.fillStyle = '#c22630'; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffe9d2'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('☠ LETHAL', x + w - 60, yy + 27);
    ctx.restore();
    ctx.textAlign = 'left';
  }
  // Fire Emblem VS row: both portraits face off, names blue vs red
  for (const [u, cx, col] of [[f.attacker, x + 38, '#9ad8ff'], [f.defender, x + w - 38, '#ff9a8a']]) {
    ctx.save();
    roundRect(ctx, cx - 27, yy + 36, 54, 52, 8); ctx.clip();
    ctx.globalAlpha = 0.4; ctx.fillStyle = u.color; ctx.fillRect(cx - 27, yy + 36, 54, 52);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(10,6,18,0.5)';
    ctx.beginPath(); ctx.ellipse(cx, yy + 85, 19, 4.4, 0, 0, 7); ctx.fill();
    ctx.restore();
    roundRect(ctx, cx - 27, yy + 36, 54, 52, 8);
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    drawUnitFigure(ctx, u, cx, yy + 86, 0.56);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9ad8ff'; ctx.font = 'bold 16.5px Georgia';
  ctx.fillText(f.attacker.name, x + w / 2, yy + 52);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 13.5px Georgia';
  ctx.fillText(`${f.ability.icon} ${f.ability.name}`, x + w / 2, yy + 70);
  ctx.fillStyle = '#ff9a8a'; ctx.font = 'bold 16.5px Georgia';
  ctx.fillText(`→ ${f.defender.name}`, x + w / 2, yy + 88);
  ctx.textAlign = 'left';
  // defender HP bar with the incoming damage shown as the part that disappears
  const barW = w - 32, hpFrac = Math.max(0, f.defender.hp / f.defender.maxHp);
  const afterFrac = Math.max(0, (f.defender.hp - f.damage) / f.defender.maxHp);
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  roundRect(ctx, x + 16, yy + 94, barW, 11, 5); ctx.fill();
  ctx.fillStyle = '#ff8a3d';
  if (hpFrac > 0) { roundRect(ctx, x + 16, yy + 94, barW * hpFrac, 11, 5); ctx.fill(); }
  ctx.fillStyle = '#57d977';
  if (afterFrac > 0) { roundRect(ctx, x + 16, yy + 94, barW * afterFrac, 11, 5); ctx.fill(); }
  ctx.fillStyle = '#fff4e0'; ctx.font = 'bold 10.5px Georgia'; ctx.textAlign = 'right';
  ctx.fillText(`HP ${Math.max(0, f.defender.hp)} → ${Math.max(0, f.defender.hp - f.damage)} / ${f.defender.maxHp}`, x + w - 20, yy + 103);
  ctx.textAlign = 'left';
  // big readable numbers
  ctx.textAlign = 'center';
  const cols = [
    [`${f.hit}%`, 'HIT', '#9ad8ff'],
    [`${f.damage}`, 'DAMAGE', '#ffd24f'],
    [`${f.crit}%`, 'CRIT', '#ff9a3d'],
    [f.counter ? `${f.counter.damage}` : '—', 'COUNTER', '#ff8a7a'],
  ];
  cols.forEach(([value, label, color], i) => {
    const cx = x + 42 + i * ((w - 60) / 4);
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = 12;
    ctx.fillStyle = color; ctx.font = 'bold 38px Georgia';
    ctx.fillText(value, cx, yy + 140);
    ctx.restore();
    ctx.fillStyle = '#e8d9c0'; ctx.font = 'bold 11.5px Georgia';
    ctx.fillText(label, cx, yy + 157);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd9a8'; ctx.font = 'bold 14px Georgia';
  const notes = f.notes.length ? f.notes.join(' · ') : 'Clean shot, no modifiers';
  wrapText(ctx, notes, x + 16, yy + 174, w - 32, 16);
  button(ctx, 'confirm-attack', x + 14, yy + 190, (w - 36) / 2, 32, '✔ ATTACK (Enter)', { primary: true, fontSize: 14.5, glow: 'rgba(255,120,60,0.6)' });
  button(ctx, 'cancel-attack', x + 22 + (w - 36) / 2, yy + 190, (w - 36) / 2, 32, '✖ Cancel (Esc)', { fontSize: 14.5 });
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawHud(ctx) {
  G.buttons = [];
  drawTopBar(ctx);
  drawTurnStrip(ctx);
  const px = 958, pw = 308;
  drawUnitCard(ctx, px, 80, pw);
  if (G.forecast) drawForecast(ctx, px, 288, pw);
  else {
    panel(ctx, px, 288, pw, 228);
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'left';
    ctx.fillText('📜 BATTLE LOG', px + 16, 316);
    ctx.fillStyle = '#e8d9c0'; ctx.font = '13.5px Georgia';
    G.log.slice(0, 7).forEach((line, i) => wrapText(ctx, `• ${line}`, px + 16, 342 + i * 23, pw - 32, 16));
  }
  panel(ctx, px, 528, pw, 174);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 19px Georgia';
  ctx.fillText('8 CLASSES · 24 ABILITIES', px + 16, 556);
  ctx.fillStyle = '#ffb36e'; ctx.font = 'bold 16px Georgia';
  ctx.fillText('11 MAPS · 3 ACTS · 7 ENEMY KINDS', px + 16, 580);
  ctx.fillStyle = '#e8d9c0'; ctx.font = '13.5px Georgia';
  const help = [
    '🔵 blue = move · 🔴 red = strike range',
    '🟠 hatched = fire spreads there next round',
    'Height +2 dmg/level · ledge falls hurt',
    'Bubbles = enemy intent · forecast first!',
    'Click hero → tile → foe · Enter confirms',
    'Keys 1-3 abilities · U undo · E end turn',
  ];
  help.forEach((line, i) => ctx.fillText(line, px + 16, 606 + i * 17));
  button(ctx, 'undo-move', px + 14, 714, 136, 40, '↩ Undo (U)', { disabled: !(G.selected && G.selected.moved && !G.selected.acted) });
  button(ctx, 'wait-unit', px + 158, 714, 136, 40, '⏸ Wait', { disabled: !(G.selected && !G.selected.acted) });
  // phase banner
  if (G.messageT > 0) {
    const a = Math.min(1, G.messageT);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = 'bold 40px Georgia'; ctx.textAlign = 'center';
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(18,8,26,0.9)';
    ctx.strokeText(G.message, 480, 210);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(G.message, 480, 210);
    ctx.restore();
  }
}
