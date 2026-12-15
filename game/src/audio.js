// audio.js — tiny WebAudio chimes, no audio files.
// A soft two-note "found it", a low buzz for a wrong tap, and a
// little arpeggio when a scene is cleared. Everything is created
// on first use so the browser's autoplay rules stay happy.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFound(streak = 0) {
  const lift = Math.min(streak, 6) * 40;
  tone(880 + lift, 0, 0.22);
  tone(1318 + lift, 0.09, 0.3);
}

export function playWrong() {
  tone(196, 0, 0.22, 'triangle', 0.1);
  tone(147, 0.05, 0.26, 'triangle', 0.08);
}

export function playHint() {
  tone(659, 0, 0.18, 'sine', 0.08);
  tone(988, 0.12, 0.24, 'sine', 0.08);
}

export function playClear() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.4, 'sine', 0.11));
}

export function playTick() {
  tone(1175, 0, 0.07, 'square', 0.03);
}
