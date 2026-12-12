import { mulberry32, shuffle, BLOCK_KINDS_W2, BLOCK_KINDS_W3 } from './quiz.js';
import { CHUNKS } from './chunks.js';

export const TILE = 16, ROWS = 17, GROUND = 14;
export const T = { EMPTY: 0, GRASS: 1, DIRT: 2, BRICK: 3, QBLOCK: 4, USED: 5, PIPE: 6, HARD: 7, PLAT: 8, BRIDGE: 9, TARGET: 10 };   // BRIDGE: a rainbow bridge tile (World 3: it fades away and returns); TARGET: a block that opens a secret door when a star hits it

const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const POOL_BASIC = [
  { kind: 'flower', w: 3 }, { kind: 'star', w: 2 },
  { kind: 'spring', w: 2 }, { kind: 'magnet', w: 1 }, { kind: 'hourglass', w: 1 },
];
const POOL_W1_LATE = [...POOL_BASIC, { kind: 'shield', w: 1 }, { kind: 'ninja', w: 1 }, { kind: 'fart_box', w: 1 }, { kind: 'hammer', w: 1 }];
const POOL_W2 = [
  { kind: 'flower', w: 2 }, { kind: 'star', w: 2 }, { kind: 'car_key', w: 2 },
  { kind: 'spring', w: 2 }, { kind: 'magnet', w: 2 }, { kind: 'hourglass', w: 2 },
  { kind: 'shield', w: 1 }, { kind: 'ninja', w: 2 }, { kind: 'fart_box', w: 1 }, { kind: 'hammer', w: 2 },
];

// World 3 (sky): no car (nothing to drive on), more springs and jetpacks
const POOL_W3 = [
  { kind: 'flower', w: 2 }, { kind: 'star', w: 2 }, { kind: 'spring', w: 3 }, { kind: 'magnet', w: 2 }, { kind: 'hourglass', w: 2 },
  { kind: 'shield', w: 2 }, { kind: 'ninja', w: 2 }, { kind: 'fart_box', w: 3 }, { kind: 'hammer', w: 1 },
];

// Three worlds of five levels each. Per-level layout profiles make each mission feel distinct.
export const LEVELS = [
  { id: 1, world: 1, num: 1, theme: 'bamboo', seed: 7, layoutId: 'meadow', targets: seq(1, 5), range: [1, 5], zero: false, time: 180, foes: ['oni'],
    segs: ['flat', 'blocks', 'gap', 'enemy', 'pipe', 'treetops', 'pyramid'], segWeights: { flat: 3, blocks: 2, gap: 1, enemy: 1, pipe: 1, treetops: 2, pyramid: 1 },
    blockPattern: 'wide', coinDensity: 0.9, challenge: ['trace', 'count', 'missing'],
    blockKinds: ['count', 'missing', 'bigger'],
    powerPool: [{ kind: 'flower', w: 4 }, { kind: 'spring', w: 1 }],
    name: { en: 'Bamboo Grove', es: 'Bosque de Bambú' } },
  { id: 2, world: 1, num: 2, theme: 'village', seed: 21, layoutId: 'lanes', targets: seq(6, 10), range: [6, 10], zero: false, time: 190, foes: ['oni', 'kappa'],
    segs: ['flat', 'enemy', 'blocks', 'gap', 'stairs', 'pipe', 'plateau', 'qtiers'], segWeights: { flat: 2, enemy: 2, blocks: 1, gap: 2, stairs: 2, pipe: 1, plateau: 3, qtiers: 2 },
    blockPattern: 'alt', coinDensity: 1.1, challenge: ['count', 'trace', 'missing'],
    powerPool: POOL_BASIC,
    name: { en: 'Pagoda Village', es: 'Aldea de las Pagodas' } },
  { id: 3, world: 1, num: 3, theme: 'fuji', seed: 33, layoutId: 'heights', targets: seq(1, 10), range: [1, 10], zero: true, time: 230, foes: ['oni', 'kappa', 'bat'],
    segs: ['platforms', 'flat', 'blocks', 'gap', 'enemy', 'stairs', 'pipe', 'coin_run', 'treetops', 'stepping', 'pyramid'], segWeights: { platforms: 3, gap: 1, blocks: 2, flat: 1, enemy: 2, stairs: 1, pipe: 1, coin_run: 2, treetops: 3, stepping: 2, pyramid: 2 },
    blockPattern: 'dense', coinDensity: 1.25, challenge: ['missing', 'trace', 'count', 'bigger'],
    blockKinds: ['count', 'missing', 'add', 'sub', 'bigger', 'after'],
    powerPool: POOL_W1_LATE,
    name: { en: 'Mount Fuji', es: 'Monte Fuji' } },
  { id: 4, world: 1, num: 4, theme: 'sakura', seed: 45, layoutId: 'pipes', targets: seq(11, 15), range: [11, 15], zero: false, time: 200, foes: ['kappa', 'bat', 'spike'],
    segs: ['flat', 'blocks', 'pipe', 'gap', 'enemy', 'platforms', 'stairs', 'tower', 'pipegarden', 'tunnel'], segWeights: { pipe: 2, blocks: 1, gap: 1, flat: 1, enemy: 2, platforms: 1, stairs: 1, tower: 2, pipegarden: 4, tunnel: 2 },
    blockPattern: 'pipe', coinDensity: 1.0, challenge: ['trace', 'missing', 'count', 'after'],
    blockKinds: ['missing', 'after', 'before', 'add', 'sub', 'count'],
    powerPool: POOL_W1_LATE,
    name: { en: 'Sakura Night', es: 'Noche de Sakura' } },
  { id: 5, world: 1, num: 5, theme: 'dojo', seed: 58, layoutId: 'arena', targets: seq(6, 15), range: [1, 15], zero: true, time: 240, foes: ['oni', 'kappa', 'bat', 'spike'], boss: 'chicken',
    segs: ['flat', 'platforms', 'enemy', 'blocks', 'gap', 'stairs', 'pipe', 'coin_run', 'plateau', 'tunnel', 'qtiers', 'pyramid'], segWeights: { enemy: 3, platforms: 2, gap: 1, blocks: 1, flat: 1, stairs: 1, pipe: 1, coin_run: 1, plateau: 3, tunnel: 2, qtiers: 2, pyramid: 2 },
    blockPattern: 'boss_route', coinDensity: 1.15, challenge: ['trace', 'count', 'missing', 'bigger', 'before', 'add', 'sub'],
    blockKinds: ['count', 'missing', 'add', 'sub', 'bigger', 'before', 'after'],
    powerPool: POOL_W1_LATE,
    name: { en: 'Ninja Castle', es: 'Castillo Ninja' } },
  { id: 6, world: 2, num: 1, theme: 'ember', seed: 67, layoutId: 'cave', targets: seq(16, 20), range: [16, 20], zero: false, time: 200, foes: ['ember', 'slime'], blockKinds: BLOCK_KINDS_W2,
    segs: ['flat', 'blocks', 'gap', 'enemy', 'pipe', 'tunnel', 'stepping'], segWeights: { flat: 1, blocks: 2, gap: 2, enemy: 2, pipe: 1, tunnel: 4, stepping: 3 },
    blockPattern: 'ember', coinDensity: 1.0, challenge: ['trace', 'missing', 'multi', 'after', 'add'],
    powerPool: POOL_W2,
    name: { en: 'Ember Cave', es: 'Cueva de Brasas' } },
  { id: 7, world: 2, num: 2, theme: 'magma', seed: 79, layoutId: 'bridge', targets: seq(21, 25), range: [16, 30], zero: false, time: 210, foes: ['ember', 'slime', 'skull'], blockKinds: BLOCK_KINDS_W2,
    segs: ['flat', 'enemy', 'platforms', 'blocks', 'gap', 'stairs', 'stepping', 'plateau'], segWeights: { platforms: 3, gap: 3, flat: 1, enemy: 2, blocks: 1, stairs: 1, stepping: 4, plateau: 2 },
    blockPattern: 'bridge', coinDensity: 0.85, challenge: ['trace', 'multi', 'between', 'order', 'sub'],
    powerPool: POOL_W2,
    name: { en: 'Magma Bridge', es: 'Puente de Magma' } },
  { id: 8, world: 2, num: 3, theme: 'obsidian', seed: 83, layoutId: 'tens', targets: [10, 20, 30, 40, 50], range: [10, 50], step: 10, zero: false, time: 210, foes: ['slime', 'skull', 'podo'], blockKinds: BLOCK_KINDS_W2,
    segs: ['platforms', 'flat', 'blocks', 'gap', 'enemy', 'pipe', 'coin_run', 'pipegarden', 'treetops', 'qtiers'], segWeights: { flat: 2, platforms: 1, blocks: 1, gap: 1, enemy: 2, pipe: 1, coin_run: 2, pipegarden: 3, treetops: 3, qtiers: 2 },
    blockPattern: 'step', coinDensity: 1.3, challenge: ['trace', 'multi', 'between', 'order', 'sum3'],
    powerPool: POOL_W2,
    name: { en: 'Tens Forest', es: 'Bosque de las Decenas' } },
  { id: 9, world: 2, num: 4, theme: 'volcano', seed: 97, layoutId: 'core', targets: seq(26, 35), range: [20, 40], zero: false, time: 250, foes: ['ember', 'skull', 'podo', 'slime'], blockKinds: BLOCK_KINDS_W2,
    segs: ['flat', 'platforms', 'blocks', 'gap', 'enemy', 'stairs', 'pipe', 'tower', 'pipegarden', 'tunnel', 'pyramid', 'stepping'], segWeights: { gap: 2, enemy: 3, platforms: 2, tower: 2, blocks: 1, flat: 1, stairs: 1, pipe: 1, pipegarden: 2, tunnel: 3, pyramid: 3, stepping: 2 },
    blockPattern: 'volcano', coinDensity: 1.1, challenge: ['trace', 'multi', 'order', 'between', 'missing', 'add', 'sub'],
    powerPool: POOL_W2,
    name: { en: 'Volcano Core', es: 'Corazón del Volcán' } },
  { id: 10, world: 2, num: 5, theme: 'inferno', seed: 113, layoutId: 'castle', targets: seq(41, 50), range: [16, 50], zero: false, time: 260, foes: ['ember', 'slime', 'skull', 'podo'], blockKinds: BLOCK_KINDS_W2, boss: 'fried',
    segs: ['flat', 'platforms', 'enemy', 'blocks', 'gap', 'stairs', 'pipe', 'coin_run', 'pyramid', 'tunnel', 'plateau', 'stepping', 'pipegarden'], segWeights: { enemy: 3, gap: 2, platforms: 2, blocks: 1, flat: 1, stairs: 1, pipe: 1, coin_run: 1, pyramid: 3, tunnel: 3, plateau: 3, stepping: 2, pipegarden: 2 },
    blockPattern: 'inferno', coinDensity: 1.2, challenge: ['trace', 'multi', 'between', 'order', 'bigger', 'sum3', 'add'],
    powerPool: POOL_W2,
    name: { en: 'Demon Castle', es: 'Castillo Demonio' } },
  // ---- World 3: the Sky Kingdom (51 to 100, counting by 5s and 10s, adding and subtracting inside 100) ----
  { id: 11, world: 3, num: 1, theme: 'cloud', seed: 131, layoutId: 'meadow3', targets: seq(51, 55), range: [51, 60], zero: false, time: 200, foes: ['puff', 'hawk'], blockKinds: BLOCK_KINDS_W3, within: 100, sky: true,
    segs: ['flat', 'blocks', 'enemy', 'islands', 'cloudsteps', 'treetops'], segWeights: { flat: 1, blocks: 2, enemy: 1, islands: 4, cloudsteps: 4, treetops: 1 }, secret: true,
    blockPattern: 'wide', coinDensity: 1.0, challenge: ['trace', 'missing', 'after', 'bigger'],
    powerPool: POOL_W3,
    name: { en: 'Cloud Meadow', es: 'Prado de Nubes' } },
  { id: 12, world: 3, num: 2, theme: 'rainbow', seed: 149, layoutId: 'fives', targets: [55, 60, 65, 70, 75], range: [50, 80], step: 5, zero: false, time: 210, foes: ['puff', 'hawk'], blockKinds: BLOCK_KINDS_W3, within: 100, sky: true,
    segs: ['flat', 'blocks', 'enemy', 'skybridge', 'rainbow', 'islands', 'cloudsteps', 'gates'], segWeights: { flat: 1, blocks: 2, enemy: 1, skybridge: 2, rainbow: 2, islands: 2, cloudsteps: 2, gates: 3 }, secret: true,
    blockPattern: 'alt', coinDensity: 1.1, challenge: ['trace', 'missing', 'between', 'order', 'add'],
    powerPool: POOL_W3,
    name: { en: 'Rainbow Bridge', es: 'Puente Arcoíris' } },
  { id: 13, world: 3, num: 3, theme: 'windy', seed: 163, layoutId: 'tens3', targets: [60, 70, 80, 90, 100], range: [10, 100], step: 10, zero: false, time: 220, foes: ['puff', 'hawk', 'zap'], blockKinds: BLOCK_KINDS_W3, within: 100, sky: true,
    segs: ['flat', 'blocks', 'enemy', 'skybridge', 'cloudtower', 'islands', 'coin_run', 'treetops', 'gates'], segWeights: { flat: 1, blocks: 1, enemy: 2, skybridge: 2, cloudtower: 3, islands: 2, coin_run: 1, treetops: 2, gates: 3 }, secret: true,
    blockPattern: 'step', coinDensity: 1.2, challenge: ['trace', 'multi', 'between', 'order', 'add'],
    powerPool: POOL_W3,
    name: { en: 'Wind Canyon', es: 'Cañón del Viento' } },
  { id: 14, world: 3, num: 4, theme: 'thunder', seed: 179, layoutId: 'peaks', targets: seq(76, 85), range: [51, 90], zero: false, time: 250, foes: ['puff', 'hawk', 'zap'], blockKinds: BLOCK_KINDS_W3, within: 100, sky: true,
    segs: ['flat', 'blocks', 'enemy', 'islands', 'cloudsteps', 'skybridge', 'cloudtower', 'rainbow', 'tunnel', 'pyramid', 'gates'], segWeights: { flat: 1, blocks: 1, enemy: 3, islands: 3, cloudsteps: 3, skybridge: 3, cloudtower: 3, rainbow: 2, tunnel: 1, pyramid: 1, gates: 4 }, secret: true,
    blockPattern: 'dense', coinDensity: 1.1, challenge: ['trace', 'multi', 'between', 'order', 'add', 'sub'],
    powerPool: POOL_W3,
    name: { en: 'Thunder Peaks', es: 'Picos del Trueno' } },
  { id: 15, world: 3, num: 5, theme: 'citadel', seed: 197, layoutId: 'storm', targets: seq(91, 100), range: [51, 100], zero: false, time: 260, foes: ['puff', 'hawk', 'zap'], blockKinds: BLOCK_KINDS_W3, within: 100, sky: true, boss: 'storm',
    segs: ['flat', 'blocks', 'enemy', 'islands', 'cloudsteps', 'skybridge', 'cloudtower', 'rainbow', 'coin_run', 'plateau', 'gates'], segWeights: { flat: 1, blocks: 1, enemy: 3, islands: 3, cloudsteps: 3, skybridge: 3, cloudtower: 3, rainbow: 3, coin_run: 1, plateau: 2, gates: 5 }, secret: true,
    blockPattern: 'inferno', coinDensity: 1.2, challenge: ['trace', 'multi', 'between', 'order', 'bigger', 'add', 'sub'],
    powerPool: POOL_W3,
    name: { en: 'Storm Citadel', es: 'Ciudadela de la Tormenta' } },
];
export const LEVELS_PER_WORLD = 5;
export const worldLevels = w => LEVELS.filter(l => l.world === w);

const PITS = new Set(['gap', 'platforms', 'stepping']);
export const CHUNK_SEGS = Object.keys(CHUNKS);   // segment types stamped from chunks.js (Mario-inspired layouts)
export const FLY = new Set(['bat', 'skull', 'hawk']);
export const NOSTOMP = new Set(['spike', 'podo', 'zap']);
const FOE = {
  oni: { w: 12, h: 14, vx: 0.4 }, kappa: { w: 12, h: 13, vx: 0.5 }, bat: { w: 14, h: 10, vx: 0.6 }, spike: { w: 12, h: 12, vx: 0.75 },
  ember: { w: 12, h: 14, vx: 0.5 }, slime: { w: 13, h: 12, vx: 0.4 }, skull: { w: 14, h: 12, vx: 0.65 }, podo: { w: 11, h: 13, vx: 0 },
  puff: { w: 13, h: 12, vx: 0.45 }, hawk: { w: 15, h: 11, vx: 0.7 }, zap: { w: 12, h: 12, vx: 0.8 },   // sky: storm puff, hawk, spark ball
};

function weightedSegOrder(rnd, spec, nSeg) {
  const weights = spec.segWeights;
  const bag = [];
  if (weights) {
    for (const s of spec.segs) for (let i = 0; i < (weights[s] || 1); i++) bag.push(s);
    const order = [];
    const pool = bag.slice();
    while (order.length < nSeg && pool.length) {
      const i = Math.floor(rnd() * pool.length);
      order.push(pool[i]);
      pool.splice(i, 1);
    }
    while (order.length < nSeg) order.push(spec.segs[Math.floor(rnd() * spec.segs.length)]);
    return order;
  }
  const order = [];
  while (order.length < nSeg) order.push(...shuffle(rnd, spec.segs));
  order.length = nSeg;
  return order;
}

function blockPat(spec) {
  const p = spec.blockPattern || 'wide';
  if (p === 'alt') return [T.BRICK, T.QBLOCK, T.BRICK, T.BRICK, T.QBLOCK];
  if (p === 'dense') return [T.QBLOCK, T.BRICK, T.QBLOCK, T.BRICK, T.QBLOCK];
  if (p === 'pipe') return [T.BRICK, T.BRICK, T.QBLOCK, T.BRICK, T.QBLOCK];
  if (p === 'step' || p === 'bridge') return [T.QBLOCK, T.QBLOCK, T.BRICK, T.QBLOCK, T.BRICK];
  return [T.BRICK, T.QBLOCK, T.BRICK, T.QBLOCK, T.BRICK];
}

export const ARENA_COLS = 20;
export function buildBossArena(cols = ARENA_COLS) {
  cols = Math.max(ARENA_COLS, cols);
  const grid = Array.from({ length: ROWS }, () => new Uint8Array(cols)), off = (cols - ARENA_COLS) >> 1;
  for (let x = 0; x < cols; x++) { grid[GROUND][x] = T.GRASS; for (let y = GROUND + 1; y < ROWS; y++) grid[y][x] = T.DIRT; }
  for (const x of [5, 6, 7, 12, 13, 14]) grid[11][x + off] = T.PLAT;
  return { cols, grid, bubbles: [], qblocks: [], enemies: [], coins: [], checkpoints: [], flagX: cols * TILE + 400, castleX: cols * TILE + 400 };
}

export function pickFromPool(pool, rnd) {
  let tot = 0; for (const e of pool) tot += e.w;
  let r = rnd() * tot;
  for (const e of pool) { r -= e.w; if (r <= 0) return e.kind; }
  return pool[0].kind;
}

export function buildLevel(spec, runSeed = spec.seed) {
  const rnd = mulberry32(spec.seed);
  const rnd2 = mulberry32((runSeed * 2654435761 + 12345) >>> 0);
  const nSeg = spec.targets.length;
  const maxCols = 48 + nSeg * 30;
  const grid = Array.from({ length: ROWS }, () => new Uint8Array(maxCols));
  const bubbles = [], qblocks = [], enemies = [], coins = [], checkpoints = [], bridges = [], segInfo = [];
  const Y = GROUND * TILE;
  const cdens = spec.coinDensity ?? 1;
  const set = (x, y, t) => { if (x >= 0 && x < maxCols && y >= 0 && y < ROWS) grid[y][x] = t; };
  const ground = (x0, x1) => { for (let x = x0; x < x1; x++) { set(x, GROUND, T.GRASS); for (let y = GROUND + 1; y < ROWS; y++) set(x, y, T.DIRT); } };
  const decoyFor = n => {
    const pool = [];
    for (let v = spec.range[0]; v <= spec.range[1]; v += spec.step || 1) if (v !== n) pool.push(v);
    rnd();
    return pool[Math.floor(rnd2() * pool.length)];
  };
  const pair = (n, a, b, routeA = false, routeB = false) => {
    rnd();
    const flip = rnd2() < 0.5;
    const pa = flip ? b : a, pb = flip ? a : b, decoyOnRoute = flip ? routeA : routeB;
    bubbles.push({ n, x: pa[0], y: pa[1], decoy: false }, { n: decoyFor(n), x: pb[0], y: pb[1] - (decoyOnRoute ? 42 : 0), decoy: true });
  };
  const coinRow = (x, y, k) => { const n = Math.max(1, Math.round(k * cdens)); for (let i = 0; i < n; i++) coins.push({ x: x + i * 14, y, got: false }); };
  const foe = (type, x, minX, maxX, yy) => {
    const B = FOE[type], y = yy ?? (FLY.has(type) ? Y - 58 : type === 'podo' ? Y + 30 : Y - B.h);
    enemies.push({ type, x, y, baseY: y, w: B.w, h: B.h, vx: B.vx, vy: 0, minX, maxX, alive: true, sq: 0, t: 0, air: false });
  };
  const groundFoes = spec.foes.filter(f => f !== 'podo'), hasPodo = spec.foes.includes('podo');
  const flyFoe = spec.foes.find(f => FLY.has(f)) || 'bat';
  const pickFoe = () => groundFoes[Math.floor(rnd() * groundFoes.length)];

  // Stamps one layout chunk (chunks.js, VGLC-style ASCII) at column c0 and returns its width.
  // Rows are bottom-aligned on GROUND. All layout choices use `rnd` (the level's own seed), so the layout stays the same every run.
  const walkers = groundFoes.filter(f => !FLY.has(f)), placed = [];
  const stamp = (kind, c0, n) => {
    const variants = CHUNKS[kind], ch = variants[variants.length > 1 ? Math.floor(rnd() * variants.length) : 0];
    const rows = ch.rows, H = rows.length, W = rows[0].length, top = GROUND - (H - 1);
    placed.push({ kind, variant: variants.indexOf(ch), x0: c0, w: W });
    if (ch.checkpoint) checkpoints.push((c0 + 1) * TILE);
    const marks = {}, walk = [], fly = [];
    for (let i = 0; i < H; i++) for (let x = 0; x < W; x++) {
      const k = rows[i][x], gx = c0 + x, gy = top + i;
      if (k === 'X') { if (i === H - 1) { set(gx, GROUND, T.GRASS); for (let y = GROUND + 1; y < ROWS; y++) set(gx, y, T.DIRT); } else set(gx, gy, T.HARD); }
      else if (k === 'S') set(gx, gy, T.BRICK);
      else if (k === '?') { set(gx, gy, T.QBLOCK); qblocks.push({ tx: gx, ty: gy }); }
      else if ('<>[]'.includes(k)) set(gx, gy, T.PIPE);
      else if (k === 'P') set(gx, gy, T.PLAT);
      else if (k === 'R') set(gx, gy, T.BRIDGE);
      else if (k === 'o') coins.push({ x: gx * TILE + 8, y: gy * TILE + 6, got: false });
      else if (k === 'A' || k === 'B') marks[k] = [gx * TILE + 8, gy * TILE + 2];
      else if (k === 'E') walk.push([gx, gy]);
      else if (k === 'F') fly.push([gx, gy]);
    }
    for (let i = 0; i < H; i++) for (let x = 0; x < W; x++) {   // every run of R tiles is one rainbow bridge that opens and closes as a whole
      if (rows[i][x] !== 'R' || (x > 0 && rows[i][x - 1] === 'R')) continue;
      let e = x; while (e + 1 < W && rows[i][e + 1] === 'R') e++;
      bridges.push({ x0: c0 + x, x1: c0 + e, row: top + i });
    }
    pair(n, marks.A, marks.B, ch.route ? ch.route[0] : false, ch.route ? ch.route[1] : false);
    for (const [gx, gy] of walk) {   // a walker patrols up to 3 tiles each way along the floor it stands on
      const t = walkers[Math.floor(rnd() * walkers.length)], B = FOE[t], floor = gy + 1;
      const free = x => x >= c0 && x < c0 + W && !grid[gy][x] && grid[floor][x] !== 0;
      let lo = gx, hi = gx;
      while (lo - 1 >= gx - 3 && free(lo - 1)) lo--;
      while (hi + 1 <= gx + 3 && free(hi + 1)) hi++;
      foe(t, gx * TILE + 2, lo * TILE, Math.max(lo * TILE + 2, (hi + 1) * TILE - B.w), floor * TILE - B.h);
    }
    for (const [gx, gy] of fly) foe(flyFoe, gx * TILE, Math.max((c0 + 1) * TILE, (gx - 4) * TILE), Math.min((c0 + W - 1) * TILE, (gx + 4) * TILE), gy * TILE);
    return W;
  };

  const order = weightedSegOrder(rnd, spec, nSeg);
  if (!order.includes('blocks') && nSeg > 1) order[1 + Math.floor(rnd() * (nSeg - 1))] = 'blocks';
  if (spec.segs.includes('gates') && !order.includes('gates') && nSeg > 2) {   // a World 3 level that has rainbow gates always has at least one
    const free = []; for (let i = 1; i < nSeg; i++) if (order[i] !== 'blocks') free.push(i);
    order[free[Math.floor(rnd() * free.length)]] = 'gates';
  }

  ground(0, 14);
  let c = 14, prev = 'start';
  const pat = blockPat(spec);
  for (let i = 0; i < nSeg; i++) {
    const n = spec.targets[i];
    let type = order[i];
    if (i === 0) type = 'flat';
    if (type === prev || (PITS.has(type) && PITS.has(prev))) type = type === 'blocks' ? 'blocks' : 'flat';
    if (type === 'blocks' && prev === 'blocks') type = 'flat';
    if (i % 3 === 2) checkpoints.push((c + 1) * TILE);
    segInfo.push({ type, c0: c });
    switch (type) {
      case 'flat': {
        const len = 11 + Math.floor(rnd() * 3);
        ground(c, c + len);
        pair(n, [(c + 3) * TILE + 8, Y - 30], [(c + len - 3) * TILE + 8, Y - 50]);
        coinRow((c + 6) * TILE, Y - 14, 3);
        if (i > 0 && rnd() < 0.55) { const t = pickFoe(); if (FLY.has(t)) foe(t, (c + 6) * TILE, (c + 4) * TILE, (c + len - 4) * TILE); else foe(t, (c + 6.5) * TILE, (c + 5) * TILE, (c + len - 5) * TILE); }
        c += len; break;
      }
      case 'blocks': {
        ground(c, c + 14);
        pat.forEach((t, k) => { set(c + 4 + k, 10, t); if (t === T.QBLOCK) qblocks.push({ tx: c + 4 + k, ty: 10 }); });
        pair(n, [(c + 2) * TILE + 8, Y - 30], [(c + 11) * TILE + 8, Y - 30]);
        c += 14; break;
      }
      case 'gap': {
        const w = spec.layoutId === 'bridge' ? 3 + (rnd() < 0.4 ? 1 : 0) : 2 + (rnd() < 0.5 ? 0 : 1);
        ground(c, c + 3);
        ground(c + 3 + w, c + 3 + w + 5);
        pair(n, [(c + 3) * TILE + (w * TILE) / 2, Y - 46], [(c + 3 + w + 3) * TILE + 8, Y - 30], true, false);
        if (hasPodo && rnd() < 0.7) foe('podo', (c + 3) * TILE + (w * TILE) / 2 - 5, 0, 99999);
        coinRow((c + 3 + w + 1) * TILE, Y - 14, 2);
        c += 3 + w + 5; break;
      }
      case 'platforms': {
        ground(c, c + 3);
        const platH = spec.layoutId === 'heights' ? 11 : 12;
        for (let k = 0; k < 3; k++) { set(c + 4 + k, platH, T.PLAT); set(c + 8 + k, platH, T.PLAT); }
        for (const px of [6, 10]) { set(c + px, GROUND, T.GRASS); set(c + px, GROUND + 1, T.DIRT); }
        ground(c + 12, c + 17);
        pair(n, [(c + 5) * TILE + 8, platH * TILE - 30], [(c + 9) * TILE + 8, platH * TILE - 46], false, true);
        if (hasPodo && rnd() < 0.7) foe('podo', (c + 7) * TILE + 3, 0, 99999);
        c += 17; break;
      }
      case 'pipe': {
        ground(c, c + 13);
        const pipeX = spec.blockPattern === 'pipe' ? 6 : 5;
        for (let k = 0; k < 2; k++) { set(c + pipeX + k, 12, T.PIPE); set(c + pipeX + k, 13, T.PIPE); }
        pair(n, [(c + 3) * TILE + 8, Y - 30], [(c + pipeX + 3) * TILE + 8, 12 * TILE - 34], false, true);
        c += 13; break;
      }
      case 'stairs': {
        ground(c, c + 15);
        for (let k = 0; k < 2; k++) {
          set(c + 4 + k, 13, T.HARD);
          set(c + 6 + k, 13, T.HARD); set(c + 6 + k, 12, T.HARD);
          set(c + 8 + k, 13, T.HARD);
        }
        pair(n, [(c + 7) * TILE, 12 * TILE - 34], [(c + 12) * TILE + 8, Y - 30], true, false);
        c += 15; break;
      }
      case 'enemy': {
        ground(c, c + 15);
        const count = 1 + (spec.num >= 2 ? 1 : 0) + (spec.num >= 4 ? 1 : 0);
        const slots = [[(c + 6) * TILE, (c + 4) * TILE, (c + 8) * TILE], [(c + 10) * TILE, (c + 9) * TILE, (c + 12) * TILE], [(c + 7) * TILE, (c + 3) * TILE, (c + 12) * TILE]];
        for (let k = 0; k < count; k++) { const t = k === 2 ? flyFoe : pickFoe(), [x, a, b] = slots[k]; foe(t, x, a, b); }
        pair(n, [(c + 2) * TILE + 8, Y - 30], [(c + 13) * TILE + 8, Y - 30]);
        c += 15; break;
      }
      case 'coin_run': {
        const len = 13;
        ground(c, c + len);
        for (let k = 0; k < 6; k++) coins.push({ x: (c + 3 + k * 2) * TILE, y: Y - 22 - (k % 2) * 10, got: false });
        pair(n, [(c + 2) * TILE + 8, Y - 30], [(c + len - 2) * TILE + 8, Y - 44]);
        if (rnd() < 0.45) foe(pickFoe(), (c + 7) * TILE, (c + 4) * TILE, (c + len - 4) * TILE);
        c += len; break;
      }
      case 'tower': {
        ground(c, c + 12);
        for (let h = 0; h < 3; h++) { set(c + 6, 13 - h, T.BRICK); set(c + 7, 13 - h, T.BRICK); if (h === 1) { set(c + 6, 8, T.QBLOCK); qblocks.push({ tx: c + 6, ty: 8 }); } }   // 2 tiles of headroom above the bricks: the pig is 17px tall
        pair(n, [(c + 3) * TILE + 8, Y - 30], [(c + 9) * TILE + 8, 10 * TILE - 34], false, true);
        coinRow((c + 9) * TILE, Y - 14, 4);
        c += 12; break;
      }
      default:   // every other segment type is a layout chunk from chunks.js (pipegarden, stepping, treetops ... and the World 3 sky chunks)
        c += stamp(type, c, n); break;
    }
    prev = type;
  }
  ground(c, c + 18);
  while (enemies.length < 2) foe(groundFoes[enemies.length % groundFoes.length], (c + 3.5 + enemies.length) * TILE, (c + 1) * TILE, (c + 8) * TILE);
  const flagX = (c + 8) * TILE, castleX = (c + 12) * TILE, cols = c + 18;
  // A secret: in the first "blocks" stretch a target block waits at the end (hit it with a shuriken star and a rainbow-slide door appears),
  // and the last ? block of that stretch always holds the shuriken flower, so the secret can always be opened.
  let secret = null;
  if (spec.secret) {
    const seg = segInfo.find(s => s.type === 'blocks');
    if (seg) {
      const q = qblocks.filter(b => b.ty === 10 && b.tx >= seg.c0 + 4 && b.tx <= seg.c0 + 8).sort((a, b) => b.tx - a.tx)[0];
      if (q) { q.kind = 'flower'; set(seg.c0 + 12, GROUND - 1, T.TARGET); secret = { tx: seg.c0 + 12, ty: GROUND - 1, flowerAt: q.tx }; }
    }
  }
  return { cols, grid: grid.map(r => r.slice(0, cols)), bubbles, qblocks, enemies, coins, checkpoints, flagX, castleX, spec, chunks: placed, bridges, secret };
}

// The secret rainbow slide: a long rolling rainbow (gentle hills, flat under each group) with evil groups of dots (Kumon style) that
// must be counted. There are no tiles: the pig rides the curve `surf(x)` (the y of the top of the rainbow). Seeded like buildLevel.
export function buildSlide(spec, runSeed = 1) {
  const rnd = mulberry32((runSeed * 2246822519 + spec.id * 977) >>> 0), cols = 170, B = GROUND * TILE - 40;
  const grid = Array.from({ length: ROWS }, () => new Uint8Array(cols));
  const groups = 3 + (spec.num >= 3 ? 1 : 0) + (spec.num >= 5 ? 1 : 0), top = Math.min(20, 8 + 3 * spec.num);
  const enemies = [], coins = [], anchors = [{ x: 0, y: B }, { x: 6 * TILE, y: B }], place = [];
  for (let i = 0; i < groups; i++) {
    const t = groups === 1 ? 1 : i / (groups - 1), lo = 2 + Math.round(t * (top - 8)), hi = Math.min(top, lo + 5);
    const n = lo + Math.floor(rnd() * (hi - lo + 1)), per = Math.min(5, n), rows = Math.ceil(n / 5), w = per * 11, h = rows * 11;
    const tx = 30 + i * 26 + Math.floor(rnd() * 4), x = tx * TILE, cx = x + w / 2, yi = B + Math.round((rnd() * 2 - 1) * 16), ym = B + Math.round((rnd() * 2 - 1) * 24);
    anchors.push({ x: cx - (w / 2 + 24), y: yi }, { x: cx + (w / 2 + 24), y: yi }, { x: cx + 13 * TILE, y: ym });   // flat under the group, then a hill or a dip on the way to the next
    place.push({ n, w, h, x, yi, t: Math.floor(rnd() * 60) });
  }
  anchors.push({ x: cols * TILE, y: B });
  const surf = x => {   // the top of the rainbow at world x (cosine-eased between the anchors)
    if (x <= anchors[0].x) return anchors[0].y;
    for (let i = 1; i < anchors.length; i++) if (x <= anchors[i].x) { const a = anchors[i - 1], b = anchors[i], u = (x - a.x) / (b.x - a.x); return a.y + (b.y - a.y) * (1 - Math.cos(u * Math.PI)) / 2; }
    return anchors[anchors.length - 1].y;
  };
  for (const g of place) enemies.push({ type: 'dots', n: g.n, x: g.x, y: g.yi - g.h, baseY: g.yi - g.h, w: g.w, h: g.h, vx: 0, vy: 0, minX: g.x, maxX: g.x, alive: true, nice: false, cd: 0, sq: 0, t: g.t, air: false });
  // coins ride the rainbow between the groups (none over a group: nobody should feel they have to hop over the dots)
  for (let x = 8; x < cols - 14; x += 3) if (!enemies.some(e => Math.abs(x * TILE + 4 - (e.x + e.w / 2)) < e.w / 2 + 56)) coins.push({ x: x * TILE, y: Math.round(surf(x * TILE)) - 14, got: false });
  return { cols, grid, bubbles: [], qblocks: [], enemies, coins, checkpoints: [], flagX: (cols - 10) * TILE, castleX: (cols - 6) * TILE, spec, chunks: [], bridges: [], secret: null, surf };
}