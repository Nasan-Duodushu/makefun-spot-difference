// game.js — Twin Pictures: a spot-the-difference hunt in three scenes.
// Click (or arrow-key to) anything that differs between the two panels.
// Finds ring both pictures and tick the counter down; wrong taps cost
// five seconds. Three hints per scene pulse around a remaining change.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { playFound, playWrong, playHint, playClear, playTick } from './audio.js';

const W = 1280;
const H = 800;
const PANELS = [
  { x: 36, y: 168 },
  { x: 684, y: 168 },
];
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  screen: 'title', // title | play | clear | win | timeup
  level: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hint: null, // {diff, until}
  timeLeft: 0,
  score: 0,
  streak: 0,
  message: '',
  messageUntil: 0,
  reticle: { panel: 1, x: 280, y: 250, visible: false },
  rings: [], // {x, y, born, panel} find animations
  crosses: [], // {x, y, born, panel} wrong-tap marks
  sparks: [],
  lastTickSecond: -1,
  frozen: Boolean(shotMode),
};

function level() {
  return LEVELS[state.level];
}
function remaining() {
  return level().diffs.length - state.found.size;
}
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = performance.now() + seconds * 1000;
}

function startLevel(index, keepScore = true) {
  state.level = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hint = null;
  state.rings = [];
  state.crosses = [];
  state.sparks = [];
  state.streak = 0;
  state.timeLeft = level().seconds;
  state.screen = 'play';
  if (!keepScore) state.score = 0;
  say(`${level().name} — ${level().tagline}`, 3.4);
}

function burst(panel, x, y) {
  const p = PANELS[panel];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    state.sparks.push({
      x: p.x + x, y: p.y + y,
      vx: Math.cos(a) * (40 + (i % 4) * 22),
      vy: Math.sin(a) * (40 + (i % 3) * 26) - 26,
      born: performance.now(),
      colour: ['#ffd76e', '#8fe3d4', '#f7a8c4', '#fff6d6'][i % 4],
    });
  }
}

function markAt(panel, x, y) {
  if (state.screen !== 'play') return;
  const diffs = level().diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  const now = performance.now();
  if (best >= 0) {
    state.found.add(best);
    state.streak += 1;
    const gained = 100 + Math.min(state.streak - 1, 5) * 20;
    state.score += gained;
    const d = diffs[best];
    for (let p = 0; p < 2; p++) {
      state.rings.push({ panel: p, x: d.x, y: d.y, r: d.r, born: now });
      burst(p, d.x, d.y);
    }
    playFound(state.streak);
    if (remaining() === 0) {
      const bonus = Math.ceil(state.timeLeft) * 2;
      state.score += bonus;
      state.screen = state.level === LEVELS.length - 1 ? 'win' : 'clear';
      playClear();
      say(`Scene cleared! Time bonus +${bonus}.`, 5);
    } else {
      say(`Found ${d.label}! +${gained} · ${remaining()} to go.`);
    }
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.crosses.push({ panel, x, y, born: now });
    playWrong();
    say('Nothing changed there — five seconds gone.');
  }
}

function useHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return;
  const left = level().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft -= 1;
  state.hint = { diff: level().diffs[pick], until: performance.now() + 2600 };
  state.score = Math.max(0, state.score - 40);
  playHint();
  say(`Hint: look for ${level().diffs[pick].label}. (−40)`);
}

// ---------- drawing ----------
function roundRect(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
function text(str, x, y, size, fill, align = 'center', weight = 700) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#221d3d');
  g.addColorStop(0.55, '#33294f');
  g.addColorStop(1, '#241d33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W;
    const y = (i * 97) % 150;
    ctx.beginPath();
    ctx.arc(x, y + 8, i % 7 === 0 ? 2 : 1.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,246,214,0.55)';
    ctx.fill();
  }
}

function drawHud(now) {
  text('TWIN PICTURES', 40, 44, 40, '#fff6d6', 'left');
  text('a spot-the-difference hunt', 42, 78, 19, '#c9bde0', 'left', 400);
  // scene tabs
  LEVELS.forEach((lv, i) => {
    const x = 430 + i * 196;
    const active = i === state.level;
    roundRect(x, 24, 184, 52, 14, active ? '#ffd76e' : 'rgba(255,246,214,0.1)',
      active ? null : 'rgba(255,246,214,0.35)');
    const short = ['Harbor at Dawn', 'The Night Market', 'Observatory Garden'][i];
    text(`${i + 1}. ${short}`, x + 92, 50, 15.5, active ? '#33294f' : '#e8def5');
  });
  // counter band: the heart of the game, big and unmissable
  const found = state.found.size;
  const total = level().diffs.length;
  roundRect(36, 96, 760, 56, 16, 'rgba(20,16,38,0.72)', 'rgba(255,215,110,0.5)');
  text(`${found} of ${total} found`, 64, 124, 31, '#ffd76e', 'left');
  text(remaining() === 0 ? 'none remain!' : `${remaining()} still hiding`, 330, 124, 24, '#fff6d6', 'left', 400);
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(560 + i * 21, 124, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = i < found ? '#8fe3d4' : 'rgba(255,246,214,0.22)';
    ctx.fill();
    if (i < found) {
      ctx.strokeStyle = '#fff6d6';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // clock + score + hints
  const urgent = state.screen === 'play' && state.timeLeft <= 20;
  roundRect(812, 96, 150, 56, 16, urgent ? '#7d2a35' : 'rgba(20,16,38,0.72)',
    urgent ? '#ff9d76' : 'rgba(255,246,214,0.35)');
  text(`◷ ${fmtTime(state.timeLeft)}`, 887, 124, 30, urgent ? '#ffd9c9' : '#fff6d6');
  roundRect(976, 96, 128, 56, 16, 'rgba(20,16,38,0.72)', 'rgba(255,246,214,0.35)');
  text(`★ ${state.score}`, 1040, 124, 27, '#ffd76e');
  roundRect(1118, 96, 126, 56, 16, 'rgba(20,16,38,0.72)', 'rgba(143,227,212,0.55)');
  text(`💡 × ${state.hintsLeft}`, 1181, 124, 25, '#8fe3d4');
  if (state.message && now < state.messageUntil) {
    text(state.message, W / 2, 700, 23, '#fff6d6');
  }
  text('Click a difference in either picture · Arrows + Enter · H hint · R restart · 1–3 scenes',
    W / 2, 742, 18, '#a99cc4', 'center', 400);
  text('Wrong taps cost 5 seconds. Streaks pay extra. Hints cost 40.',
    W / 2, 770, 16, '#7e72a0', 'center', 400);
}

function drawPanels(now) {
  PANELS.forEach((p, variant) => {
    // frame + shadow
    roundRect(p.x - 8, p.y - 8, PANEL_W + 16, PANEL_H + 16, 20, '#17122a');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, PANEL_W, PANEL_H, 12);
    ctx.clip();
    ctx.translate(p.x, p.y);
    level().draw(ctx, variant);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, PANEL_W, PANEL_H, 12);
    ctx.strokeStyle = variant ? '#ffd76e' : '#8fe3d4';
    ctx.lineWidth = 3;
    ctx.stroke();
    // panel caption
    roundRect(p.x + 14, p.y + 12, 118, 34, 17, 'rgba(20,16,38,0.78)');
    text(variant ? 'CHANGED' : 'ORIGINAL', p.x + 73, p.y + 29, 16,
      variant ? '#ffd76e' : '#8fe3d4');
  });
  // found rings on both panels
  level().diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    for (const p of PANELS) {
      ctx.beginPath();
      ctx.arc(p.x + d.x, p.y + d.y, d.r * 0.82, 0, Math.PI * 2);
      ctx.strokeStyle = '#8fe3d4';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x + d.x, p.y + d.y, d.r * 0.82 + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,246,214,0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // tick badge
      ctx.beginPath();
      ctx.arc(p.x + d.x + d.r * 0.6, p.y + d.y - d.r * 0.6, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#1f9e8f';
      ctx.fill();
      text('✓', p.x + d.x + d.r * 0.6, p.y + d.y - d.r * 0.6 + 1, 16, '#fff');
    }
  });
  // expanding rings right after a find
  state.rings = state.rings.filter((r) => now - r.born < 650);
  for (const r of state.rings) {
    const t = (now - r.born) / 650;
    const p = PANELS[r.panel];
    ctx.beginPath();
    ctx.arc(p.x + r.x, p.y + r.y, r.r * (0.7 + t * 0.9), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,215,110,${1 - t})`;
    ctx.lineWidth = 6 - t * 4;
    ctx.stroke();
  }
  // wrong-tap crosses
  state.crosses = state.crosses.filter((cx) => now - cx.born < 700);
  for (const cx of state.crosses) {
    const t = (now - cx.born) / 700;
    const p = PANELS[cx.panel];
    ctx.strokeStyle = `rgba(255,110,90,${1 - t})`;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const s = 17;
    ctx.beginPath();
    ctx.moveTo(p.x + cx.x - s, p.y + cx.y - s);
    ctx.lineTo(p.x + cx.x + s, p.y + cx.y + s);
    ctx.moveTo(p.x + cx.x + s, p.y + cx.y - s);
    ctx.lineTo(p.x + cx.x - s, p.y + cx.y + s);
    ctx.stroke();
  }
  // hint pulse: a shrinking ring on the changed panel only
  if (state.hint && now < state.hint.until) {
    const d = state.hint.diff;
    const p = PANELS[1];
    const phase = (now % 850) / 850;
    ctx.beginPath();
    ctx.arc(p.x + d.x, p.y + d.y, d.r + 46 * (1 - phase), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,215,110,${0.35 + phase * 0.6})`;
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 9]);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    state.hint = null;
  }
  // keyboard reticle
  if (state.reticle.visible && state.screen === 'play') {
    const p = PANELS[state.reticle.panel];
    const x = p.x + state.reticle.x;
    const y = p.y + state.reticle.y;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff6d6';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd76e';
    ctx.fill();
  }
  // sparks
  state.sparks = state.sparks.filter((s) => now - s.born < 750);
  for (const s of state.sparks) {
    const t = (now - s.born) / 750;
    ctx.beginPath();
    ctx.arc(s.x + s.vx * t, s.y + s.vy * t + 90 * t * t, 4.5 * (1 - t) + 1, 0, Math.PI * 2);
    ctx.fillStyle = s.colour;
    ctx.globalAlpha = 1 - t;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawOverlay(now) {
  if (state.screen === 'play') return;
  ctx.fillStyle = 'rgba(18,13,34,0.66)';
  ctx.fillRect(0, 150, W, 540);
  roundRect(340, 238, 600, 330, 26, 'rgba(34,28,61,0.97)', '#ffd76e');
  if (state.screen === 'title') {
    text('TWIN PICTURES', W / 2, 302, 52, '#ffd76e');
    text('Two pictures. A handful of quiet changes.', W / 2, 350, 23, '#fff6d6', 'center', 400);
    text('Find them all before the clock runs out —', W / 2, 388, 21, '#c9bde0', 'center', 400);
    text('harbor dawn, night market, observatory garden.', W / 2, 418, 21, '#c9bde0', 'center', 400);
    roundRect(490, 452, 300, 62, 31, '#ffd76e');
    text('▶  START THE HUNT', W / 2, 484, 25, '#33294f');
    text('or press Enter · scenes on keys 1–3', W / 2, 540, 17, '#a99cc4', 'center', 400);
  } else if (state.screen === 'clear' || state.screen === 'win') {
    const win = state.screen === 'win';
    text(win ? '🏆 ALL THREE SCENES CLEAR!' : '✦ SCENE CLEAR ✦', W / 2, 316, 40, '#ffd76e');
    text(`${level().name}: every difference found`, W / 2, 362, 23, '#fff6d6', 'center', 400);
    text(`Score ${state.score} · ${state.mistakes} wrong taps · ${fmtTime(state.timeLeft)} to spare`,
      W / 2, 402, 21, '#c9bde0', 'center', 400);
    roundRect(430, 438, 420, 62, 31, '#8fe3d4');
    text(win ? '↻  PLAY AGAIN' : `▶  NEXT: ${LEVELS[state.level + 1].name.toUpperCase()}`,
      W / 2, 470, 21, '#17323f');
    text('press Enter', W / 2, 532, 17, '#a99cc4', 'center', 400);
  } else if (state.screen === 'timeup') {
    text('◷ TIME UP', W / 2, 316, 46, '#ff9d76');
    text(`${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${level().name}.`,
      W / 2, 366, 23, '#fff6d6', 'center', 400);
    text(`Score ${state.score} · found ${state.found.size} of ${level().diffs.length}`,
      W / 2, 404, 21, '#c9bde0', 'center', 400);
    roundRect(490, 438, 300, 62, 31, '#ffd76e');
    text('↻  TRY AGAIN', W / 2, 470, 25, '#33294f');
    text('press Enter · the rings now show what you missed', W / 2, 532, 17, '#a99cc4', 'center', 400);
    // reveal the missed ones behind the card edges
    level().diffs.forEach((d, i) => {
      if (state.found.has(i)) return;
      for (const p of PANELS) {
        ctx.beginPath();
        ctx.arc(p.x + d.x, p.y + d.y, d.r * 0.82, 0, Math.PI * 2);
        ctx.strokeStyle = '#ff9d76';
        ctx.lineWidth = 4;
        ctx.setLineDash([9, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === 'play' && !state.frozen) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'timeup';
      playWrong();
    }
  }
  drawBackdrop();
  drawPanels(now);
  drawHud(now);
  drawOverlay(now);
  requestAnimationFrame(frame);
}

// ---------- input ----------
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = canvasPoint(event);
  if (state.screen === 'title') return startLevel(0, false);
  if (state.screen === 'clear') return startLevel(state.level + 1);
  if (state.screen === 'win') return startLevel(0, false);
  if (state.screen === 'timeup') return startLevel(state.level);
  // scene tabs + hint button
  LEVELS.forEach((lv, i) => {
    const tx = 430 + i * 196;
    if (x >= tx && x <= tx + 184 && y >= 24 && y <= 76) startLevel(i);
  });
  if (x >= 1118 && x <= 1244 && y >= 96 && y <= 152) return useHint();
  PANELS.forEach((p, panel) => {
    if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
      state.reticle = { panel, x: x - p.x, y: y - p.y, visible: false };
      markAt(panel, x - p.x, y - p.y);
    }
  });
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Enter' || key === ' ') {
    if (state.screen === 'title') return startLevel(0, false);
    if (state.screen === 'clear') return startLevel(state.level + 1);
    if (state.screen === 'win') return startLevel(0, false);
    if (state.screen === 'timeup') return startLevel(state.level);
    if (state.reticle.visible) {
      return markAt(state.reticle.panel, state.reticle.x, state.reticle.y);
    }
  }
  if (key >= '1' && key <= '3') return startLevel(Number(key) - 1);
  if (key === 'h' || key === 'H') return useHint();
  if (key === 'r' || key === 'R') return startLevel(state.level);
  const step = event.shiftKey ? 42 : 16;
  const r = state.reticle;
  if (key.startsWith('Arrow')) {
    r.visible = true;
    if (key === 'ArrowLeft') r.x -= step;
    if (key === 'ArrowRight') r.x += step;
    if (key === 'ArrowUp') r.y -= step;
    if (key === 'ArrowDown') r.y += step;
    if (r.x < 0 && r.panel === 1) { r.panel = 0; r.x += PANEL_W; }
    if (r.x > PANEL_W && r.panel === 0) { r.panel = 1; r.x -= PANEL_W; }
    r.x = Math.max(0, Math.min(PANEL_W, r.x));
    r.y = Math.max(0, Math.min(PANEL_H, r.y));
    event.preventDefault();
  }
  if (key === 'Tab') {
    r.visible = true;
    r.panel = 1 - r.panel;
    event.preventDefault();
  }
});

// ---------- staged screenshots (?shot=…) ----------
function stageShot(name) {
  const scenes = {
    cover: { level: 1, found: [0, 2, 4, 8], time: 107, score: 460, hints: 2 },
    harbor: { level: 0, found: [0, 4], time: 128, score: 220, hints: 3 },
    observatory: { level: 2, found: [0, 5, 7], time: 164, score: 840, hints: 2 },
    clear: { level: 0, found: 'all', time: 41, score: 1120, hints: 1 },
  };
  const s = scenes[name] || scenes.cover;
  startLevel(s.level, false);
  state.score = s.score;
  state.hintsLeft = s.hints;
  state.timeLeft = s.time;
  const picks = s.found === 'all' ? level().diffs.map((d, i) => i) : s.found;
  picks.forEach((i) => state.found.add(i));
  if (name === 'clear') state.screen = 'clear';
  say(name === 'clear'
    ? 'Scene cleared! Time bonus +82.'
    : `Found ${level().diffs[picks[picks.length - 1]].label}! · ${remaining()} to go.`, 60);
  state.messageUntil = performance.now() + 60000;
}

if (shotMode) stageShot(shotMode);
else {
  state.level = 1;
  state.timeLeft = level().seconds;
  state.found = new Set([0, 2, 4, 8]);
  state.score = 460;
  state.hintsLeft = 2;
}
requestAnimationFrame(frame);
