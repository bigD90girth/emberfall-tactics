// audio.js — tiny WebAudio synth: no assets, starts on first interaction.

let ctx = null;
export function unlockAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (!ctx) return;
  const osc = ctx.createOscillator(), amp = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type; osc.frequency.setValueAtTime(freq, now);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + dur);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(now); osc.stop(now + dur);
}
function noise(dur, gain = 0.1, freq = 900) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const amp = ctx.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start();
}

export function sfx(name) {
  if (!ctx) return;
  switch (name) {
    case 'select': tone(660, 0.07, 'triangle', 0.06); break;
    case 'move': tone(330, 0.1, 'sine', 0.05, 120); break;
    case 'hit': noise(0.12, 0.16, 1400); tone(150, 0.12, 'square', 0.07, -70); break;
    case 'shoot': noise(0.16, 0.08, 2600); tone(880, 0.14, 'sawtooth', 0.03, -500); break;
    case 'miss': tone(520, 0.16, 'sine', 0.05, -260); break;
    case 'boom': noise(0.45, 0.22, 500); tone(70, 0.4, 'sine', 0.16, -30); break;
    case 'heal': tone(523, 0.16, 'sine', 0.07); setTimeout(() => tone(784, 0.2, 'sine', 0.07), 90); break;
    case 'buff': tone(440, 0.14, 'triangle', 0.07, 220); break;
    case 'down': tone(220, 0.4, 'triangle', 0.1, -140); break;
    case 'fire': noise(0.5, 0.07, 700); break;
    case 'turn': tone(392, 0.12, 'triangle', 0.07); setTimeout(() => tone(587, 0.16, 'triangle', 0.07), 100); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.09), i * 130)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 150)); break;
  }
}
