// Draws the island from above at an angle. Art: Ninja Adventure by Pixel-Boy and AAA (CC0); train, poles and rails drawn here to match.
(function () {
  const WW = 480, WH = 320, RAIL = 194, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('world'), c = canvas.getContext('2d');
  const INK = '#141b1b', I = {};
  const names = 'house nature floor water element volcano temple crane boat mill propeller ripple explosion smoke fire splash pillar spirit ray petal cloud cat frog dog robot shadow boss0 boss1 boss2 boss3 boss4 cast emotes'.split(' ');
  const ready = Promise.all(names.map(n => new Promise((ok, bad) => { const i = I[n] = new Image(); i.onload = ok; i.onerror = () => bad(new Error('art/' + n)); i.src = `art/${n}.png`; })));

  const rnd = (a, b) => a + Math.random() * (b - a), hash = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
  const make = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const D = (n, sx, sy, w, h, x, y) => c.drawImage(I[n], sx, sy, w, h, Math.round(x), Math.round(y), w, h);

  // ---- Land: a grid of corners, each grass or sea. One area rises per chapter.
  const AREAS = [[15, 7.6, 7.6, 4.4], [24.6, 6.4, 4.6, 4.2], [8.4, 14.8, 7.2, 4], [5.4, 6.4, 4.4, 4], [22.6, 15, 7, 4.2]];
  const PATHS = [[[15.5, 8, 2.6, 1.7], [15, 6.4, 6, .7], [15, 10, .7, 2]], [[22, 7.6, 4.5, .7]], [[8.5, 14.6, 4.6, 1.1], [13, 12.2, 1, 2]], [[8, 7, 3.2, .7]], [[22.5, 15.3, 5, 1], [19, 12.4, .8, 2]]];
  const TILE = { 15: null, 0: [16, 16], 14: [0, 0], 13: [32, 0], 11: [0, 32], 7: [32, 32], 12: [16, 0], 3: [16, 32], 10: [0, 16], 5: [32, 16], 1: [80, 16], 2: [96, 16], 4: [80, 32], 8: [96, 32] }; // bits: TL 8, TR 4, BL 2, BR 1
  const inside = (list, x, y) => list.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1);
  let ground = null, groundFor = -1, land = null, floodLevels = [];
  function corners(test) {
    const g = Array.from({ length: 21 }, (_, y) => Array.from({ length: 31 }, (_, x) => test(x, y)));
    for (let again = true; again;) { again = false; for (let y = 0; y < 20; y++) for (let x = 0; x < 30; x++) { const [a, b, d, e] = [g[y][x], g[y][x + 1], g[y + 1][x], g[y + 1][x + 1]]; if (a === e && b === d && a !== b) { g[y][x] = g[y][x + 1] = g[y + 1][x] = g[y + 1][x + 1] = true; again = true; } } }
    return g;
  }
  // Close the little gaps where two areas meet
  const heal = g => { for (let k = 0; k < 2; k++) for (let y = 1; y < 20; y++) for (let x = 1; x < 30; x++) if (!g[y][x] && g[y][x - 1] + g[y][x + 1] + g[y - 1][x] + g[y + 1][x] > 2) g[y][x] = true; return g; };
  const bits = (g, x, y) => g[y][x] * 8 + g[y][x + 1] * 4 + g[y + 1][x] * 2 + g[y + 1][x + 1] * 1;
  function buildGround(ch, pond) {
    const n = Math.min(5, ch + 1), areas = AREAS.slice(0, n), paths = PATHS.slice(0, n).flat();
    const g = land = heal(corners((x, y) => inside(areas, x, y))), p = corners((x, y) => inside(paths, x, y));
    if (pond) g[10][20] = g[10][21] = false;
    ground = make(WW, WH); const k = ground.getContext('2d'); groundFor = ch + (pond ? 10 : 0);
    for (let y = 0; y < 20; y++) for (let x = 0; x < 30; x++) {
      const b = bits(g, x, y); if (!b) continue;
      const X = x * 16, Y = y * 16, t = TILE[b];
      if (t) { k.drawImage(I.water, t[0], 96 + t[1], 16, 16, X, Y, 16, 16); continue; }
      const q = 15 - bits(p, x, y); // paths are holes in the grass
      if (q !== 15 && TILE[q]) k.drawImage(I.floor, TILE[q][0], 112 + TILE[q][1], 16, 16, X, Y, 16, 16);
      else { k.drawImage(I.water, 0, 176, 16, 16, X, Y, 16, 16); const h = hash(x * 31 + y * 7); if (h < .55) k.drawImage(I.floor, Math.floor(h * 9) * 16, 192, 16, 16, X, Y, 16, 16); }
    }
    // How far each 4px cell is from the sea, so floods can creep inland
    const cw = 120, chh = 80, dist = new Float32Array(cw * chh).fill(99);
    for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++) if (!isLand(x * 4 + 2, y * 4 + 2)) dist[y * cw + x] = 0;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < cw * chh; i++) { const j = pass ? cw * chh - 1 - i : i, x = j % cw, d = pass ? 1 : -1; if (x + d >= 0 && x + d < cw) dist[j] = Math.min(dist[j], dist[j + d] + 1); const up = j + d * cw; if (up >= 0 && up < cw * chh) dist[j] = Math.min(dist[j], dist[up] + 1); }
    floodLevels = [2, 4, 6, 8, 11, 15].map(max => { const m = make(WW, WH), q = m.getContext('2d'); for (let j = 0; j < cw * chh; j++) if (dist[j] > 0 && dist[j] <= max) { q.fillStyle = dist[j] > max - 1 ? '#ffffff' : '#7ab7cf'; q.fillRect(j % cw * 4, Math.floor(j / cw) * 4, 4, 4); } return m; });
    walk = []; for (let y = 3; y < 19; y++) for (let x = 1; x < 29; x++) if (bits(g, x, y) === 15 && free(x * 16 + 8, y * 16 + 12)) walk.push([x * 16 + 8, y * 16 + 12]);
  }
  const isLand = (x, y) => { const X = Math.floor(x / 16), Y = Math.floor(y / 16); if (!land || X < 0 || Y < 0 || X > 29 || Y > 19) return false; const u = x / 16 - X, v = y / 16 - Y, L = (a, b, t) => a + (b - a) * t; return L(L(+land[Y][X], +land[Y][X + 1], u), L(+land[Y + 1][X], +land[Y + 1][X + 1], u), v) > .5; };
  let walk = [];

  // ---- Things. id: [sheet, sx, sy, w, h, x, y]; sorted by their bottom edge
  const THINGS = {
    fountain: ['temple', 176, 194, 48, 45, 228, 102], statue: ['house', 48, 240, 32, 32, 284, 122], wheel: ['mill', 0, 0, 34, 36, 312, 128], float: ['element', 48, 48, 32, 32, 236, 146], tree: ['nature', 0, 288, 48, 48, 124, 100],
    windmill: ['house', 464, 64, 46, 62, 376, 40], stove: ['house', 496, 199, 32, 39, 430, 78], barrels: ['house', 256, 232, 48, 24, 352, 122], snowpeak: ['nature', 64, 80, 64, 47, 404, 28],
    phone: ['element', 32, 96, 16, 16, 60, 214], stall: ['house', 256, 256, 48, 26, 96, 204], desk: ['house', 464, 130, 28, 26, 154, 210], arch: ['house', 464, 320, 48, 44, 32, 232], torii: ['house', 0, 80, 48, 32, 182, 206], shrine: ['house', 48, 304, 32, 32, 200, 246], board: ['element', 176, 16, 48, 16, 92, 262], banners: ['house', 352, 320, 64, 32, 142, 252],
    sign: ['element', 0, 32, 16, 16, 128, 88], cart: ['element', 0, 48, 32, 32, 50, 106], crane: ['crane', 0, 0, 33, 36, 40, 56],
    table: ['house', 464, 160, 28, 16, 330, 278], lantern: ['element', 96, 48, 16, 32, 314, 228], pots: ['house', 464, 176, 28, 30, 288, 262], laundry: ['element', 224, 40, 32, 22, 388, 270], house: ['house', 128, 0, 64, 48, 262, 196], museum: ['house', 192, 0, 64, 48, 406, 198], crates: ['house', 304, 224, 32, 32, 432, 256], stage: ['element', 208, 64, 48, 48, 356, 224], temple: ['house', 400, 112, 64, 112, 334, 160],
  };
  const HUTS = [['house', 0, 0, 64, 48, 204, 54], ['house', 256, 0, 48, 48, 280, 50], ['house', 416, 0, 48, 48, 316, 76], ['house', 304, 304, 48, 48, 172, 118]];
  const SPOT = { 火山: [160, 80], 噴火: [160, 80], 花火: [240, 90], 花見: [152, 140], 電車: [330, 176], 発車: [330, 176], 停車: [330, 176], 噴水: [250, 125], 水車: [326, 146], 山車: [228, 160], 発見: [298, 138], 雪山: [420, 60], 風力: [396, 80] };
  // Scenery that comes with each area
  const TREES = [[[146, 144, 0], [350, 108, 1], [130, 88, 1]], [[338, 36, 0], [444, 112, 0], [430, 128, 1]], [[20, 204, 0], [74, 276, 1], [216, 206, 0], [210, 268, 0]], [[22, 82, 1], [84, 40, 0], [86, 128, 0], [28, 134, 1]], [[256, 248, 0], [446, 226, 1], [360, 284, 0]]];
  const BUSH = [[196, 104, 0], [268, 60, 2], [270, 152, 5], [366, 104, 1], [352, 60, 3], [36, 262, 1], [214, 262, 4], [118, 118, 0], [60, 78, 3], [276, 246, 2], [412, 292, 0]];
  const blocked = [];
  const solid = (x, y, w, h) => blocked.push([x + 2, y + Math.floor(h * .45), w - 4, h - Math.floor(h * .45)]);
  const free = (x, y) => !blocked.some(([a, b, w, h]) => x > a - 5 && x < a + w + 5 && y > b && y < b + h + 3) && !(y > 180 && y < 200);
  HUTS.forEach(h => solid(h[5], h[6], h[3], h[4])); Object.values(THINGS).forEach(t => solid(t[5], t[6], t[3], t[4])); solid(130, 50, 66, 62);

  // ---- Moving parts
  let lit = 0, T = 0, P = [], anims = [], people = [], trainX = -130, cat = null, boat = null, floatX = -40, shake = 0, bolt = null, ghost = 0, fog = 0, ray = 0, boss = null, animals = null;
  const cam = { x: 240, y: 118, tx: 240, ty: 118, vx: 0, vy: 0, hold: 0, wish: null }, view = { w: 260, h: 200 };
  const puff = (x, y, vx, vy, life, col, g = 0, size = 1) => { if (still) { x += vx * .5; y += vy * .5; vx = vy = g = 0; } if (P.length < 700) P.push({ x, y, vx, vy, life, col, g, size }); };
  const anim = (n, w, h, x, y, fps = 12, delay = 0) => anims.push({ n, w, h, x, y, fps, t: -delay, frames: Math.floor(I[n].width / w) });
  const within = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));
  const clampX = x => within(x, view.w / 2 - 30, WW + 30 - view.w / 2), clampY = y => within(y, view.h / 2 - 50, WH + 30 - view.h / 2);
  const look = (x, y, hold = 5) => { cam.tx = x; cam.ty = y; cam.hold = hold; if (!T || still) { cam.x = x; cam.y = y; } };
  // Only pan when the spot is not already comfortably in view
  const glance = (x, y, hold = 5) => { if (Math.abs(clampX(x) - clampX(cam.tx)) > view.w * .27 || Math.abs(clampY(y) - clampY(cam.ty)) > view.h * .25) look(x, y, hold); else cam.hold = hold; };
  // A spring that starts and stops gently at any frame rate
  const spring = (at, speed, to, dt) => { const w = 3, d = at - to, k = (speed + w * d) * dt, e = Math.exp(-w * dt); return [to + (d + k) * e, (speed - w * k) * e]; };
  const crowd = () => people[Math.floor(Math.random() * people.length)] || { x: 240, y: 140 };

  function onWord(word, s) {
    const fx = Lang.WORDS[word].fx, hut = s.huts.findIndex(h => h.state === 'fire' && h.t > 13.4), H = hut >= 0 && HUTS[hut];
    const place = fx.find(f => f.startsWith('place:')), th = place && THINGS[place.slice(6)];
    if (SPOT[word]) glance(...SPOT[word]); else if (H) glance(H[5] + 24, H[6] + 40); else if (th) glance(th[5] + th[3] / 2, th[6] + th[4] / 2); else if (fx.some(f => /^(act|mood|person)/.test(f)) && people.length) { const p = people[0]; glance(p.x, p.y); }
    if (th) { anim('smoke', 32, 32, th[5] + th[3] / 2 - 16, th[6] + th[4] - 26, 10); anim('smoke', 32, 32, th[5] + th[3] / 2 - 30, th[6] + th[4] - 18, 10, .1); }
    if (word === '火花') for (let i = 0; i < 70; i++) puff(250, 120, rnd(-60, 60), rnd(-80, -10), rnd(.4, 1.2), i % 3 ? '#ffb267' : '#fff3d6', 90, 1 + i % 2);
    if (H) anim('explosion', 40, 40, H[5] + H[3] / 2 - 20, H[6] + 6, 14);
    if (word === '放水' || fx.includes('splash')) for (let i = 0; i < 9; i++) anim('splash', 40, 33, 180 + (i % 3) * 56 + rnd(-10, 10), 70 + Math.floor(i / 3) * 34, 12, i * .09);
    if (word === '消火') HUTS.forEach(h => anim('smoke', 32, 32, h[5] + h[3] / 2 - 16, h[6], 8));
    if (word === '放電' || fx.includes('bolt')) { shake = .5; const p = H ? { x: H[5] + 24, y: H[6] + 20 } : crowd(); bolt = { t: .5, x: p.x, y: p.y }; if (!H) glance(p.x, p.y); }
    if (word === '噴火') shake = 1.4;
    if (word === '火車') { cat = { x: cam.x - view.w / 2 - 30, y: cam.y - 20 }; }
    if (word === '山車') floatX = 60;
    if (word === '火山' || word === '噴水' || word === '水車' || word === '発見') { const [x, y] = SPOT[word]; for (let i = 0; i < 4; i++) anim('smoke', 32, 32, x - 16 + rnd(-24, 24), y - 10 + rnd(-10, 14), 9, i * .08); }
    if (fx.includes('puff') || fx.includes('season')) for (let i = 0; i < 6; i++) { const p = crowd(); anim('smoke', 32, 32, p.x - 16, p.y - 24, 10, i * .1); }
    if (fx.includes('ghost')) ghost = 6; if (fx.includes('fog')) fog = 7; if (fx.includes('ray')) ray = 7; if (fx.includes('boat')) arrive();
    if (fx.includes('bloom')) for (let i = 0; i < 60; i++) puff(rnd(130, 350), rnd(50, 170), rnd(-10, 14), rnd(-20, -4), rnd(1, 3), ['#ffc8a8', '#ff9b92', '#fff3d6'][i % 3], 4, 2);
  }
  const arrive = () => { if (!boat) { boat = { t: 0, x: 60, y: 192 }; } };
  function trial(state, s) {
    if (state === 'start') { boss = { k: s.trial.ch, y: -110, hurt: 0, leave: 0 }; look(...Object.values(focusOf(s.trial.ch)), 999); shake = .8; }
    if (state === 'hit' && boss) { boss.hurt = .6; anim('explosion', 40, 40, cam.x - 20 + rnd(-20, 20), cam.y - 60 + rnd(-10, 20), 16); }
    if (state === 'miss') shake = .5;
    if ((state === 'won' || state === 'lost') && boss) { boss.leave = .01; cam.hold = 3; if (state === 'won') setTimeout(() => look(...Object.values(focusOf(Math.min(4, s.ch))), 7), 1400); }
  }
  const focusOf = i => ({ x: AREAS[i][0] * 16, y: AREAS[i][1] * 16 });

  // ---- Drawing helpers
  const glow = (x, y, r, col, a) => { c.globalAlpha = a; c.fillStyle = col; for (const k of [1, .82, .64, .46, .28]) { const q = Math.round(r * k); for (let i = -q; i <= q; i += 2) { const w = Math.round(Math.sqrt(q * q - i * i)); c.fillRect(Math.round(x) - w, Math.round(y) + i, w * 2, 2); } } c.globalAlpha = 1; };
  const burst = () => { const x = cam.x + rnd(-90, 90), y = cam.y + rnd(-70, 0), col = ['#e8413c', '#ffb267', '#73ddef', '#ff9b92', '#b0b93c'][Math.floor(rnd(0, 5))]; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, v = i % 2 ? 30 : 17; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(1, 1.7), i % 2 ? col : '#fff3d6', 9, 2); } };
  function volcano(hot) {
    D('volcano', 80, 88, 32, 40, 114, 62); D('volcano', 80, 88, 32, 40, 174, 62); D('volcano', 80, 88, 32, 40, 130, 44); D('volcano', 80, 88, 32, 40, 158, 44);
    D('nature', 256, 80, 64, 47, 128, 42); for (const x of [118, 172, 145]) D('nature', 257, 132, 30, 28, x, x === 145 ? 84 : 80);
    R(149, 46, 22, 7, INK); R(151, 45, 18, 9, INK); R(150, 47, 20, 5, hot ? '#ffb267' : '#eb6c3b'); R(152, 46, 16, 7, hot ? '#ffb267' : '#eb6c3b'); R(154 + Math.round(Math.sin(T) * 2), 48, 6, 2, '#ffe39a'); R(163, 50, 3, 1, '#ffe39a');
    const fall = (x, w, h) => { R(x - 1, 52, w + 2, h + 1, INK); R(x, 51, w, h, '#eb6c3b'); R(x + 1, 51, w - 2, h - 2, hot ? '#ffe39a' : '#ffb267'); };
    fall(153, 3, 8); fall(164, 4, hot ? 56 : 15); if (hot) { fall(141, 5, 50); R(136, 100, 16, 6, '#eb6c3b'); R(158, 106, 18, 6, '#eb6c3b'); R(139, 102, 9, 2, '#ffe39a'); R(161, 108, 11, 2, '#ffe39a'); }
  }
  function train(x, lit) {
    c.save(); c.translate(0, RAIL - 184);
    for (let k = 0; k < 3; k++) {
      const X = Math.round(x) + k * 41, head = k === 2; R(X, 158, 40, 24, INK); R(X + 1, 159, 38, 8, '#f3e6cc'); R(X + 1, 159, 38, 2, '#ffffff'); R(X + 1, 166, 38, 1, '#c9a27b'); R(X + 1, 167, 38, 11, '#ffb267'); R(X + 1, 175, 38, 3, '#e8413c'); R(X + 1, 178, 38, 1, '#9c3b2f');
      for (let j = 0; j < 3; j++) { R(X + 4 + j * 9, 168, 7, 6, INK); R(X + 5 + j * 9, 169, 5, 4, lit ? '#ffe39a' : '#5b8fa8'); R(X + 5 + j * 9, 169, 2, 1, '#ffffff'); }
      R(X + 31, 168, 6, 10, INK); R(X + 32, 169, 4, 9, head ? '#73ddef' : '#eb6c3b'); if (head) R(X + 37, 175, 2, 2, '#ffe39a'); R(X + 12, 156, 14, 3, INK); R(X + 13, 157, 12, 1, '#8c988c');
      for (const w of [5, 27]) { R(X + w, 180, 8, 4, INK); R(X + w + 2, 181, 4, 2, '#8c988c'); } if (k) R(X - 2, 176, 3, 2, INK);
    }
    c.restore();
  }
  function rails() { const a = Math.floor((cam.x - view.w / 2) / 32) * 32 - 32, n = view.w + 96; for (let x = a; x < a + n; x += 8) { if (x % 32 === 0 && !isLand(x + 4, RAIL)) { R(x, RAIL + 2, 6, 12, INK); R(x + 1, RAIL + 2, 4, 11, '#9c533d'); } R(x + 1, RAIL - 4, 5, 8, INK); R(x + 2, RAIL - 3, 3, 6, '#a5714c'); } R(a, RAIL - 3, n, 1, '#d8dcd0'); R(a, RAIL - 2, n, 1, INK); R(a, RAIL + 2, n, 1, '#d8dcd0'); R(a, RAIL + 3, n, 1, INK); }
  const POLES = [[196, 100], [270, 106], [364, 118], [214, 160]];
  function pole(x, y, lit) { R(x - 1, y - 34, 4, 35, INK); R(x, y - 33, 2, 33, '#a5714c'); R(x - 6, y - 31, 14, 4, INK); R(x - 5, y - 30, 12, 2, '#eb6c3b'); R(x + 4, y - 27, 5, 6, INK); R(x + 5, y - 26, 3, 4, lit ? '#ffe39a' : '#8c988c'); }

  const FACE = { down: 0, up: 1, left: 2, right: 3 };
  function person(p, i, act, s) {
    const cx = (i % 5) * 64, cy = Math.floor(i / 5) * 112, wet = p.wet; let col = FACE[p.dir], row = p.moving ? Math.floor(T * 7 + i) % 4 : 0, x = p.x - 8, y = p.y - 15;
    if (act === 'sleep') { col = 0; row = 6; } else if (act === 'dance' || act === 'cheer') { const k = Math.floor(T * 5 + i) % 4; if (k % 2) { col = 1; row = 6; } else { col = 0; row = 0; } if (!still) y -= Math.abs(Math.sin(T * 8 + i)) * 4; } else if (act === 'work' || act === 'plant') { row = Math.floor(T * 3 + i) % 2 ? 4 : 0; } else if (act === 'water') { row = 4; col = Math.floor(T + i) % 4; } else if (act === 'sit') { row = 0; col = 0; }
    if (!wet) { c.globalAlpha = .3; c.drawImage(I.shadow, Math.round(p.x - 6), Math.round(p.y - 4)); c.globalAlpha = 1; }
    const h = wet ? 10 : 16; D('cast', cx + col * 16, cy + row * 16, 16, h, x, y + (wet ? 4 : 0)); if (wet) { R(x + 1, y + 13, 14, 1, '#ffffff'); }
    if (act === 'water' && Math.random() < .12) anim('splash', 40, 33, p.x - 20 + rnd(-14, 14), p.y - 24, 16);
    if (act === 'plant' && Math.random() < .03) puff(p.x, p.y - 4, rnd(-10, 10), rnd(-26, -12), .6, '#74a233', 70, 2);
    let e = p.emote > 0 ? p.icon : s.mood && s.mood.emote; if (act === 'sleep') e = 28; if (s.wish && !e && i === s.wish.who) e = s.wish.urgent ? 22 : 20;
    if (e) D('emotes', (e - 1) * 14, 0, 14, 13, p.x - 7, y - 13 - (still ? 0 : Math.round(Math.abs(Math.sin(T * 3 + i)))));
  }
  function movePeople(s, act, dt) {
    if (!walk.length) return;
    while (people.length < s.pop) { const [x, y] = boat && boat.landed ? [boat.x + 20, 168] : walk[Math.floor(Math.random() * Math.min(walk.length, 60))]; people.push({ x, y, tx: x, ty: y, wait: rnd(0, 2), dir: 'down', emote: 0 }); }
    people.length = s.pop; const panic = Sim.burning(s) && !act, party = '花見' in s.active && !act;
    people.forEach((p, i) => {
      let v = panic ? 60 : act === 'roam' ? 46 : 18, stop = false; if (p.emote > 0) p.emote -= dt;
      if (act === 'sea') { if (!p.sea) { p.sea = true; p.tx = 130 + (i * 53) % 210; p.ty = 204 + (i % 3) * 7; if (s.ch > 1) { p.tx = 236 + (i * 7) % 22; p.ty = 200 + (i % 8) * 12; } } v = 60; } else if (p.sea) { p.sea = false; const w = walk[(i * 17) % walk.length]; p.tx = w[0]; p.ty = w[1]; v = 60; }
      if (act === 'gather') { p.tx = 250 + Math.cos(i * 1.3) * (26 + i % 3 * 7); p.ty = 134 + Math.sin(i * 1.3) * (16 + i % 3 * 5); v = 50; } else if (party) { p.tx = 122 + (i % 5) * 13; p.ty = 162 + Math.floor(i / 5) * 7; v = 50; } else if (act && !['sea', 'roam'].includes(act)) stop = true;
      if (s.trial) { stop = false; v = 40; }
      const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy); p.moving = false;
      if (!stop && d > 2) { const nx = p.x + dx / d * Math.min(d, v * dt), ny = p.y + dy / d * Math.min(d, v * dt), direct = act === 'sea' || act === 'gather' || party || !free(p.x, p.y) || !isLand(p.x, p.y); if (direct || (free(nx, ny) && isLand(nx, ny))) { p.x = nx; p.y = ny; p.moving = true; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; } else { p.tx = p.x; p.ty = p.y; } } else if (!stop && (p.wait -= dt) <= 0) { p.wait = panic || act === 'roam' ? 0 : rnd(1, 5); const near = walk.filter(w => Math.hypot(w[0] - p.x, w[1] - p.y) < (panic ? 120 : 70)), w = near[Math.floor(Math.random() * near.length)] || walk[0]; p.tx = w[0] + rnd(-5, 5); p.ty = w[1] + rnd(-3, 3); if (!panic) p.dir = 'down'; } else if (p.wait < 2) p.dir = 'down';
      p.wet = !isLand(p.x, p.y - 2) || (s.flood > .3 && act !== 'sleep');
    });
  }
  const react = (i, icon) => { if (people[i]) { people[i].icon = icon; people[i].emote = 3; } };

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, w = Math.max(1, r.width * dpr), h = Math.max(1, r.height * dpr), k = Math.max(1, Math.floor(Math.min(w / (r.width > 700 ? 330 : 236), h / 150)));
    view.w = Math.ceil(w / k); view.h = Math.ceil(h / k); if (canvas.width !== view.w + 2 || canvas.height !== view.h + 2) { canvas.width = view.w + 2; canvas.height = view.h + 2; } canvas.style.width = (view.w + 2) * k / dpr + 'px'; canvas.style.height = (view.h + 2) * k / dpr + 'px'; view.scale = k / dpr; view.k = k;
  }
  function drag(dx, dy) { cam.x = cam.tx = clampX(cam.x - dx / view.scale); cam.y = cam.ty = clampY(cam.y - dy / view.scale); cam.vx = cam.vy = 0; cam.hold = 6; }

  function draw(s, dt) {
    if (!I.cast || !I.cast.complete) return;
    T += dt; const ch = Math.min(4, s.ch); if (groundFor !== ch + (s.has.wheel ? 10 : 0)) buildGround(ch, s.has.wheel);
    const act = Sim.doing(s), dark = Math.max(0, Math.min(1, (Math.cos(s.day * 6.2832) - .1) * 1.6)), dusk = Math.max(0, 1 - Math.abs(s.day - .73) * 14);
    // Show whoever has a new wish once, then stay put: following a walking islander makes the view wobble
    if ((cam.hold -= dt) <= 0 && !s.trial) { const p = s.wish && people[s.wish.who]; if (s.finale > 0) look(240, 150, 2); else if (p && cam.wish !== s.wish) { cam.wish = s.wish; glance(p.x, p.y, 3); } }
    const toX = clampX(cam.tx), toY = clampY(cam.ty); if (still) { cam.x = toX; cam.y = toY; } else { [cam.x, cam.vx] = spring(cam.x, cam.vx, toX, dt); [cam.y, cam.vy] = spring(cam.y, cam.vy, toY, dt); }
    movePeople(s, act, dt);

    const VW = canvas.width, VH = canvas.height;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#73ddef'; c.fillRect(0, 0, VW, VH);
    // Whole art pixels are drawn; the leftover fraction moves the canvas itself, so panning is smooth on screen
    let px = view.w / 2 - cam.x, py = view.h / 2 - cam.y; if (shake > 0) { shake -= dt; if (!still) { const a = Math.max(0, Math.min(1, shake * 2)) * 1.3; px += Math.sin(T * 30) * a; py += Math.sin(T * 23) * a * .6; } }
    const fx = Math.floor(px), fy = Math.floor(py), snap = f => (Math.round(f * view.k) / view.k - 1) * view.scale, ox = fx + 1, oy = fy + 1;
    canvas.style.transform = `translate(${snap(px - fx)}px, ${snap(py - fy)}px)`; c.translate(ox, oy);
    for (let i = 0; i < 46; i++) { const x = hash(i) * 640 - 80, y = hash(i + 60) * 440 - 60; if (!isLand(x + 8, y + 8)) D('ripple', Math.floor(T * 2 + i) % 4 * 16, 0, 16, 16, x, y); }
    c.drawImage(ground, 0, 0);
    const F = [[0, 176], [16, 176], [48, 176], [96, 176]], nf = Math.floor(s.flowers); for (let i = 0; i < nf && walk.length; i++) { const w = walk[Math.floor(hash(i + 5) * walk.length)], f = F[i % 4]; D('nature', f[0], f[1], 16, 16, w[0] - 8 + (hash(i + 90) - .5) * 10, w[1] - 14 + (hash(i + 40) - .5) * 8); }
    if (s.flood > .04) { const n = Math.min(5, Math.floor(s.flood * 6)); c.globalAlpha = .75; c.drawImage(floodLevels[n], 0, 0); c.globalAlpha = 1; }
    if (s.has.train) rails();

    // Everything that stands up, back to front
    const Q = []; const add = (y, f) => Q.push([y, f]);
    if (s.has.volcano) add(112, () => volcano('噴火' in s.active));
    TREES.slice(0, ch + 1).flat().forEach(([x, y, k2]) => add(y + 30, () => D('nature', [0, 32][k2], 0, 32, 32, x, y)));
    BUSH.forEach(([x, y, k2]) => { if (isLand(x + 8, y + 12) && isLand(x + 8, y + 2)) add(y + 14, () => D('nature', k2 * 16, 160, 16, 16, x, y)); });
    HUTS.forEach((q, i) => add(q[6] + q[4], () => {
      const h = s.huts[i], [n, sx, sy, w, hh, x, y] = q;
      if (h.state === 'burnt') { D('house', 400, 226, 64, 78, x + w / 2 - 32, y + hh - 78); if (Math.random() < dt) anim('smoke', 32, 32, x + w / 2 - 16, y - 20, 6); return; }
      D(n, sx, sy, w, hh, x, y);
      if (h.state === 'fire') { for (let k2 = 0; k2 < 22; k2++) { const f = 1 + Math.floor(T * 10 + k2 * 3) % 7, fx = x + (k2 * 13) % (w - 7), fy = y - 5 + Math.floor(k2 / 6) * 9 + (k2 % 3) * 2; R(fx + 1, fy + 5, 6, 6, '#c0332c'); D('fire', f * 8, 0, 8, 12, fx, fy); } if (Math.random() < dt * 3) anim('smoke', 32, 32, x + rnd(0, w - 32), y - 24, 7); }
    }));
    for (const id in THINGS) {
      if (!s.has[id]) continue; const [n, sx, sy, w, h, x, y] = THINGS[id];
      add(y + h, () => {
        if (id === 'tree') return D(n, [0, 48, 144, 96][s.season] , 288, 48, 48, x, y);
        if (id === 'wheel') return D(n, still ? 0 : Math.floor(T * 5) % 3 * 34, 0, w, h, x, y);
        if (id === 'float') { floatX += (x - floatX) * Math.min(1, dt * .6); const X = floatX; R(X - 2, y + 18, 40, 10, INK); R(X - 1, y + 19, 38, 8, '#9c533d'); R(X - 1, y + 19, 38, 2, '#eb6c3b'); for (const q of [3, 25]) D('element', 9 * 16 - 16 + 1, 50, 14, 12, X + q, y + 22); D('house', 200, 0, 48, 32, X - 6, y - 12); D('element', 224, 0, 16, 16, X + 10, y + 6); return; }
        D(n, sx, sy, w, h, x, y);
        if (id === 'stage') { R(x + 2, y - 8, 2, 40, INK); R(x + 44, y - 8, 2, 40, INK); D('element', 136, 146, 32, 12, x + 1, y - 8); D('element', 136, 146, 32, 12, x + 15, y - 8); }
        if (id === 'windmill') D('propeller', still ? 0 : Math.floor(T * (s.weather && /wind|typhoon/.test(s.weather.k) ? 16 : 6)) % 4 * 64, 0, 64, 64, x - 9, y - 22);
        if (id === 'fountain') D('pillar', (1 + Math.floor(T * 8) % 5) * 30, 0, 30, 41, x + 9, y - 14);
        if (id === 'stove' && Math.random() < dt) anim('smoke', 32, 32, x, y - 24, 6);
        if (id === 'temple' && s.power) { R(x + 25, y + 55, 14, 5, '#ffe39a'); }
      });
    }
    if (s.has.robot) add(230 + Math.sin(T * .4) * 6, () => D('robot', T % 9 < 4.5 ? 48 : 32, Math.floor(T * 6) % 4 * 16, 16, 16, 330 + Math.abs(T % 9 - 4.5) * 14, 216 + Math.sin(T * .4) * 6));
    if (s.has.animals) { animals = animals || ['cat', 'frog', 'dog'].map((n, i) => ({ n, x: 80 + i * 22, y: 120 + i * 8, tx: 80, ty: 120 })); animals.forEach((a, i) => { const d = a.tx - a.x; if (Math.abs(d) < 2) { if (Math.random() < dt * .5) a.tx = rnd(44, 138); } else a.x += Math.sign(d) * dt * 16; add(a.y, () => { const w = a.n === 'dog' ? 18 : 16; D(a.n, Math.abs(d) >= 2 && Math.floor(T * 6 + i) % 2 ? w : 0, 0, w, 16, a.x - 8, a.y - 14); }); }); }
    if (s.found.発電 || s.power) POLES.slice(0, s.ch ? 4 : 4).forEach(([x, y]) => add(y, () => pole(x, y, s.power)));
    if (s.has.train) { const edge = cam.x + view.w / 2 + 30, STOP = 288; if (still) trainX = STOP; else if (s.trainGo && s.power) { trainX += 90 * dt; if (trainX > Math.max(edge, WW)) trainX = cam.x - view.w / 2 - 150; } else if (trainX < STOP) trainX += Math.min(STOP - trainX, 90 * dt); else if (trainX > STOP) trainX = Math.max(STOP, trainX - 60 * dt); add(RAIL, () => train(trainX, s.power)); }
    if (boat) { boat.t += dt; boat.landed = boat.t > 2; boat.x = boat.t < 2 ? 40 + boat.t * 40 : boat.t < 4 ? 120 : 120 - (boat.t - 4) * 50; const by = s.ch > 1 ? 20 : 196; const bx = boat.x; add(400, () => D('boat', 0, 0, 80, 32, bx, by)); if (boat.t > 8) boat = null; }
    people.forEach((p, i) => add(p.y, () => person(p, i, act, s)));
    Q.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    if (s.power || s.found.発電) for (let i = 0; i < 2; i++) { const [a, b] = [POLES[i], POLES[i + 1]]; for (let x = a[0]; x < b[0]; x += 2) { const u = (x - a[0]) / (b[0] - a[0]); R(x, a[1] - 30 + (b[1] - a[1]) * u + Math.sin(u * 3.14) * 8, 2, 1, INK); } }
    anims = anims.filter(a => { a.t += dt; const f = Math.floor(a.t * a.fps); if (f >= a.frames) return false; if (f >= 0) D(a.n, f * a.w, 0, a.w, a.h, a.x, a.y); return true; });
    if (s.has.volcano) { if ('噴火' in s.active) { for (let i = 0; i < 2; i++) puff(160, 48, rnd(-50, 60), rnd(-90, -40), rnd(1, 2), ['#eb6c3b', '#ffe39a', '#4a3b3f'][Math.floor(rnd(0, 3))], 80, 3); } else if (Math.random() < dt * .7) anim('smoke', 32, 32, 144 + rnd(-4, 4), 18, 5); }

    // Light: multiply the evening over everything, then switch the lamps on
    const night = lit += ((s.trial ? .8 : Math.max(dark, '花火' in s.active || s.finale > 0 ? .8 : 0)) - lit) * Math.min(1, dt * 4); if (night > 0 || dusk > 0) { c.globalCompositeOperation = 'multiply'; const m = (d, e) => Math.round(255 - (255 - d) * night - e * dusk * (1 - night)); c.fillStyle = `rgb(${m(76, 0)},${m(84, 50)},${m(158, 90)})`; c.fillRect(cam.x - view.w, cam.y - view.h, view.w * 2, view.h * 2); c.globalCompositeOperation = 'source-over'; }
    c.globalCompositeOperation = 'lighter';
    if (s.power && night > .2) { HUTS.forEach((q, i) => { if (s.huts[i].state === 'ok') { glow(q[5] + q[3] / 2, q[6] + 36, 26, '#6b431a', .22 * night); } }); POLES.forEach(([x, y]) => glow(x + 6, y - 22, 18, '#6b4f22', .24 * night)); }
    s.huts.forEach((h, i) => { if (h.state === 'fire') glow(HUTS[i][5] + 26, HUTS[i][6] + 22, 40, '#6b2a0c', .12 + .14 * night); });
    if (s.has.volcano && night > .2) glow(160, 52, 30, '#6b2a0c', .24); if (s.has.lantern) glow(322, 236, 18, '#6b431a', .24 * night);
    if (ray > 0) { ray -= dt; c.globalAlpha = Math.min(1, ray) * .7; D('ray', 0, 0, 216, 102, 100, 140); c.globalAlpha = 1; }
    c.globalCompositeOperation = 'source-over';

    if ('花火' in s.active || s.finale > 0) { if (Math.random() < dt * 2.8) burst(); }
    if (s.has.tree && Math.random() < dt * ('花見' in s.active ? 9 : 1)) P.push({ x: rnd(130, 172), y: rnd(112, 130), vx: still ? 0 : rnd(4, 14), vy: still ? 0 : rnd(5, 10), life: 3, petal: true, g: 0 });
    P = P.filter(p => (p.life -= dt) > 0); for (const p of P) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.petal) D('petal', Math.floor(T * 6 + p.x) % 6 * 12, 0, 12, 7, p.x, p.y); else R(p.x, p.y, p.size, p.size, p.col); }
    if (bolt) { let x = bolt.x + rnd(-16, 16), y = cam.y - view.h / 2; for (; y < bolt.y; y += 7) { x += (bolt.x - x) * .25 + rnd(-6, 6); R(x - 1, y, 4, 8, '#73ddef'); R(x, y, 2, 8, '#ffffff'); } if ((bolt.t -= dt) <= 0) bolt = null; }
    if (cat) { cat.x += 60 * dt; const x = cat.x, y = cat.y + Math.sin(T * 5) * 4; for (let i = 0; i < 4; i++) D('fire', Math.floor(T * 10 + i * 3) % 7 * 8, 0, 8, 12, x - 14 + i * 8, y + 4); D('element', 0, 48, 32, 32, x - 14, y - 8); D('cat', Math.floor(T * 6) % 2 * 16, 0, 16, 16, x - 2, y - 16); if (x > cam.x + view.w / 2 + 40) cat = null; }
    if (ghost > 0) { ghost -= dt; c.globalAlpha = Math.min(.8, ghost); const p = people[0] || cam; D('spirit', Math.floor(T * 7) % 5 * 32, 0, 32, 32, p.x + 6, p.y - 34); c.globalAlpha = 1; }

    // Weather fills the screen but keeps step with the ground, so it does not wobble while panning
    const wrap = (v, n) => ((v % n) + n) % n;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const w = s.weather && !s.trial ? s.weather.k : ''; const n = still ? 26 : 80;
    if (/rain|typhoon|drizzle/.test(w)) { c.fillStyle = 'rgba(60,80,120,.22)'; if (w !== 'drizzle') c.fillRect(0, 0, VW, VH); const tilt = w === 'typhoon' ? 3 : .6; for (let i = 0; i < (w === 'drizzle' ? n / 3 : n * 1.5); i++) { const y = wrap(hash(i) * VH + (still ? 0 : T * 260) + oy, VH), x = wrap(hash(i + 200) * VW * 1.4 + (y - oy) * tilt + ox, VW + 20) - 10; R(x, y, 1, 6, '#d6f4ff'); if (tilt > 1) R(x + 1, y + 3, 2, 1, '#d6f4ff'); } }
    if (w === 'snow') { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 0, VW, VH); for (let i = 0; i < n * 1.3; i++) R(wrap(hash(i) * VW + Math.sin(T + i) * 8 + ox, VW), wrap(hash(i + 300) * VH + (still ? 0 : T * 28 * (1 + hash(i))) + oy, VH), 2, 2, '#ffffff'); }
    if (/wind|typhoon/.test(w) && !still) for (let i = 0; i < 14; i++) { const x = wrap(hash(i) * 500 + T * 330 + ox, VW + 160) - 80; R(x, wrap(hash(i + 50) * VH + oy, VH), 34, 1, 'rgba(255,255,255,.8)'); D('petal', Math.floor(T * 9 + i) % 6 * 12, 0, 12, 7, x + 20, wrap(hash(i + 20) * VH + Math.sin(T * 4 + i) * 8 + oy, VH)); }
    if (w === 'cloud' || w === 'rain') { for (let i = 0; i < 4; i++) { c.globalAlpha = .55; c.filter = 'brightness(.45)'; D('cloud', 0, 0, 80, 36, wrap(i * 90 + T * 9 + ox, VW + 90) - 80, wrap(i * 57 + oy, VH + 36) - 36); c.filter = 'none'; c.globalAlpha = 1; } }
    if (fog > 0) { fog -= dt; c.globalAlpha = Math.min(.85, fog); c.fillStyle = '#e9eef0'; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }

    if (boss) {
      c.translate(ox, oy); const at = focusOf(boss.k), left = clampX(at.x), top = clampY(at.y) - view.h / 2;
      const im = I['boss' + boss.k], count = [5, 6, 6, 5, 4][boss.k], bw = im.width / count, bh = im.height; boss.hurt -= dt; if (boss.leave) { boss.leave += dt; boss.y -= dt * 160; } else boss.y += (Math.min(16, view.h / 2 - bh * 1.5) - boss.y) * Math.min(1, dt * 2.5);
      if (!(boss.hurt > 0 && Math.floor(T * 16) % 2)) c.drawImage(im, Math.floor(T * 6) % count * bw, 0, bw, bh, Math.round(left - bw + (still ? 0 : Math.sin(T * 1.6) * 12)), Math.round(top + boss.y + (still ? 0 : Math.sin(T * 2.4) * 4)), bw * 2, bh * 2);
      if (boss.leave > 2) boss = null;
    }
  }
  window.World = { draw, onWord, arrive, trial, react, resize, drag, ready, look, focusOf };
})();
