// scenes.js — the three hand-drawn panels and their differences.
// Every scene is painted twice from the same code: variant 0 is the
// original, variant 1 applies that level's changes. Each difference
// knows where it lives (panel coordinates, 560x500) so the game can
// ring it, hint at it, and judge clicks against it.

export const PANEL_W = 560;
export const PANEL_H = 500;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineTo(x3, y3);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.stroke();
}
function box(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function label(c, text, x, y, size, fill, align = 'center') {
  c.fillStyle = fill;
  c.font = `700 ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [30, -8, 32], [64, 0, 24], [32, 8, 30]]) {
    c.beginPath();
    c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    c.fill();
  }
}
function gull(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 11 * s, y, 12 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 11 * s, y, 12 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke;
  c.lineWidth = 3 * s;
  c.lineCap = 'round';
  c.stroke();
}
function cat(c, x, y, body, eyesOpen) {
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(x, y, 22, 15, 0, 0, Math.PI * 2);
  c.fill();
  circ(c, x + 16, y - 13, 12, body);
  tri(c, x + 7, y - 21, x + 11, y - 33, x + 16, y - 21, body);
  tri(c, x + 18, y - 22, x + 25, y - 32, x + 27, y - 19, body);
  c.beginPath();
  c.arc(x - 24, y - 6, 14, Math.PI * 0.4, Math.PI * 1.5);
  c.strokeStyle = body;
  c.lineWidth = 6;
  c.stroke();
  if (eyesOpen) {
    circ(c, x + 12, y - 14, 2.2, '#17323f');
    circ(c, x + 21, y - 14, 2.2, '#17323f');
  } else {
    line(c, x + 9, y - 14, x + 15, y - 14, '#17323f', 2);
    line(c, x + 18, y - 14, x + 24, y - 14, '#17323f', 2);
  }
}

// ---------- Level 1: Harbor at Dawn (8 differences) ----------
function drawHarbor(c, v) {
  const sky = c.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#7ec8e3');
  sky.addColorStop(0.55, '#f7d9a8');
  sky.addColorStop(1, '#ffb98a');
  box(c, 0, 0, PANEL_W, 330, sky);
  circ(c, 108, 92, 40, '#fff3c4');
  circ(c, 108, 92, 30, '#ffd76e');
  cloud(c, 190, 66, 0.8, 'rgba(255,250,240,0.92)');
  cloud(c, 330, 110, 0.62, 'rgba(255,244,226,0.85)');
  cloud(c, 40, 150, 0.55, 'rgba(255,244,226,0.8)');
  gull(c, 250, 150, 1, '#33566b');
  gull(c, 305, 128, 0.8, '#33566b');
  if (!v) gull(c, 355, 168, 0.9, '#33566b'); // diff: a gull is gone
  // distant hills + lighthouse point
  c.fillStyle = '#5b8a72';
  c.beginPath();
  c.moveTo(0, 330);
  c.quadraticCurveTo(140, 252, 300, 322);
  c.quadraticCurveTo(430, 268, 560, 330);
  c.closePath();
  c.fill();
  // lighthouse
  box(c, 452, 150, 44, 150, '#f4efe4');
  box(c, 452, 186, 44, 22, '#d94f3d');
  box(c, 452, 232, 44, 22, '#d94f3d');
  box(c, 446, 132, 56, 20, '#33566b');
  circ(c, 474, 142, 8, '#ffe89a');
  tri(c, 444, 132, 504, 132, 474, 104, '#33566b');
  line(c, 474, 104, 474, 74, '#33566b', 3);
  tri(c, 474, 74, 474, 92, 502, 83, v ? '#1f9e8f' : '#d94f3d'); // diff: flag colour
  // harbour houses
  const houses = [
    [28, 238, '#f2e3c6', '#b3543f'], [102, 224, '#f7ecd2', '#7a5c9e'],
    [178, 242, '#e8dcc0', '#3f7d8c'], [248, 230, '#f2e3c6', '#b3543f'],
  ];
  houses.forEach(([x, y, wall, roof], i) => {
    box(c, x, y, 62, 78, wall);
    tri(c, x - 6, y, x + 68, y, x + 31, y - 34, roof);
    box(c, x + 24, y + 42, 15, 36, '#5b4632');
    const lit = i === 1 ? !v : i % 2 === 0; // diff: one window goes dark
    box(c, x + 8, y + 16, 13, 15, lit ? '#ffd76e' : '#33566b');
    box(c, x + 42, y + 16, 13, 15, '#ffd76e');
  });
  // clock on the tall house
  circ(c, 279, 214, 13, '#fffaf0');
  c.beginPath();
  c.arc(279, 214, 13, 0, Math.PI * 2);
  c.strokeStyle = '#33566b';
  c.lineWidth = 3;
  c.stroke();
  line(c, 279, 214, 279, 205, '#33566b', 3);
  line(c, 279, 214, v ? 270 : 287, v ? 219 : 218, '#33566b', 3); // diff: clock time
  // water
  const sea = c.createLinearGradient(0, 330, 0, 500);
  sea.addColorStop(0, '#3d8fa8');
  sea.addColorStop(1, '#256a84');
  box(c, 0, 330, PANEL_W, 170, sea);
  c.strokeStyle = 'rgba(255,240,200,0.55)';
  c.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const x = (i * 67) % 540 + 8;
    const y = 348 + ((i * 41) % 130);
    line(c, x, y, x + 26, y, 'rgba(255,240,200,0.5)', 3);
  }
  // big boat with striped sail
  line(c, 150, 300, 150, 398, '#5b4632', 5);
  tri(c, 156, 306, 156, 392, 216, 392, '#fffaf0');
  if (!v) { // diff: sail stripe vanishes
    c.save();
    c.beginPath();
    c.moveTo(156, 306);
    c.lineTo(156, 392);
    c.lineTo(216, 392);
    c.closePath();
    c.clip();
    box(c, 150, 338, 80, 15, '#d94f3d');
    box(c, 150, 366, 80, 12, '#d94f3d');
    c.restore();
  }
  tri(c, 144, 316, 144, 392, 102, 392, '#f2e3c6');
  c.fillStyle = '#8c4a32';
  c.beginPath();
  c.moveTo(88, 398);
  c.lineTo(232, 398);
  c.lineTo(208, 428);
  c.lineTo(112, 428);
  c.closePath();
  c.fill();
  box(c, 88, 392, 144, 9, '#5b4632');
  // small boat
  line(c, 368, 356, 368, 420, '#5b4632', 4);
  tri(c, 373, 362, 373, 416, 412, 416, v ? '#f2b84b' : '#7ec8e3'); // diff: sail colour
  c.fillStyle = '#3f7d8c';
  c.beginPath();
  c.moveTo(332, 422);
  c.lineTo(428, 422);
  c.lineTo(410, 444);
  c.lineTo(348, 444);
  c.closePath();
  c.fill();
  // buoy
  circ(c, 486, 408, 13, v ? '#2e9e6b' : '#d94f3d'); // diff: buoy colour
  box(c, 473, 402, 26, 7, '#fffaf0');
  line(c, 486, 395, 486, 380, '#33566b', 3);
  circ(c, 486, 376, 5, '#ffd76e');
  // dock, crates, cat
  box(c, 0, 452, 300, 14, '#7a5a3d');
  for (let x = 18; x < 300; x += 52) box(c, x, 452, 10, 48, '#5b4632');
  box(c, 36, 408, 46, 44, '#c98d54');
  box(c, 36, 408, 46, 10, '#a9713d');
  label(c, v ? '★' : 'FISH', 59, 434, 15, '#5b4632'); // diff: crate mark
  box(c, 88, 420, 38, 32, '#b57e46');
  box(c, 88, 420, 38, 8, '#96662f');
  cat(c, 238, 438, '#e08a4c', true);
  if (!v) { // diff: the cat's collar bell
    circ(c, 254, 436, 5, '#ffd76e');
  }
  // bunting from mast to dock post
  line(c, 150, 302, 292, 448, 'rgba(51,86,107,0.6)', 2);
  const flagCols = ['#d94f3d', '#f2b84b', '#1f9e8f', '#7a5c9e', '#3d8fa8'];
  for (let i = 0; i < 5; i++) {
    const t = 0.14 + i * 0.18;
    const x = 150 + 142 * t;
    const y = 302 + 146 * t + Math.sin(t * Math.PI) * 10;
    tri(c, x - 8, y, x + 8, y + 4, x, y + 20, flagCols[i]);
  }
}

// ---------- Level 2: The Night Market (9 differences) ----------
function drawMarket(c, v) {
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#1c2340');
  sky.addColorStop(0.6, '#33355e');
  sky.addColorStop(1, '#4a3a5e');
  box(c, 0, 0, PANEL_W, PANEL_H, sky);
  // stars (one vanishes)
  for (let i = 0; i < 40; i++) {
    const x = (i * 89) % 545 + 6;
    const y = (i * 53) % 170 + 10;
    circ(c, x, y, i % 5 === 0 ? 2.4 : 1.4, 'rgba(255,246,214,0.9)');
  }
  // crescent moon
  circ(c, 492, 62, 27, '#f7e8b8');
  circ(c, v ? 478 : 506, 54, 23, '#232a4a'); // diff: moon faces the other way
  // rooftops
  c.fillStyle = '#262c4e';
  c.beginPath();
  c.moveTo(0, 210);
  c.lineTo(90, 158);
  c.lineTo(190, 210);
  c.lineTo(300, 150);
  c.lineTo(410, 210);
  c.lineTo(480, 166);
  c.lineTo(560, 210);
  c.lineTo(560, 500);
  c.lineTo(0, 500);
  c.closePath();
  c.fill();
  // string lights
  for (const [y0, sag] of [[96, 42], [140, 36]]) {
    c.beginPath();
    c.moveTo(-6, y0);
    c.quadraticCurveTo(280, y0 + sag * 2, 566, y0 - 8);
    c.strokeStyle = 'rgba(20,20,40,0.85)';
    c.lineWidth = 2.5;
    c.stroke();
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = -6 + 572 * t;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 8);
      const cols = ['#ffd76e', '#ff9d76', '#8fe3d4', '#f7a8c4'];
      circ(c, x, y + 7, 5, cols[i % 4]);
      circ(c, x, y + 7, 9, 'rgba(255,215,110,0.18)');
    }
  }
  // three stalls
  const stalls = [
    { x: 22, awn: '#d94f3d', sign: 'NOODLES', signCol: '#ffd76e' },
    { x: 202, awn: '#1f9e8f', sign: v ? 'SEA' : 'TEA', signCol: '#c8f4ec' }, // diff: sign word
    { x: 382, awn: '#7a5c9e', sign: 'TOYS', signCol: '#f0dcff' },
  ];
  stalls.forEach((s, si) => {
    box(c, s.x, 300, 156, 150, '#3a2f4a');
    box(c, s.x + 8, 318, 140, 86, '#57456b');
    // awning with scallops; middle stall loses its stripes
    for (let i = 0; i < 6; i++) {
      const stripe = si === 1 && v ? s.awn : i % 2 ? '#f4efe4' : s.awn; // diff: awning stripes
      box(c, s.x - 6 + i * 28, 262, 28, 34, stripe);
      circ(c, s.x + 8 + i * 28, 296, 14, stripe);
    }
    rr(c, s.x + 34, 222, 88, 32, 8);
    c.fillStyle = '#241d33';
    c.fill();
    c.strokeStyle = s.signCol;
    c.lineWidth = 2;
    c.stroke();
    label(c, s.sign, s.x + 78, 239, 19, s.signCol);
    box(c, s.x - 4, 404, 164, 14, '#6b4a2f');
    box(c, s.x + 4, 418, 12, 62, '#4a3421');
    box(c, s.x + 140, 418, 12, 62, '#4a3421');
  });
  // noodle stall: steaming bowls (steam vanishes on one)
  for (let i = 0; i < 3; i++) {
    const x = 52 + i * 46;
    c.fillStyle = '#f4efe4';
    c.beginPath();
    c.arc(x, 392, 17, 0, Math.PI);
    c.fill();
    box(c, x - 17, 388, 34, 5, '#d94f3d');
    if (!(v && i === 1)) { // diff: no steam over the middle bowl
      c.beginPath();
      c.moveTo(x - 4, 378);
      c.quadraticCurveTo(x + 6, 364, x - 3, 350);
      c.strokeStyle = 'rgba(255,250,240,0.85)';
      c.lineWidth = 3.5;
      c.lineCap = 'round';
      c.stroke();
    }
  }
  label(c, v ? '9' : '5', 158, 372, 22, '#ffd76e'); // diff: price tag
  circ(c, 158, 372, 17, 'rgba(0,0,0,0)');
  c.beginPath();
  c.arc(158, 372, 17, 0, Math.PI * 2);
  c.strokeStyle = '#ffd76e';
  c.lineWidth = 2.5;
  c.stroke();
  // tea stall: jars (one jar fewer)
  const jarCols = ['#8fe3d4', '#f2b84b', '#f7a8c4', '#a8c8f7'];
  const jars = v ? 3 : 4; // diff: a jar is missing
  for (let i = 0; i < jars; i++) {
    const x = 232 + i * 34;
    rr(c, x, 356, 26, 44, 7);
    c.fillStyle = jarCols[i];
    c.fill();
    box(c, x + 3, 348, 20, 9, '#5b4632');
    circ(c, x + 13, 378, 6, 'rgba(255,255,255,0.55)');
  }
  // toy stall: hanging lanterns + apples basket
  for (let i = 0; i < 3; i++) {
    const x = 412 + i * 48;
    if (v && i === 2) continue; // diff: a lantern is gone
    line(c, x, 300, x, 322, '#241d33', 2.5);
    c.fillStyle = i === 1 && v ? '#1f9e8f' : '#ff9d5c'; // diff: lantern colour
    c.beginPath();
    c.ellipse(x, 342, 17, 21, 0, 0, Math.PI * 2);
    c.fill();
    box(c, x - 8, 320, 16, 5, '#8c4a32');
    box(c, x - 8, 359, 16, 5, '#8c4a32');
  }
  // fruit basket in front of the tea stall
  c.fillStyle = '#8c6239';
  c.beginPath();
  c.moveTo(248, 452);
  c.lineTo(330, 452);
  c.lineTo(316, 486);
  c.lineTo(262, 486);
  c.closePath();
  c.fill();
  for (let i = 0; i < 5; i++) {
    circ(c, 264 + i * 14, 448 - (i % 2) * 7, 10, v ? '#7fc24c' : '#d94f3d'); // diff: apple colour
  }
  // ground + market cat, eyes open or shut
  box(c, 0, 480, PANEL_W, 20, '#241d33');
  cat(c, 96, 470, '#6a6a8c', !v); // diff: the cat wakes / sleeps
  circ(c, 500, 468, 16, '#57456b');
  label(c, '♪', 500, 469, 18, '#ffd76e');
}

// ---------- Level 3: The Observatory Garden (10 differences) ----------
function drawObservatory(c, v) {
  const sky = c.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#2b2350');
  sky.addColorStop(0.55, '#5e4a7d');
  sky.addColorStop(1, '#c97b8a');
  box(c, 0, 0, PANEL_W, PANEL_H, sky);
  for (let i = 0; i < 46; i++) {
    const x = (i * 73) % 548 + 5;
    const y = (i * 47) % 220 + 8;
    circ(c, x, y, i % 6 === 0 ? 2.4 : 1.3, 'rgba(255,246,214,0.9)');
  }
  // ringed planet
  circ(c, 86, 76, 26, '#e8b4d8');
  c.beginPath();
  c.ellipse(86, 76, 46, 13, -0.32, 0, Math.PI * 2);
  c.strokeStyle = v ? '#8fe3d4' : '#ffd76e'; // diff: ring colour
  c.lineWidth = 6;
  c.stroke();
  circ(c, 86, 76, 26, '#e8b4d8');
  box(c, 62, 66, 48, 7, '#d89cc8');
  // constellation (one star fewer)
  const cons = [[300, 60], [336, 88], [372, 70], [404, 104], [442, 84]];
  c.beginPath();
  cons.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = 'rgba(255,246,214,0.5)';
  c.lineWidth = 2;
  c.stroke();
  cons.forEach(([x, y], i) => {
    if (v && i === 2) return; // diff: a constellation star is gone
    circ(c, x, y, 4, '#fff6d6');
  });
  // dome building
  box(c, 330, 300, 196, 130, '#e8dcc8');
  box(c, 330, 300, 196, 14, '#c9b896');
  c.fillStyle = '#7a8fb5';
  c.beginPath();
  c.arc(428, 300, 92, Math.PI, 0);
  c.fill();
  c.strokeStyle = 'rgba(40,50,80,0.45)';
  c.lineWidth = 3;
  for (const dx of [-62, -31, 0, 31, 62]) {
    c.beginPath();
    c.moveTo(428 + dx, 300);
    c.quadraticCurveTo(428 + dx * 0.55, 224, 428, 210);
    c.stroke();
  }
  // dome slit + telescope, raised or lowered
  box(c, 414, 206, 28, 96, '#2b2350');
  c.save();
  c.translate(428, 268);
  c.rotate(v ? -0.18 : -0.62); // diff: telescope angle
  box(c, -8, -86, 17, 92, '#c98d54');
  box(c, -11, -96, 23, 16, '#8c6239');
  box(c, -5, 2, 11, 22, '#5b4632');
  c.restore();
  // door + round window (lit or dark)
  rr(c, 404, 356, 48, 74, 20);
  c.fillStyle = '#5b4632';
  c.fill();
  circ(c, 442, 394, 4, '#ffd76e');
  circ(c, 362, 352, 15, v ? '#33566b' : '#ffd76e'); // diff: window light
  c.beginPath();
  c.arc(362, 352, 15, 0, Math.PI * 2);
  c.strokeStyle = '#8c6239';
  c.lineWidth = 4;
  c.stroke();
  circ(c, 494, 352, 15, '#ffd76e');
  c.beginPath();
  c.arc(494, 352, 15, 0, Math.PI * 2);
  c.stroke();
  // flag on the dome
  line(c, 428, 208, 428, 172, '#e8dcc8', 3);
  tri(c, 428, 172, 428, 190, 456, 181, v ? '#f2b84b' : '#d94f3d'); // diff: flag colour
  // garden ground + path
  box(c, 0, 430, PANEL_W, 70, '#3d5c46');
  c.fillStyle = '#2f4a38';
  c.beginPath();
  c.ellipse(120, 452, 190, 42, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#d9c9a3';
  c.beginPath();
  c.moveTo(404, 430);
  c.lineTo(452, 430);
  c.lineTo(500, 500);
  c.lineTo(356, 500);
  c.closePath();
  c.fill();
  for (let i = 0; i < 4; i++) {
    c.fillStyle = 'rgba(140,110,70,0.5)';
    c.beginPath();
    c.ellipse(428 + (i % 2 ? 16 : -14), 446 + i * 15, 20, 6, 0, 0, Math.PI * 2);
    c.fill();
  }
  // great tree with owl
  box(c, 128, 300, 22, 140, '#5b4632');
  line(c, 139, 330, 92, 282, '#5b4632', 11);
  line(c, 139, 318, 196, 268, '#5b4632', 10);
  for (const [x, y, r] of [[92, 252, 52], [150, 222, 62], [208, 256, 50], [140, 282, 56]]) {
    circ(c, x, y, r, '#3f7050');
  }
  for (const [x, y, r] of [[108, 238, 34], [172, 232, 36], [140, 268, 32]]) {
    circ(c, x, y, r, '#4c8560');
  }
  // owl: awake or asleep
  c.fillStyle = '#a9713d';
  c.beginPath();
  c.ellipse(196, 282, 15, 19, 0, 0, Math.PI * 2);
  c.fill();
  circ(c, 190, 276, 6.5, '#f7ecd2');
  circ(c, 202, 276, 6.5, '#f7ecd2');
  if (v) { // diff: the owl's eyes close
    line(c, 185, 276, 195, 276, '#3a2a18', 2.5);
    line(c, 197, 276, 207, 276, '#3a2a18', 2.5);
  } else {
    circ(c, 190, 276, 3, '#241d33');
    circ(c, 202, 276, 3, '#241d33');
  }
  tri(c, 192, 282, 200, 282, 196, 288, '#f2b84b');
  // hanging lantern from the branch (gone in variant)
  if (!v) { // diff: lantern missing
    line(c, 92, 282, 92, 312, '#241d33', 2.5);
    c.fillStyle = '#ff9d5c';
    c.beginPath();
    c.ellipse(92, 330, 15, 19, 0, 0, Math.PI * 2);
    c.fill();
    circ(c, 92, 330, 24, 'rgba(255,180,90,0.22)');
  }
  // flower beds: tulip colours swap
  for (let i = 0; i < 9; i++) {
    const x = 34 + i * 30;
    const y = 458 + (i % 3) * 12;
    line(c, x, y + 18, x, y, '#4c8560', 3.5);
    const col = i === 4 ? (v ? '#f7a8c4' : '#d94f3d') : ['#f2b84b', '#f7a8c4', '#c9a8f7'][i % 3]; // diff: one tulip
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y - 4, 7, 10, 0, 0, Math.PI * 2);
    c.fill();
  }
  // mushrooms: three or two
  const shrooms = v ? [[268, 468], [300, 478]] : [[268, 468], [288, 480], [312, 466]]; // diff: a mushroom
  for (const [x, y] of shrooms) {
    box(c, x - 4, y, 8, 14, '#f4efe4');
    c.fillStyle = '#d94f3d';
    c.beginPath();
    c.arc(x, y + 2, 13, Math.PI, 0);
    c.fill();
    circ(c, x - 5, y - 5, 2.6, '#fffaf0');
    circ(c, x + 5, y - 3, 2.2, '#fffaf0');
  }
  // bench + watering can
  box(c, 226, 404, 84, 10, '#8c6239');
  box(c, 226, 386, 84, 9, '#8c6239');
  box(c, 234, 414, 9, 26, '#5b4632');
  box(c, 294, 414, 9, 26, '#5b4632');
  if (!v) { // diff: watering can gone
    rr(c, 322, 418, 30, 24, 5);
    c.fillStyle = '#3d8fa8';
    c.fill();
    line(c, 352, 424, 370, 410, '#3d8fa8', 6);
    circ(c, 372, 408, 6, '#3d8fa8');
  }
  // fireflies (two fewer)
  const flies = 8;
  for (let i = 0; i < flies; i++) {
    const x = 40 + ((i * 113) % 480);
    const y = 330 + ((i * 61) % 110);
    circ(c, x, y, 7, 'rgba(255,230,140,0.25)');
    circ(c, x, y, 2.6, '#ffe98a');
  }
  // small signpost
  box(c, 52, 372, 8, 58, '#5b4632');
  rr(c, 18, 356, 84, 26, 6);
  c.fillStyle = '#7a5a3d';
  c.fill();
  label(c, v ? 'STARS →' : 'STARS ↑', 60, 370, 15, '#f7ecd2'); // diff: sign arrow
}

export const LEVELS = [
  {
    name: 'Harbor at Dawn',
    tagline: 'Nine things changed while the tide came in.',
    seconds: 150,
    draw: drawHarbor,
    diffs: [
      { x: 488, y: 83, r: 30, label: 'the lighthouse flag' },
      { x: 355, y: 168, r: 34, label: 'a missing gull' },
      { x: 117, y: 248, r: 30, label: 'a darkened window' },
      { x: 279, y: 214, r: 28, label: 'the clock hands' },
      { x: 178, y: 352, r: 42, label: 'the sail stripes' },
      { x: 392, y: 390, r: 38, label: 'the small sail' },
      { x: 486, y: 400, r: 30, label: 'the buoy' },
      { x: 59, y: 434, r: 34, label: 'the crate mark' },
      { x: 254, y: 436, r: 26, label: "the cat's bell" },
    ],
  },
  {
    name: 'The Night Market',
    tagline: 'Ten changes hide in the lantern light.',
    seconds: 180,
    draw: drawMarket,
    diffs: [
      { x: 492, y: 62, r: 40, label: 'the moon' },
      { x: 280, y: 239, r: 42, label: 'the tea sign' },
      { x: 280, y: 282, r: 48, label: 'the awning stripes' },
      { x: 98, y: 364, r: 36, label: 'the missing steam' },
      { x: 158, y: 372, r: 30, label: 'the price tag' },
      { x: 340, y: 378, r: 34, label: 'a missing jar' },
      { x: 508, y: 342, r: 36, label: 'a missing lantern' },
      { x: 460, y: 342, r: 34, label: 'the lantern colour' },
      { x: 289, y: 448, r: 42, label: 'the apples' },
      { x: 104, y: 462, r: 36, label: 'the sleeping cat' },
    ],
  },
  {
    name: 'The Observatory Garden',
    tagline: 'Eleven differences, from planet ring to tulip.',
    seconds: 210,
    draw: drawObservatory,
    diffs: [
      { x: 86, y: 76, r: 52, label: 'the planet ring' },
      { x: 372, y: 70, r: 30, label: 'a constellation star' },
      { x: 428, y: 226, r: 52, label: 'the telescope' },
      { x: 442, y: 181, r: 30, label: 'the dome flag' },
      { x: 362, y: 352, r: 30, label: 'the round window' },
      { x: 196, y: 282, r: 32, label: "the owl's eyes" },
      { x: 92, y: 330, r: 34, label: 'the hanging lantern' },
      { x: 154, y: 462, r: 30, label: 'one tulip' },
      { x: 288, y: 472, r: 36, label: 'a mushroom' },
      { x: 60, y: 370, r: 40, label: 'the signpost arrow' },
      { x: 340, y: 424, r: 36, label: 'the watering can' },
    ],
  },
];
