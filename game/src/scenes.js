// Twin Lanterns — the three painted scenes. Each painter draws the same
// picture twice; `v` is 0 for the left panel and 1 for the right, and every
// difference in the level's list flips exactly one painted detail between
// the two variants, so what the player clicks is what the code changed.

export const PANEL_W = 560;
export const PANEL_H = 470;

const TAU = Math.PI * 2;
function circ(x, cx, cy, r, fill) { x.fillStyle = fill; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
function rect(x, a, b, w, h, fill) { x.fillStyle = fill; x.fillRect(a, b, w, h); }
function tri(x, a, b, c, d, e, f, fill) {
  x.fillStyle = fill; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.lineTo(e, f); x.closePath(); x.fill();
}
function ell(x, cx, cy, rx, ry, fill, rot = 0) {
  x.fillStyle = fill; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); x.fill();
}
function line(x, a, b, c, d, stroke, w = 2) {
  x.strokeStyle = stroke; x.lineWidth = w; x.lineCap = 'round';
  x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke();
}
function cloud(x, cx, cy, s, fill) {
  ell(x, cx, cy, 46 * s, 17 * s, fill); ell(x, cx - 30 * s, cy + 5 * s, 30 * s, 13 * s, fill);
  ell(x, cx + 32 * s, cy + 5 * s, 32 * s, 14 * s, fill); ell(x, cx + 2 * s, cy - 12 * s, 28 * s, 15 * s, fill);
}
function gull(x, cx, cy, s, stroke) {
  x.strokeStyle = stroke; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath();
  x.moveTo(cx - 16 * s, cy); x.quadraticCurveTo(cx - 6 * s, cy - 9 * s, cx, cy);
  x.quadraticCurveTo(cx + 6 * s, cy - 9 * s, cx + 16 * s, cy); x.stroke();
}
function lantern(x, cx, cy, lit) {
  line(x, cx, cy - 26, cx, cy - 12, '#3a2a18', 2);
  rect(x, cx - 9, cy - 12, 18, 24, lit ? '#ffcf7a' : '#8d8578');
  x.strokeStyle = '#3a2a18'; x.lineWidth = 2; x.strokeRect(cx - 9, cy - 12, 18, 24);
  line(x, cx, cy - 12, cx, cy + 12, '#3a2a18', 1.4);
  if (lit) { const g = x.createRadialGradient(cx, cy, 2, cx, cy, 44);
    g.addColorStop(0, 'rgba(255,205,110,.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
    x.fillStyle = g; x.fillRect(cx - 44, cy - 44, 88, 88); }
}

// ---------------------------------------------------------------- level 1
function paintHarbor(x, v, t) {
  const sky = x.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#2c4a7c'); sky.addColorStop(.55, '#7fa8c9'); sky.addColorStop(1, '#f6c98b');
  rect(x, 0, 0, PANEL_W, 300, sky);
  // sun (diff: lower and redder on the right)
  const sunY = v ? 196 : 158;
  const glow = x.createRadialGradient(448, sunY, 4, 448, sunY, 110);
  glow.addColorStop(0, v ? 'rgba(255,120,80,.75)' : 'rgba(255,220,150,.8)');
  glow.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = glow; x.fillRect(330, sunY - 115, 230, 230);
  circ(x, 448, sunY, 34, v ? '#ff8a5c' : '#ffe3a1');
  cloud(x, 120, 66, 1, 'rgba(255,240,225,.92)');
  cloud(x, 318, 44, .72, 'rgba(255,240,225,.8)');
  if (!v) cloud(x, 470, 96, .55, 'rgba(255,240,225,.75)'); // diff: cloud gone
  // gulls (diff: one extra on the right)
  gull(x, 190, 110, 1, '#24344d'); gull(x, 238, 132, .75, '#24344d'); gull(x, 150, 140, .6, '#24344d');
  if (v) gull(x, 292, 96, .85, '#24344d');
  // far hills + town roofs
  x.fillStyle = '#49688c'; x.beginPath(); x.moveTo(0, 300);
  x.quadraticCurveTo(140, 216, 300, 282); x.quadraticCurveTo(440, 228, 560, 288);
  x.lineTo(560, 300); x.closePath(); x.fill();
  const houses = [[18, 262, '#e8dcc4', '#b5533c'], [78, 248, '#f2e4c8', '#8c4a5a'], [140, 266, '#e2d2ae', '#b5533c']];
  for (const [hx, hy, wall, roof] of houses) {
    rect(x, hx, hy, 52, 40, wall); tri(x, hx - 5, hy, hx + 26, hy - 26, hx + 57, hy, roof);
  }
  // diff: middle house window lit only on the left
  rect(x, 96, 262, 14, 16, v ? '#33475e' : '#ffd977');
  rect(x, 34, 276, 12, 14, '#33475e'); rect(x, 158, 278, 12, 14, '#33475e');
  // sea
  const sea = x.createLinearGradient(0, 300, 0, PANEL_H);
  sea.addColorStop(0, '#2e7d9b'); sea.addColorStop(1, '#14425e');
  rect(x, 0, 300, PANEL_W, PANEL_H - 300, sea);
  for (let i = 0; i < 26; i++) {
    const wy = 312 + i * 6.2, off = Math.sin(t * 1.6 + i * 1.7) * 14;
    x.strokeStyle = `rgba(190,235,250,${.10 + .12 * Math.abs(Math.sin(i * 2.3))})`; x.lineWidth = 2;
    x.beginPath();
    for (let px = 0; px <= PANEL_W; px += 56) x.lineTo(px, wy + Math.sin(px / 70 + t * 2 + i) * 2);
    x.stroke(); void off;
  }
  // sun glitter path
  for (let i = 0; i < 16; i++) rect(x, 420 + ((i * 37) % 64) - 32, 310 + i * 10, 30 - (i % 4) * 4, 2.6,
    `rgba(255,215,150,${.35 - i * .015})`);
  // lighthouse on its rock (diff: two red bands left, three right)
  x.fillStyle = '#3d4a57'; x.beginPath(); x.moveTo(452, 470); x.lineTo(478, 392);
  x.lineTo(536, 392); x.lineTo(560, 470); x.closePath(); x.fill();
  rect(x, 492, 252, 34, 142, '#f2ead8');
  const bands = v ? [276, 312, 348] : [288, 332];
  for (const by of bands) rect(x, 492, by, 34, 18, '#c94f4f');
  rect(x, 486, 238, 46, 16, '#33475e');
  rect(x, 498, 216, 22, 24, '#ffe9a8'); tri(x, 492, 216, 509, 194, 526, 216, '#c94f4f');
  const beam = x.createLinearGradient(509, 228, 300, 300);
  beam.addColorStop(0, 'rgba(255,240,190,.38)'); beam.addColorStop(1, 'rgba(255,240,190,0)');
  x.fillStyle = beam; x.beginPath(); x.moveTo(509, 222); x.lineTo(290, 272); x.lineTo(290, 330);
  x.closePath(); x.fill();
  // fishing boat (diff: sail cream left, teal right; flag only left)
  const bx = 236, by = 372 + Math.sin(t * 1.8) * 3;
  x.fillStyle = '#7a4a22'; x.beginPath(); x.moveTo(bx - 74, by); x.lineTo(bx + 78, by);
  x.lineTo(bx + 52, by + 34); x.lineTo(bx - 48, by + 34); x.closePath(); x.fill();
  rect(x, bx - 74, by - 8, 152, 10, '#96602e');
  line(x, bx, by - 6, bx, by - 118, '#4a3220', 5);
  tri(x, bx + 6, by - 114, bx + 6, by - 14, bx + 62, by - 14, v ? '#2e9b8f' : '#f6ecd2');
  tri(x, bx - 6, by - 104, bx - 6, by - 14, bx - 48, by - 14, '#e8d9b8');
  if (!v) tri(x, bx, by - 118, bx, by - 100, bx + 26, by - 109, '#c94f4f');
  circ(x, bx - 30, by - 22, 9, '#f0c8a0'); rect(x, bx - 39, by - 14, 18, 16, '#3e6b8c');
  ell(x, bx, by + 42, 84, 7, 'rgba(255,255,255,.18)');
  // small rowboat (diff: present left, gone right)
  if (!v) {
    const rx = 168, ry = 442 + Math.sin(t * 2.1 + 2) * 2;
    x.fillStyle = '#5a3d26'; x.beginPath(); x.moveTo(rx - 44, ry); x.lineTo(rx + 46, ry);
    x.lineTo(rx + 30, ry + 20); x.lineTo(rx - 28, ry + 20); x.closePath(); x.fill();
    line(x, rx - 6, ry - 4, rx - 38, ry + 16, '#96602e', 4);
    circ(x, rx + 12, ry - 12, 8, '#f0c8a0'); rect(x, rx + 4, ry - 5, 16, 12, '#b5533c');
  }
  // buoy (diff: red left, yellow right)
  const ux = 392, uy = 428 + Math.sin(t * 2.4) * 3;
  tri(x, ux - 16, uy + 14, ux, uy - 22, ux + 16, uy + 14, v ? '#f2c14e' : '#e23b3b');
  rect(x, ux - 16, uy + 2, 32, 7, '#f6ecd2'); ell(x, ux, uy + 20, 30, 5, 'rgba(255,255,255,.22)');
  // dock + crates + lanterns (diff: third lantern dark on the right)
  rect(x, 0, 402, 168, 14, '#4a3220');
  for (let i = 0; i < 4; i++) rect(x, i * 43, 402, 39, 14, i % 2 ? '#5a3d26' : '#523822');
  [18, 84, 148].forEach(px => rect(x, px, 416, 13, 54, '#3a2716'));
  rect(x, 22, 366, 38, 36, '#96602e'); x.strokeStyle = '#6b4423'; x.lineWidth = 3;
  x.strokeRect(22, 366, 38, 36); line(x, 22, 366, 60, 402, '#6b4423', 3); line(x, 60, 366, 22, 402, '#6b4423', 3);
  rect(x, 66, 378, 30, 24, '#7a5228'); x.strokeRect(66, 378, 30, 24);
  circ(x, 41, 360, 12, '#c9a86a'); ell(x, 41, 360, 12, 5, '#a8884f');
  lantern(x, 116, 356, true); lantern(x, 152, 356, !v);
  line(x, 100, 330, 168, 330, '#3a2a18', 3); rect(x, 98, 330, 5, 72, '#3a2a18'); rect(x, 163, 330, 5, 72, '#3a2a18');
  // jumping fish (diff: only on the right)
  if (v) {
    const fx = 320, fy = 402 - Math.abs(Math.sin(t * 2.6)) * 26;
    ell(x, fx, fy, 24, 9, '#9fd8e8', -.5); tri(x, fx - 20, fy + 8, fx - 36, fy - 2, fx - 30, fy + 16, '#7fc4dc');
    circ(x, fx + 14, fy - 8, 3, '#14425e');
    x.strokeStyle = 'rgba(220,245,255,.7)'; x.lineWidth = 2;
    x.beginPath(); x.ellipse(fx, 408, 30, 6, 0, 0, TAU); x.stroke();
  }
}

// ---------------------------------------------------------------- level 2
function stall(x, sx, awning, goods) {
  rect(x, sx, 268, 128, 12, '#6b4423');
  rect(x, sx + 6, 280, 10, 96, '#54351c'); rect(x, sx + 112, 280, 10, 96, '#54351c');
  for (let i = 0; i < 6; i++) {
    x.fillStyle = i % 2 ? '#f6ecd2' : awning;
    x.beginPath(); x.moveTo(sx - 8 + i * 24, 196); x.lineTo(sx + 16 + i * 24, 196);
    x.lineTo(sx + 8 + i * 24, 238); x.lineTo(sx - 14 + i * 24, 238); x.closePath(); x.fill();
  }
  rect(x, sx - 8, 232, 144, 10, awning);
  rect(x, sx + 2, 330, 124, 46, '#7a5228'); rect(x, sx + 2, 330, 124, 10, '#96602e');
  goods(sx);
}
function fruitPile(x, cx, cy, color, n = 7) {
  const pos = [[0, 0], [-15, 2], [15, 2], [-8, -11], [8, -11], [0, -20], [-22, 4], [22, 4]];
  for (let i = 0; i < n; i++) { circ(x, cx + pos[i][0], cy + pos[i][1], 9, color);
    circ(x, cx + pos[i][0] - 3, cy + pos[i][1] - 3, 2.6, 'rgba(255,255,255,.5)'); }
}
function paintMarket(x, v, t) {
  const sky = x.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#7ec8e8'); sky.addColorStop(1, '#dff3f2');
  rect(x, 0, 0, PANEL_W, PANEL_H, sky);
  circ(x, 66, 58, 30, '#ffd94e');
  const sg = x.createRadialGradient(66, 58, 4, 66, 58, 90);
  sg.addColorStop(0, 'rgba(255,217,78,.6)'); sg.addColorStop(1, 'rgba(255,217,78,0)');
  x.fillStyle = sg; x.fillRect(0, 0, 170, 170);
  cloud(x, 250, 54, .9, 'rgba(255,255,255,.95)'); cloud(x, 452, 84, .65, 'rgba(255,255,255,.9)');
  // clock tower (diff: hands at noon left, half past right)
  rect(x, 470, 128, 62, 248, '#e2d2ae'); tri(x, 460, 128, 501, 76, 542, 128, '#8c4a5a');
  rect(x, 492, 96, 18, 26, '#33475e');
  circ(x, 501, 168, 24, '#fbf4e2'); x.strokeStyle = '#6b4423'; x.lineWidth = 4;
  x.beginPath(); x.arc(501, 168, 24, 0, TAU); x.stroke();
  line(x, 501, 168, 501, 150, '#33475e', 4);
  line(x, 501, 168, v ? 501 : 515, v ? 186 : 176, '#33475e', 4);
  rect(x, 488, 300, 26, 76, '#6b4423'); ell(x, 501, 300, 13, 10, '#6b4423');
  // rooftops behind
  const roofs = [[0, 238, '#d9c49a', '#b5533c'], [120, 222, '#e8dcc4', '#a85a44'], [252, 240, '#dcc9a4', '#8c4a5a'], [372, 226, '#e8dcc4', '#b5533c']];
  for (const [hx, hy, wall, roof] of roofs) {
    rect(x, hx, hy, 118, 140, wall); tri(x, hx - 6, hy, hx + 59, hy - 44, hx + 124, hy, roof);
    rect(x, hx + 18, hy + 26, 22, 30, '#7fa8c9'); rect(x, hx + 74, hy + 26, 22, 30, '#7fa8c9');
  }
  // bunting (diff: one flag colour run changes / a flag missing right)
  const flagCols = ['#e23b3b', '#f2c14e', '#2e9b8f', '#7a6fd0', '#f08a6b'];
  x.strokeStyle = 'rgba(60,40,20,.55)'; x.lineWidth = 2; x.beginPath();
  x.moveTo(0, 128); x.quadraticCurveTo(280, 196, 560, 120); x.stroke();
  for (let i = 0; i < 13; i++) {
    if (v && i === 8) continue;
    const u = (i + .5) / 13, fx = u * 560;
    const fy = (1 - u) * (1 - u) * 128 + 2 * u * (1 - u) * 196 + u * u * 120;
    tri(x, fx - 13, fy, fx + 13, fy + 2, fx, fy + 30, flagCols[i % 5]);
  }
  // ground
  rect(x, 0, 376, PANEL_W, 94, '#c9b18a');
  for (let i = 0; i < 8; i++) rect(x, i * 72, 376, 66, 94, i % 2 ? '#c2a87f' : '#cdb48d');
  ell(x, 280, 446, 300, 16, 'rgba(90,60,30,.16)');
  // stalls (diff: left awning red->purple; right stall sign text; fruit swap)
  stall(x, 26, v ? '#7a4a9e' : '#c94f4f', sx => {
    fruitPile(x, sx + 34, 322, '#f08a3c'); fruitPile(x, sx + 94, 322, v ? '#a8d94e' : '#e23b3b');
  });
  stall(x, 196, '#2e9b8f', sx => {
    for (let i = 0; i < 4; i++) { rect(x, sx + 14 + i * 28, 292, 18, 36, ['#f2c14e', '#e88bb0', '#7fc4dc', '#a8d94e'][i]);
      rect(x, sx + 17 + i * 28, 284, 12, 9, '#6b4423'); }
    fruitPile(x, sx + 64, 322, '#7a3c8c', 5);
  });
  stall(x, 356, '#f2a03c', sx => {
    // bread loaves; diff: one loaf missing on the right
    const loaves = v ? 3 : 4;
    for (let i = 0; i < loaves; i++) { ell(x, sx + 26 + i * 30, 318, 15, 10, '#d9a05a');
      line(x, sx + 18 + i * 30, 312, sx + 34 + i * 30, 312, '#b57e3c', 2.4); }
    fruitPile(x, sx + 96, 296, '#ffd94e', 5);
  });
  // hanging sign (diff: fish left, flower right)
  line(x, 300, 238, 300, 258, '#54351c', 3); rect(x, 268, 258, 64, 34, '#fbf4e2');
  x.strokeStyle = '#6b4423'; x.lineWidth = 3; x.strokeRect(268, 258, 64, 34);
  if (!v) { ell(x, 300, 275, 18, 8, '#2e7d9b'); tri(x, 284, 275, 272, 266, 272, 284, '#2e7d9b');
    circ(x, 310, 272, 2.6, '#fff'); }
  else { for (let i = 0; i < 5; i++) circ(x, 300 + Math.cos(i * TAU / 5) * 10, 275 + Math.sin(i * TAU / 5) * 10, 7, '#e88bb0');
    circ(x, 300, 275, 6, '#ffd94e'); }
  // cat on the crates (diff: orange left, grey right, tail up right)
  const cat = v ? '#8d99a8' : '#e8913c';
  ell(x, 150, 416, 30, 17, cat); circ(x, 176, 402, 14, cat);
  tri(x, 166, 392, 170, 378, 178, 390, cat); tri(x, 180, 390, 188, 378, 190, 392, cat);
  circ(x, 180, 401, 2.4, '#26313d'); circ(x, 188, 401, 2.4, '#26313d');
  x.strokeStyle = cat; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath();
  if (v) { x.moveTo(122, 412); x.quadraticCurveTo(104, 388, 112, 366); }
  else { x.moveTo(122, 418); x.quadraticCurveTo(100, 426, 92, 414); }
  x.stroke();
  rect(x, 118, 424, 74, 30, '#96602e'); x.strokeStyle = '#6b4423'; x.lineWidth = 3; x.strokeRect(118, 424, 74, 30);
  // balloons (diff: three left, two right)
  const balloons = v ? [[512, 268, '#e23b3b'], [536, 292, '#f2c14e']]
                      : [[500, 258, '#e23b3b'], [528, 282, '#2e9b8f'], [512, 306, '#f2c14e']];
  for (const [bx2, by2, c] of balloons) {
    ell(x, bx2, by2 + Math.sin(t * 2 + bx2) * 3, 17, 21, c);
    line(x, bx2, by2 + 22, 498, 392, 'rgba(60,40,20,.6)', 1.6);
    circ(x, bx2 - 6, by2 - 8, 4, 'rgba(255,255,255,.55)');
  }
  circ(x, 498, 398, 9, '#f0c8a0'); rect(x, 488, 406, 20, 34, '#7a4a9e');
  // pigeons (diff: extra pigeon right)
  const pigeon = (px, py) => { ell(x, px, py, 13, 8, '#9db3c4'); circ(x, px + 12, py - 6, 6, '#7d97ad');
    tri(x, px + 17, py - 6, px + 24, py - 4, px + 17, py - 2, '#f2a03c'); };
  pigeon(262, 436); pigeon(302, 444); if (v) pigeon(336, 432);
}

// ---------------------------------------------------------------- level 3
function paintGarden(x, v, t) {
  const sky = x.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#1d2447'); sky.addColorStop(.6, '#4a3a6e'); sky.addColorStop(1, '#c96a7a');
  rect(x, 0, 0, PANEL_W, PANEL_H, sky);
  for (let i = 0; i < 70; i++) {
    const sx = (i * 173) % PANEL_W, sy = (i * 97) % 240;
    x.fillStyle = `rgba(255,255,255,${.3 + .55 * Math.abs(Math.sin(t * 1.4 + i))})`;
    x.fillRect(sx, sy, 2.2, 2.2);
  }
  // moon (diff: crescent left, full right)
  circ(x, 478, 74, 32, '#f6ecd2');
  if (!v) circ(x, 462, 64, 28, '#2a2c52');
  const mg = x.createRadialGradient(478, 74, 4, 478, 74, 96);
  mg.addColorStop(0, 'rgba(246,236,210,.4)'); mg.addColorStop(1, 'rgba(246,236,210,0)');
  x.fillStyle = mg; x.fillRect(380, 0, 180, 180);
  // hills + cottage
  x.fillStyle = '#2e4a3e'; x.beginPath(); x.moveTo(0, 330);
  x.quadraticCurveTo(180, 262, 360, 316); x.quadraticCurveTo(480, 282, 560, 322);
  x.lineTo(560, 470); x.lineTo(0, 470); x.closePath(); x.fill();
  rect(x, 392, 252, 104, 78, '#e8dcc4'); tri(x, 380, 252, 444, 202, 508, 252, '#8c4a5a');
  rect(x, 466, 214, 16, 34, '#9d8b74');
  // diff: chimney smoke only on the left
  if (!v) { ell(x, 478, 196, 12, 9, 'rgba(240,240,245,.75)'); ell(x, 492, 176, 16, 11, 'rgba(240,240,245,.55)');
    ell(x, 510, 154, 20, 13, 'rgba(240,240,245,.38)'); }
  rect(x, 430, 282, 28, 48, '#6b4423'); circ(x, 452, 306, 3, '#ffd94e');
  // diff: cottage window warm left, dark right
  rect(x, 404, 272, 20, 24, v ? '#2c3a52' : '#ffd977'); rect(x, 468, 272, 20, 24, '#ffd977');
  line(x, 414, 272, 414, 296, '#6b4423', 2); line(x, 478, 272, 478, 296, '#6b4423', 2);
  // big apple tree (diff: apples 9 left, 6 right; owl only right)
  x.fillStyle = '#4a3220'; x.beginPath(); x.moveTo(108, 392); x.quadraticCurveTo(122, 300, 116, 238);
  x.lineTo(140, 238); x.quadraticCurveTo(140, 310, 156, 392); x.closePath(); x.fill();
  line(x, 126, 268, 74, 214, '#4a3220', 13); line(x, 132, 256, 196, 202, '#4a3220', 12);
  const blobs = [[128, 168, 76], [66, 208, 48], [196, 204, 52], [128, 118, 52], [80, 146, 44], [182, 142, 46]];
  for (const [cx, cy, r] of blobs) circ(x, cx, cy, r, '#2e6b46');
  for (const [cx, cy, r] of blobs) circ(x, cx - r * .3, cy - r * .35, r * .55, '#3a8557');
  const apples = [[92, 150], [150, 128], [196, 182], [64, 212], [128, 196], [172, 116], [108, 104], [214, 224], [84, 246]];
  apples.slice(0, v ? 6 : 9).forEach(([ax, ay]) => { circ(x, ax, ay, 8, '#e23b3b');
    circ(x, ax - 2.5, ay - 2.5, 2.4, 'rgba(255,255,255,.6)'); });
  if (v) { // owl on the branch
    ell(x, 196, 196, 15, 19, '#8a6a44'); circ(x, 190, 188, 6.5, '#f6ecd2'); circ(x, 202, 188, 6.5, '#f6ecd2');
    circ(x, 190, 188, 3, '#26313d'); circ(x, 202, 188, 3, '#26313d');
    tri(x, 193, 194, 199, 194, 196, 199, '#f2a03c');
    tri(x, 184, 178, 188, 168, 192, 178, '#8a6a44'); tri(x, 200, 178, 204, 168, 208, 178, '#8a6a44');
  }
  // fence (diff: one picket missing right)
  for (let i = 0; i < 9; i++) {
    if (v && i === 5) continue;
    const fx = 196 + i * 30;
    rect(x, fx, 338, 15, 58, '#d9c9a8'); tri(x, fx, 338, fx + 7.5, 326, fx + 15, 338, '#d9c9a8');
  }
  rect(x, 190, 356, 272, 9, '#c9b48c'); rect(x, 190, 380, 272, 9, '#c9b48c');
  // flower beds (diff: tulip colour + one sunflower extra right)
  const flower = (fx, fy, c, s = 1) => { line(x, fx, fy + 20 * s, fx, fy, '#3a8557', 3);
    for (let i = 0; i < 5; i++) circ(x, fx + Math.cos(i * TAU / 5) * 7 * s, fy + Math.sin(i * TAU / 5) * 7 * s, 6 * s, c);
    circ(x, fx, fy, 4.6 * s, '#ffd94e'); };
  flower(52, 424, '#e88bb0'); flower(92, 436, v ? '#7a6fd0' : '#e23b3b'); flower(136, 420, '#f6ecd2');
  flower(176, 438, '#f08a6b'); flower(300, 440, '#e88bb0'); flower(348, 428, '#f6ecd2');
  if (v) { line(x, 252, 448, 252, 398, '#3a8557', 5);
    for (let i = 0; i < 10; i++) ell(x, 252 + Math.cos(i * TAU / 10) * 17, 390 + Math.sin(i * TAU / 10) * 17, 10, 5.5, '#ffd94e', i * TAU / 10);
    circ(x, 252, 390, 13, '#6b4423'); }
  // pond + duck (diff: duckling follows only left)
  ell(x, 448, 428, 104, 30, '#2e5a7c'); ell(x, 448, 424, 92, 24, '#3a719b');
  for (let i = 0; i < 8; i++) rect(x, 380 + ((i * 53) % 130), 414 + (i % 3) * 11, 22, 2.4, 'rgba(200,235,250,.35)');
  const duck = (dx, dy, s) => { ell(x, dx, dy, 22 * s, 13 * s, '#fbf4e2');
    circ(x, dx + 18 * s, dy - 12 * s, 10 * s, '#fbf4e2');
    tri(x, dx + 26 * s, dy - 12 * s, dx + 38 * s, dy - 9 * s, dx + 26 * s, dy - 6 * s, '#f2a03c');
    circ(x, dx + 20 * s, dy - 14 * s, 2.2 * s, '#26313d'); ell(x, dx - 2 * s, dy - 2 * s, 12 * s, 7 * s, '#e8dcc4'); };
  duck(438 + Math.sin(t * 1.2) * 6, 424, 1);
  if (!v) duck(392 + Math.sin(t * 1.2) * 6, 436, .55);
  // mushrooms + lantern path (diff: third mushroom right; lantern dark left)
  const mush = (mx, my, s) => { rect(x, mx - 5 * s, my, 10 * s, 16 * s, '#f2e4c8');
    x.fillStyle = '#c94f4f'; x.beginPath(); x.arc(mx, my, 15 * s, Math.PI, TAU); x.fill();
    circ(x, mx - 6 * s, my - 7 * s, 2.6 * s, '#fff'); circ(x, mx + 5 * s, my - 10 * s, 2.2 * s, '#fff'); };
  mush(226, 446, 1); mush(262, 454, .7); if (v) mush(196, 456, .85);
  lantern(x, 330, 404, true); lantern(x, 366, 420, v);
  // fireflies (diff: swarm thicker right)
  const flies = v ? 22 : 12;
  for (let i = 0; i < flies; i++) {
    const fx = (i * 89 + Math.sin(t * 1.7 + i * 2.4) * 16 + PANEL_W) % PANEL_W;
    const fy = 250 + ((i * 61) % 190) + Math.cos(t * 2.1 + i) * 9;
    circ(x, fx, fy, 2.6, `rgba(255,240,160,${.45 + .5 * Math.abs(Math.sin(t * 3 + i * 1.9))})`);
  }
}

export const LEVELS = [
  {
    name: 'Harbor Dawn', paint: paintHarbor, seconds: 150,
    diffs: [
      { x: 448, y: 177, r: 52, label: 'the sun sits lower and redder' },
      { x: 470, y: 96, r: 44, label: 'a cloud has drifted away' },
      { x: 292, y: 96, r: 34, label: 'an extra gull' },
      { x: 103, y: 270, r: 30, label: 'the house window went dark' },
      { x: 509, y: 312, r: 52, label: 'the lighthouse gained a red band' },
      { x: 262, y: 300, r: 62, label: 'the sail changed colour, flag gone' },
      { x: 168, y: 438, r: 50, label: 'the rowboat vanished' },
      { x: 392, y: 420, r: 40, label: 'the buoy turned yellow' },
      { x: 152, y: 356, r: 36, label: 'a dock lantern went out' },
      { x: 320, y: 396, r: 46, label: 'a fish leaps on the right' },
    ],
  },
  {
    name: 'Market Noon', paint: paintMarket, seconds: 150,
    diffs: [
      { x: 501, y: 168, r: 40, label: 'the clock hands moved' },
      { x: 372, y: 158, r: 42, label: 'a bunting flag is missing' },
      { x: 84, y: 216, r: 66, label: 'the awning turned purple' },
      { x: 120, y: 312, r: 44, label: 'the apples became pears' },
      { x: 300, y: 275, r: 44, label: 'the sign shows a flower now' },
      { x: 428, y: 314, r: 48, label: 'a loaf of bread is gone' },
      { x: 152, y: 398, r: 58, label: 'the cat changed coat and tail' },
      { x: 514, y: 282, r: 52, label: 'one balloon floated off' },
      { x: 336, y: 432, r: 36, label: 'an extra pigeon' },
    ],
  },
  {
    name: 'Garden Dusk', paint: paintGarden, seconds: 170,
    diffs: [
      { x: 478, y: 74, r: 48, label: 'the moon filled in' },
      { x: 492, y: 178, r: 48, label: 'the chimney smoke stopped' },
      { x: 414, y: 284, r: 34, label: 'a cottage window went dark' },
      { x: 196, y: 196, r: 44, label: 'an owl moved in, apples fewer' },
      { x: 92, y: 436, r: 36, label: 'the tulip turned violet' },
      { x: 354, y: 362, r: 40, label: 'a fence picket is missing' },
      { x: 252, y: 404, r: 52, label: 'a sunflower bloomed' },
      { x: 404, y: 430, r: 52, label: 'the duckling stayed behind' },
      { x: 366, y: 420, r: 38, label: 'the path lantern lit up' },
    ],
  },
];
