// Twin Lanterns — a spot-the-difference game. Two near-identical painted
// scenes sit side by side; click (or steer the lantern cursor with the
// keyboard and press Enter) wherever they disagree. Found differences are
// ringed on both panels, the counter says how many remain, and three
// scenes — Harbor Dawn, Market Noon, Garden Dusk — make one sitting.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { sfx, setMuted, isMuted } from './audio.js';

const cv = document.getElementById('c');
const x = cv.getContext('2d');
const W = 1280, H = 720, TAU = Math.PI * 2;
const LEFT = { x: 36, y: 128 }, RIGHT = { x: 684, y: 128 };
const qs = new URLSearchParams(location.search);

const G = {
  mode: 'title',           // title | play | cleared | over | won
  level: 0, found: new Set(), score: 0, streak: 0, bestStreak: 0,
  mistakes: 0, hints: 3, hintAt: null, hintT: 0,
  timeLeft: 0, totalTime: 0, t: 0, msg: '', msgT: 0,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2 }, cursorOn: false,
  ripples: [], lastFind: null, tickSec: -1, frozen: false,
};

function level() { return LEVELS[G.level]; }
function remaining() { return level().diffs.length - G.found.size; }

function startLevel(i) {
  G.level = i;
  G.found = new Set();
  G.hintAt = null; G.hintT = 0; G.ripples = []; G.lastFind = null;
  G.timeLeft = level().seconds;
  G.mode = 'play';
  say(`${level().name} — ${level().diffs.length} differences hide between the twins.`);
}
function startGame() {
  G.score = 0; G.streak = 0; G.bestStreak = 0; G.mistakes = 0;
  G.hints = 3; G.totalTime = 0;
  startLevel(0);
}
function say(m) { G.msg = m; G.msgT = 4.2; }

function guess(px, py) {
  if (G.mode !== 'play') return;
  const diffs = level().diffs;
  let hit = -1, best = 1e9;
  diffs.forEach((d, i) => {
    if (G.found.has(i)) return;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist < d.r && dist < best) { best = dist; hit = i; }
  });
  if (hit >= 0) {
    G.found.add(hit);
    G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gain = 100 + (G.streak - 1) * 20;
    G.score += gain;
    G.lastFind = { i: hit, t: G.t };
    G.ripples.push({ x: diffs[hit].x, y: diffs[hit].y, t: 0, good: true });
    sfx.found(G.streak);
    if (G.hintAt === hit) { G.hintAt = null; G.hintT = 0; }
    if (remaining() === 0) {
      const bonus = Math.ceil(G.timeLeft) * 2;
      G.score += bonus;
      G.mode = G.level === LEVELS.length - 1 ? 'won' : 'cleared';
      sfx.clear();
      say(`Scene clear! Time bonus +${bonus}.`);
    } else {
      say(`Found — ${diffs[hit].label}.  +${gain}   ·   ${remaining()} to go.`);
    }
  } else {
    G.mistakes++; G.streak = 0;
    G.score = Math.max(0, G.score - 25);
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.ripples.push({ x: px, y: py, t: 0, good: false });
    sfx.miss();
    say('No difference there — −25 points, −5 seconds.');
  }
}

function useHint() {
  if (G.mode !== 'play' || G.hints <= 0) return;
  const open = level().diffs.map((d, i) => i).filter(i => !G.found.has(i));
  if (!open.length) return;
  G.hints--;
  G.hintAt = open[Math.floor(Math.random() * open.length)];
  G.hintT = 3.2;
  G.score = Math.max(0, G.score - 40);
  sfx.hint();
  say('The lantern leans toward one of them…');
}

function advance() {
  if (G.mode === 'title' || G.mode === 'over' || G.mode === 'won') startGame();
  else if (G.mode === 'cleared') startLevel(G.level + 1);
}

// ---- input ---------------------------------------------------------------
function toPanel(e) {
  const r = cv.getBoundingClientRect();
  const mx = (e.clientX - r.left) / r.width * W;
  const my = (e.clientY - r.top) / r.height * H;
  for (const p of [LEFT, RIGHT]) {
    if (mx >= p.x && mx < p.x + PANEL_W && my >= p.y && my < p.y + PANEL_H)
      return { x: mx - p.x, y: my - p.y };
  }
  return null;
}
cv.addEventListener('mousedown', e => {
  const p = toPanel(e);
  if (G.mode !== 'play') { advance(); return; }
  if (p) { G.cursor = p; G.cursorOn = false; guess(p.x, p.y); }
});
const KEYS = {};
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  KEYS[k] = true;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'h') useHint();
  else if (k === 'm') setMuted(!isMuted());
  else if (k === 'r') startGame();
  else if (k === 'enter' || k === ' ') {
    if (G.mode === 'play') guess(G.cursor.x, G.cursor.y);
    else advance();
  }
});
addEventListener('keyup', e => { KEYS[e.key.toLowerCase()] = false; });

function steerCursor(dt) {
  const sp = 340 * dt;
  let moved = false;
  if (KEYS['arrowleft'] || KEYS['a']) { G.cursor.x -= sp; moved = true; }
  if (KEYS['arrowright'] || KEYS['d']) { G.cursor.x += sp; moved = true; }
  if (KEYS['arrowup'] || KEYS['w']) { G.cursor.y -= sp; moved = true; }
  if (KEYS['arrowdown'] || KEYS['s']) { G.cursor.y += sp; moved = true; }
  if (moved) {
    G.cursorOn = true;
    G.cursor.x = Math.max(0, Math.min(PANEL_W, G.cursor.x));
    G.cursor.y = Math.max(0, Math.min(PANEL_H, G.cursor.y));
  }
}

// ---- update --------------------------------------------------------------
let last = performance.now();
function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.frozen) {
    G.t += dt;
    G.msgT -= dt;
    G.ripples = G.ripples.filter(r => (r.t += dt) < 0.7);
    if (G.hintT > 0) { G.hintT -= dt; if (G.hintT <= 0) G.hintAt = null; }
    if (G.mode === 'play') {
      steerCursor(dt);
      G.timeLeft -= dt;
      G.totalTime += dt;
      const sec = Math.ceil(G.timeLeft);
      if (sec <= 10 && sec !== G.tickSec && sec > 0) { G.tickSec = sec; sfx.tick(); }
      if (G.timeLeft <= 0) {
        G.timeLeft = 0;
        G.mode = 'over';
        sfx.over();
        say(`Time's up — ${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden.`);
      }
    }
  }
  draw();
  requestAnimationFrame(step);
}

// ---- drawing -------------------------------------------------------------
function rr(a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
function panelFrame(p, label) {
  x.save();
  x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 26; x.shadowOffsetY = 10;
  rr(p.x - 7, p.y - 7, PANEL_W + 14, PANEL_H + 14, 12);
  x.fillStyle = '#f6ecd2'; x.fill();
  x.restore();
  x.save();
  rr(p.x, p.y, PANEL_W, PANEL_H, 7); x.clip();
  x.translate(p.x, p.y);
  level().paint(x, p === RIGHT ? 1 : 0, G.t);
  drawMarkers();
  x.restore();
  x.fillStyle = 'rgba(246,236,210,.85)';
  x.font = 'italic 19px Georgia'; x.textAlign = 'center';
  x.fillText(label, p.x + PANEL_W / 2, p.y + PANEL_H + 38);
}
function drawMarkers() {
  // found: a green ring + tick on BOTH panels, so the pair reads at a glance
  for (const i of G.found) {
    const d = level().diffs[i];
    const pop = G.lastFind && G.lastFind.i === i
      ? 1 + 0.35 * Math.max(0, 1 - (G.t - G.lastFind.t) * 2.4) : 1;
    x.strokeStyle = '#37e08b'; x.lineWidth = 4;
    x.beginPath(); x.arc(d.x, d.y, d.r * 0.72 * pop, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.6;
    x.beginPath(); x.arc(d.x, d.y, d.r * 0.72 * pop + 3.4, 0, TAU); x.stroke();
    const bx = d.x + d.r * 0.52, by = d.y - d.r * 0.52;
    x.fillStyle = '#1d9e5f'; x.beginPath(); x.arc(bx, by, 13, 0, TAU); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.lineCap = 'round';
    x.beginPath(); x.moveTo(bx - 6, by); x.lineTo(bx - 1.5, by + 5); x.lineTo(bx + 7, by - 5); x.stroke();
  }
  // hint: a breathing amber ring around one unfound difference
  if (G.hintAt !== null && G.hintT > 0) {
    const d = level().diffs[G.hintAt];
    const pulse = 1 + 0.16 * Math.sin(G.t * 7);
    x.strokeStyle = `rgba(255,196,64,${0.55 + 0.4 * Math.sin(G.t * 7)})`;
    x.lineWidth = 4; x.setLineDash([10, 8]);
    x.beginPath(); x.arc(d.x, d.y, d.r * 0.95 * pulse, 0, TAU); x.stroke();
    x.setLineDash([]);
  }
  // click ripples
  for (const r of G.ripples) {
    x.strokeStyle = r.good ? `rgba(55,224,139,${1 - r.t / 0.7})` : `rgba(255,90,78,${1 - r.t / 0.7})`;
    x.lineWidth = 3.4;
    x.beginPath(); x.arc(r.x, r.y, 10 + r.t * 64, 0, TAU); x.stroke();
    if (!r.good) {
      x.beginPath();
      x.moveTo(r.x - 9, r.y - 9); x.lineTo(r.x + 9, r.y + 9);
      x.moveTo(r.x + 9, r.y - 9); x.lineTo(r.x - 9, r.y + 9);
      x.stroke();
    }
  }
  // keyboard lantern cursor, mirrored on both panels
  if (G.cursorOn && G.mode === 'play') {
    const { x: cx, y: cy } = G.cursor;
    const g = x.createRadialGradient(cx, cy, 2, cx, cy, 46);
    g.addColorStop(0, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    x.fillStyle = g; x.fillRect(cx - 46, cy - 46, 92, 92);
    x.strokeStyle = '#ffd977'; x.lineWidth = 2.6;
    x.beginPath(); x.arc(cx, cy, 17, 0, TAU); x.stroke();
    x.beginPath();
    x.moveTo(cx - 26, cy); x.lineTo(cx - 10, cy); x.moveTo(cx + 10, cy); x.lineTo(cx + 26, cy);
    x.moveTo(cx, cy - 26); x.lineTo(cx, cy - 10); x.moveTo(cx, cy + 10); x.lineTo(cx, cy + 26);
    x.stroke();
    x.fillStyle = '#ffd977'; x.beginPath(); x.arc(cx, cy, 2.6, 0, TAU); x.fill();
  }
}
function hud() {
  x.textAlign = 'left';
  x.fillStyle = '#ffe9b8'; x.font = 'bold 34px Georgia';
  x.fillText('Twin Lanterns', 36, 52);
  x.fillStyle = 'rgba(220,232,250,.85)'; x.font = 'italic 19px Georgia';
  x.fillText(`scene ${G.level + 1} of ${LEVELS.length} · ${level().name}`, 38, 82);
  // remaining counter — the number the whole game turns on
  const rem = remaining();
  rr(492, 16, 296, 86, 14); x.fillStyle = 'rgba(10,16,34,.72)'; x.fill();
  x.strokeStyle = 'rgba(255,217,119,.6)'; x.lineWidth = 2; rr(492, 16, 296, 86, 14); x.stroke();
  x.textAlign = 'center';
  x.fillStyle = '#ffd977'; x.font = 'bold 52px Georgia';
  x.fillText(String(rem), 640, 68);
  x.fillStyle = '#dfeaf8'; x.font = '19px Georgia';
  x.fillText(rem === 1 ? 'difference remains' : 'differences remain', 640, 93);
  // progress dots
  level().diffs.forEach((d, i) => {
    const dx = 640 + (i - (level().diffs.length - 1) / 2) * 26;
    x.fillStyle = G.found.has(i) ? '#37e08b' : 'rgba(223,234,248,.35)';
    x.beginPath(); x.arc(dx, 118, 7, 0, TAU); x.fill();
  });
  // score / clock / hints
  x.textAlign = 'right';
  x.fillStyle = '#ffe9b8'; x.font = 'bold 30px Georgia';
  x.fillText(`${G.score} pts`, 1244, 50);
  const sec = Math.max(0, Math.ceil(G.timeLeft));
  const clock = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  x.fillStyle = sec <= 15 && G.mode === 'play' ? '#ff7a6b' : '#dfeaf8';
  x.font = 'bold 27px Georgia';
  x.fillText(`◷ ${clock}`, 1244, 84);
  x.fillStyle = 'rgba(220,232,250,.85)'; x.font = '19px Georgia';
  x.fillText(`hints ${'✦'.repeat(G.hints)}${'·'.repeat(3 - G.hints)}  (H)`, 1244, 112);
  // message line + controls
  if (G.msgT > 0 && G.mode !== 'title') {
    x.textAlign = 'center'; x.font = '21px Georgia';
    const w = Math.min(1160, x.measureText(G.msg).width + 56);
    rr(640 - w / 2, 656, w, 40, 12); x.fillStyle = 'rgba(10,16,34,.78)'; x.fill();
    x.fillStyle = '#fff3d6'; x.fillText(G.msg, 640, 683);
  } else {
    x.textAlign = 'center'; x.fillStyle = 'rgba(220,232,250,.6)'; x.font = '18px Georgia';
    x.fillText('click a difference on either picture · arrows/WASD + Enter also mark · H hint · R restart · M mute', 640, 683);
  }
}
function overlay(title, lines, prompt) {
  x.fillStyle = 'rgba(8,12,26,.62)'; x.fillRect(0, 0, W, H);
  rr(340, 168, 600, 384, 20); x.fillStyle = 'rgba(16,24,48,.94)'; x.fill();
  x.strokeStyle = 'rgba(255,217,119,.65)'; x.lineWidth = 2.4; rr(340, 168, 600, 384, 20); x.stroke();
  x.textAlign = 'center';
  x.fillStyle = '#ffe9b8'; x.font = 'bold 54px Georgia';
  x.fillText(title, 640, 248);
  x.fillStyle = '#dfeaf8'; x.font = '23px Georgia';
  lines.forEach((ln, i) => x.fillText(ln, 640, 302 + i * 36));
  x.fillStyle = '#ffd977'; x.font = 'bold 27px Georgia';
  x.fillText(prompt, 640, 302 + lines.length * 36 + 34);
}
function draw() {
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#232f55'); bg.addColorStop(1, '#121830');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) {
    x.fillStyle = `rgba(255,255,255,${.14 + .3 * Math.abs(Math.sin(G.t + i * 1.7))})`;
    x.fillRect((i * 211) % W, (i * 83) % 110, 2, 2);
  }
  panelFrame(LEFT, 'the first lantern');
  panelFrame(RIGHT, 'its twin — not quite the same');
  hud();
  if (G.mode === 'title') {
    overlay('Twin Lanterns', [
      'Two pictures, lit by twin lanterns —',
      'nearly identical, never quite.',
      '',
      'Click every place they disagree.',
      'Three scenes: a harbor at dawn, a market',
      'at noon, a garden at dusk. Wrong guesses',
      'cost points and seconds; hints cost points.',
    ], 'click or press Enter to begin');
  } else if (G.mode === 'cleared') {
    overlay(`${level().name} — clear!`, [
      `Every difference found. Score ${G.score} pts.`,
      `Best streak ${G.bestStreak} · mistakes ${G.mistakes} · hints left ${G.hints}.`,
      '',
      `Next: ${LEVELS[G.level + 1].name}, ${LEVELS[G.level + 1].diffs.length} differences.`,
    ], 'click or press Enter for the next scene');
  } else if (G.mode === 'over') {
    overlay("Time's up", [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${level().name}.`,
      `Score ${G.score} pts · found ${G.found.size} of ${level().diffs.length}.`,
      '',
      'The lanterns keep their secrets — this time.',
    ], 'click or press Enter to try again');
  } else if (G.mode === 'won') {
    const grade = G.mistakes === 0 ? 'Lantern-keeper, flawless eyes'
      : G.mistakes <= 3 ? 'Sharp-eyed lamplighter'
      : G.mistakes <= 7 ? 'Steady watcher' : 'The twins nearly won';
    overlay('All three scenes clear!', [
      `Final score ${G.score} pts in ${Math.round(G.totalTime)} seconds.`,
      `Best streak ${G.bestStreak} · mistakes ${G.mistakes} · hints left ${G.hints}.`,
      '',
      grade + '.',
    ], 'click or press Enter to play again');
  }
}

// ---- deterministic screenshot scenes (?shot=…) ----------------------------
const shot = qs.get('shot');
if (shot) {
  G.frozen = true;
  startGame();
  const find = idxs => idxs.forEach(i => G.found.add(i));
  if (shot === 'harbor') { find([0, 4, 5]); G.score = 340; G.streak = 3; G.timeLeft = 104;
    G.lastFind = { i: 5, t: -9 }; say('Found — the sail changed colour, flag gone.  +140   ·   7 to go.'); }
  if (shot === 'market') { startLevel(1); find([2, 6]); G.score = 780; G.hints = 2;
    G.hintAt = 0; G.hintT = 3; G.timeLeft = 88; G.cursor = { x: 300, y: 275 }; G.cursorOn = true;
    say('The lantern leans toward one of them…'); }
  if (shot === 'garden') { startLevel(2); find([0, 3, 6, 7]); G.score = 1290; G.timeLeft = 121;
    G.lastFind = { i: 7, t: -9 }; say('Found — the duckling stayed behind.  +160   ·   5 to go.'); }
  if (shot === 'won') { startLevel(2); find(level().diffs.map((d, i) => i));
    G.mode = 'won'; G.score = 2140; G.bestStreak = 9; G.mistakes = 2; G.hints = 1;
    G.totalTime = 262; G.timeLeft = 64; G.msg = ''; }
  G.msgT = 99;
}
requestAnimationFrame(step);
