import { mulberry32, shuffle, BLOCK_KINDS_W2 } from './quiz.js';

export const TILE = 16, ROWS = 17, GROUND = 14;
export const T = { EMPTY: 0, GRASS: 1, DIRT: 2, BRICK: 3, QBLOCK: 4, USED: 5, PIPE: 6, HARD: 7, PLAT: 8 };

const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Two worlds of five levels each. `num` is the level number inside its world; the last level of each world ends with a boss.
export const LEVELS = [
  { id: 1, world: 1, num: 1, theme: 'bamboo', seed: 7, targets: seq(1, 5), range: [1, 5], zero: false, time: 120, foes: ['oni'],
    segs: ['flat', 'blocks', 'gap', 'enemy', 'pipe'], challenge: ['trace', 'count', 'missing'],
    name: { en: 'Bamboo Grove', es: 'Bosque de Bambú' } },
  { id: 2, world: 1, num: 2, theme: 'village', seed: 21, targets: seq(6, 10), range: [6, 10], zero: false, time: 130, foes: ['oni', 'kappa'],
    segs: ['flat', 'enemy', 'blocks', 'gap', 'stairs', 'pipe'], challenge: ['count', 'trace', 'missing'],
    name: { en: 'Pagoda Village', es: 'Aldea de las Pagodas' } },
  { id: 3, world: 1, num: 3, theme: 'fuji', seed: 33, targets: seq(1, 10), range: [1, 10], zero: true, time: 170, foes: ['oni', 'kappa', 'bat'],
    segs: ['platforms', 'flat', 'blocks', 'gap', 'enemy', 'stairs', 'pipe'], challenge: ['missing', 'trace', 'count', 'bigger'],
    name: { en: 'Mount Fuji', es: 'Monte Fuji' } },
  { id: 4, world: 1, num: 4, theme: 'sakura', seed: 45, targets: seq(11, 15), range: [11, 15], zero: false, time: 140, foes: ['kappa', 'bat', 'spike'],
    segs: ['flat', 'blocks', 'pipe', 'gap', 'enemy', 'platforms', 'stairs'], challenge: ['trace', 'missing', 'count', 'after'],
    name: { en: 'Sakura Night', es: 'Noche de Sakura' } },
  { id: 5, world: 1, num: 5, theme: 'dojo', seed: 58, targets: seq(6, 15), range: [1, 15], zero: true, time: 180, foes: ['oni', 'kappa', 'bat', 'spike'], boss: 'chicken',
    segs: ['flat', 'platforms', 'enemy', 'blocks', 'gap', 'stairs', 'pipe'], challenge: ['trace', 'count', 'missing', 'bigger', 'before'],
    name: { en: 'Ninja Castle', es: 'Castillo Ninja' } },
  // ---- World 2: the Lava Realm (numbers 16 to 50, harder patterns) ----
  { id: 6, world: 2, num: 1, theme: 'ember', seed: 67, targets: seq(16, 20), range: [16, 20], zero: false, time: 140, foes: ['ember', 'slime'], blockKinds: BLOCK_KINDS_W2,
    segs: ['flat', 'blocks', 'gap', 'enemy', 'pipe'], challenge: ['trace', 'missing', 'multi', 'after'],
    name: { en: 'Ember Cave', es: 'Cueva de Brasas' } },
  { id: 7, world: 2, num: 2, theme: 'magma', seed: 79, targets: seq(21, 25), range: [16, 30], zero: false, time: 150, foes: ['ember', 'slime', 'skull'], blockKinds: BLOCK_KINDS_W2,
    segs: ['flat', 'enemy', 'platforms', 'blocks', 'gap', 'stairs'], challenge: ['trace', 'multi', 'between', 'order'],
    name: { en: 'Magma Bridge', es: 'Puente de Magma' } },
  { id: 8, world: 2, num: 3, theme: 'obsidian', seed: 83, targets: [10, 20, 30, 40, 50], range: [10, 50], step: 10, zero: false, time: 150, foes: ['slime', 'skull', 'podo'], blockKinds: BLOCK_KINDS_W2,
    segs: ['platforms', 'flat', 'blocks', 'gap', 'enemy', 'pipe'], challenge: ['trace', 'multi', 'between', 'order'],
    name: { en: 'Tens Forest', es: 'Bosque de las Decenas' } },
  { id: 9, world: 2, num: 4, theme: 'volcano', seed: 97, targets: seq(26, 35), range: [20, 40], zero: false, time: 190, foes: ['ember', 'skull', 'podo', 'slime'], blockKinds: BLOCK_KINDS_W2,
    segs: ['flat', 'platforms', 'blocks', 'gap', 'enemy', 'stairs', 'pipe'], challenge: ['trace', 'multi', 'order', 'between', 'missing'],
    name: { en: 'Volcano Core', es: 'Corazón del Volcán' } },
  { id: 10, world: 2, num: 5, theme: 'inferno', seed: 113, targets: seq(41, 50), range: [16, 50], zero: false, time: 200, foes: ['ember', 'slime', 'skull', 'podo'], blockKinds: BLOCK_KINDS_W2, boss: 'fried',
    segs: ['flat', 'platforms', 'enemy', 'blocks', 'gap', 'stairs', 'pipe'], challenge: ['trace', 'multi', 'between', 'order', 'bigger'],
    name: { en: 'Demon Castle', es: 'Castillo Demonio' } },
];
export const LEVELS_PER_WORLD = 5;
export const worldLevels = w => LEVELS.filter(l => l.world === w);

const PITS = new Set(['gap', 'platforms']);
// flying enemies bob in the air; NOSTOMP ones hurt when jumped on (spiky or fiery)
export const FLY = new Set(['bat', 'skull']);
export const NOSTOMP = new Set(['spike', 'podo']);
const FOE = {
  oni: { w: 12, h: 14, vx: 0.4 }, kappa: { w: 12, h: 13, vx: 0.5 }, bat: { w: 14, h: 10, vx: 0.6 }, spike: { w: 12, h: 12, vx: 0.75 },
  ember: { w: 12, h: 14, vx: 0.5 }, slime: { w: 13, h: 12, vx: 0.4 }, skull: { w: 14, h: 12, vx: 0.65 }, podo: { w: 11, h: 13, vx: 0 },
};

// The boss arena: one screen wide (20 tiles; wider on wide screens so it still fills the whole display),
// flat ground, two small platforms to hop on. Extra width is shared evenly by both sides of the platforms.
export const ARENA_COLS = 20;
export function buildBossArena(cols = ARENA_COLS) {
  cols = Math.max(ARENA_COLS, cols);
  const grid = Array.from({ length: ROWS }, () => new Uint8Array(cols)), off = (cols - ARENA_COLS) >> 1;
  for (let x = 0; x < cols; x++) { grid[GROUND][x] = T.GRASS; for (let y = GROUND + 1; y < ROWS; y++) grid[y][x] = T.DIRT; }
  for (const x of [5, 6, 7, 12, 13, 14]) grid[11][x + off] = T.PLAT;
  return { cols, grid, bubbles: [], qblocks: [], enemies: [], coins: [], checkpoints: [], flagX: cols * TILE + 400, castleX: cols * TILE + 400 };
}

// `runSeed` varies only the wrong-answer decoys and which side the right number is on; the layout stays fixed per level
export function buildLevel(spec, runSeed = spec.seed) {
  const rnd = mulberry32(spec.seed);
  const rnd2 = mulberry32((runSeed * 2654435761 + 12345) >>> 0);
  const nSeg = spec.targets.length;
  const maxCols = 48 + nSeg * 20;
  const grid = Array.from({ length: ROWS }, () => new Uint8Array(maxCols));
  const bubbles = [], qblocks = [], enemies = [], coins = [], checkpoints = [];
  const Y = GROUND * TILE;
  const set = (x, y, t) => { if (x >= 0 && x < maxCols && y >= 0 && y < ROWS) grid[y][x] = t; };
  const ground = (x0, x1) => { for (let x = x0; x < x1; x++) { set(x, GROUND, T.GRASS); for (let y = GROUND + 1; y < ROWS; y++) set(x, y, T.DIRT); } };
  const decoyFor = n => {
    const pool = [];
    for (let v = spec.range[0]; v <= spec.range[1]; v += spec.step || 1) if (v !== n) pool.push(v);
    rnd(); // keep the layout sequence identical to before
    return pool[Math.floor(rnd2() * pool.length)];
  };
  // routeA / routeB: that spot is on the jump path you are forced to take (over a hole, onto a pipe...).
  // A wrong number is never left there: it floats higher, out of the jump arc, so you can always avoid it.
  const pair = (n, a, b, routeA = false, routeB = false) => {
    rnd(); // keep the layout sequence identical to before
    const flip = rnd2() < 0.5;
    const pa = flip ? b : a, pb = flip ? a : b, decoyOnRoute = flip ? routeA : routeB;
    bubbles.push({ n, x: pa[0], y: pa[1], decoy: false }, { n: decoyFor(n), x: pb[0], y: pb[1] - (decoyOnRoute ? 42 : 0), decoy: true });
  };
  const coinRow = (x, y, k) => { for (let i = 0; i < k; i++) coins.push({ x: x + i * 14, y, got: false }); };
  const foe = (type, x, minX, maxX) => {
    const B = FOE[type], y = FLY.has(type) ? Y - 58 : type === 'podo' ? Y + 30 : Y - B.h;
    enemies.push({ type, x, y, baseY: y, w: B.w, h: B.h, vx: B.vx, vy: 0, minX, maxX, alive: true, sq: 0, t: 0, air: false });
  };
  const groundFoes = spec.foes.filter(f => f !== 'podo'), hasPodo = spec.foes.includes('podo'); // fire bubbles only live in the lava pits
  const flyFoe = spec.foes.find(f => FLY.has(f)) || 'bat';
  const pickFoe = () => groundFoes[Math.floor(rnd() * groundFoes.length)];

  // segment order: shuffled cycles of the level's segment list (a '? blocks' stretch is always included)
  const order = [];
  while (order.length < nSeg) order.push(...shuffle(rnd, spec.segs));
  order.length = nSeg;
  if (!order.includes('blocks') && nSeg > 1) order[1 + Math.floor(rnd() * (nSeg - 1))] = 'blocks';

  ground(0, 14);
  let c = 14, prev = 'start';
  for (let i = 0; i < nSeg; i++) {
    const n = spec.targets[i];
    let type = order[i];
    if (i === 0) type = 'flat';
    if (type === prev || (PITS.has(type) && PITS.has(prev))) type = type === 'blocks' ? 'blocks' : 'flat';
    if (type === 'blocks' && prev === 'blocks') type = 'flat';
    if (i % 3 === 2) checkpoints.push((c + 1) * TILE);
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
        const pat = [T.BRICK, T.QBLOCK, T.BRICK, T.QBLOCK, T.BRICK];
        pat.forEach((t, k) => { set(c + 4 + k, 10, t); if (t === T.QBLOCK) qblocks.push({ tx: c + 4 + k, ty: 10 }); });
        pair(n, [(c + 2) * TILE + 8, Y - 30], [(c + 11) * TILE + 8, Y - 30]);
        c += 14; break;
      }
      case 'gap': {
        const w = 2 + (rnd() < 0.5 ? 0 : 1);
        ground(c, c + 3);
        ground(c + 3 + w, c + 3 + w + 5);
        pair(n, [(c + 3) * TILE + (w * TILE) / 2, Y - 46], [(c + 3 + w + 3) * TILE + 8, Y - 30], true, false);
        if (hasPodo && rnd() < 0.7) foe('podo', (c + 3) * TILE + (w * TILE) / 2 - 5, 0, 99999);
        coinRow((c + 3 + w + 1) * TILE, Y - 14, 2);
        c += 3 + w + 5; break;
      }
      case 'platforms': {
        ground(c, c + 3);
        for (let k = 0; k < 3; k++) { set(c + 4 + k, 12, T.PLAT); set(c + 8 + k, 12, T.PLAT); }
        ground(c + 12, c + 17);
        pair(n, [(c + 5) * TILE + 8, 12 * TILE - 30], [(c + 9) * TILE + 8, 12 * TILE - 46], false, true);
        if (hasPodo && rnd() < 0.7) foe('podo', (c + 7) * TILE + 3, 0, 99999);
        c += 17; break;
      }
      case 'pipe': {
        ground(c, c + 13);
        for (let k = 0; k < 2; k++) { set(c + 5 + k, 12, T.PIPE); set(c + 5 + k, 13, T.PIPE); }
        pair(n, [(c + 3) * TILE + 8, Y - 30], [(c + 6) * TILE, 12 * TILE - 34], false, true);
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
        const count = 1 + (spec.num >= 2 ? 1 : 0) + (spec.num >= 5 ? 1 : 0);
        const slots = [[(c + 6) * TILE, (c + 4) * TILE, (c + 8) * TILE], [(c + 10) * TILE, (c + 9) * TILE, (c + 12) * TILE], [(c + 7) * TILE, (c + 3) * TILE, (c + 12) * TILE]];
        for (let k = 0; k < count; k++) { const t = k === 2 ? flyFoe : pickFoe(), [x, a, b] = slots[k]; foe(t, x, a, b); }
        pair(n, [(c + 2) * TILE + 8, Y - 30], [(c + 13) * TILE + 8, Y - 30]);
        c += 15; break;
      }
    }
    prev = type;
  }
  ground(c, c + 18);
  if (enemies.length < 2) foe(groundFoes[0], (c + 3.5) * TILE, (c + 1) * TILE, (c + 6) * TILE);
  const flagX = (c + 8) * TILE, castleX = (c + 12) * TILE, cols = c + 18;
  return { cols, grid: grid.map(r => r.slice(0, cols)), bubbles, qblocks, enemies, coins, checkpoints, flagX, castleX, spec };
}
