// Layout chunks for the level builder (levels.js -> stamp()).
//
// The patterns here are inspired by the Super Mario Bros level data in TheVGLC
// (https://github.com/TheVGLC/TheVGLC, MIT licence, (c) 2016 Adam Summerville, Santiago Ontanon, Sam Snodgrass):
// the pipe garden of 6-2, the one-tile pit rhythm of 8-1, the floating treetops of 1-3 / 3-3, the stair pyramids of
// 1-1 / 4-1, the brick-ceiling corridors of 1-2 / 4-2 and the raised ledges of 2-1. They are re-drawn from scratch and
// clamped to what Numja's pig can do (jump ~60px = 3.75 tiles high; walls <= 3 tiles, pits <= 3 tiles wide).
//
// Format: the character legend of the VGLC Super Mario Bros files, plus a few of our own.
//   rows are BOTTOM-ALIGNED: the last row is the ground row (GROUND in levels.js), the row above it is where the pig walks.
//   X  ground (last row) or hard block (any other row)      S  brick        ?  question block
//   < > [ ]  pipe tiles                                      P  floating platform (solid)
//   o  coin     E  ground enemy (patrols the free ground around it)     F  flying enemy
//   A / B  the two number-bubble spots of the segment (right number and decoy go on A / B at random)
//   -  empty (an empty character in the ground row is a pit)
// route: [A, B] - true when that bubble spot is on the path the pig has to walk (the decoy there is lifted out of the way).
// checkpoint: true - a checkpoint flag is planted at the start of the chunk (used for pits, so a fall never costs much progress).
// Keep enemies away from the ground right after a pit: landing on one knocks the pig back into the hole.

export const CHUNKS = {
  // 6-2: pipes of different heights to hop between
  pipegarden: [
    { rows: [
      '---------A----------------',
      '------o----o----o---------',
      '--------<>--------<>------',
      '---<>---[]---<>---[]---B--',
      '---[]-E-[]---[]---[]------',
      'XXXXXXXXXXXXXXXXXXXXXXXXXX',
    ], route: [false, false] },
    // a pipe staircase: 1, 2, 3 tiles, then back down
    { rows: [
      '-----------A------------',
      '----o---o---o---o-------',
      '-----------<>-----------',
      '-------<>--[]--<>----B--',
      '---<>--[]--[]--[]--<>-E-',
      'XXXXXXXXXXXXXXXXXXXXXXXX',
    ], route: [false, false] },
  ],
  // 8-1: a rhythm of short pits (the pits become lava in the Lava Realm)
  stepping: [
    { rows: [
      '----o---o--------o------',
      '------------A-----------',
      '---------------------B--',
      '---------------------E--',
      'XXXX-XXX-XXX--XXX-XXXXXX',
    ], route: [true, false], checkpoint: true },
    { rows: [
      '----o----o---o----o-------',
      '-------------A------------',
      '----------------------B---',
      '----------------------E---',
      'XXXX--XXX-XXX--XXX-XXXXXXX',
    ], route: [true, false], checkpoint: true },
  ],
  // 1-3 / 3-3: islands floating at different heights (the ground below stays safe)
  treetops: [
    { rows: [
      '---------------A------------',
      '--------------o-------------',
      '--------F-----PPP---o-------',
      '-----o---PPP-------PPP---o--',
      '----PPP-----------------PPP-',
      '----------------------B-----',
      '-----------------E----------',
      'XXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    ], route: [false, false] },
  ],
  // 1-1 / 4-1: climb a staircase, walk over the top, climb down
  pyramid: [
    { rows: [
      '-------A--------------',
      '----------------------',
      '-----oXXXo------------',
      '-----XXXXX------B-----',
      '----XXXXXXX---E-------',
      'XXXXXXXXXXXXXXXXXXXXXX',
    ], route: [false, false] },
    // a high hump, a sheer drop, then a small hump
    { rows: [
      '------A-----------------',
      '------------------------',
      '------XX-----o----------',
      '-----XXX-----X-----B----',
      '----XXXX--E-XXX---------',
      'XXXXXXXXXXXXXXXXXXXXXXXX',
    ], route: [false, false] },
  ],
  // 1-2 / 4-2: a corridor under a ceiling of bricks and ? blocks
  tunnel: [
    { rows: [
      '----SSS?SSSS?SSSS?SS----',
      '------------------------',
      '------o---o---o---o-----',
      '--------A------------B--',
      '-----------E----E-------',
      'XXXXXXXXXXXXXXXXXXXXXXXX',
    ], route: [false, false] },
  ],
  // 1-1: two tiers of blocks, the upper one reached from the lower one
  qtiers: [
    { rows: [
      '-------S?S------------',
      '----------------------',
      '------ooooo-----------',
      '------S?S?S-----------',
      '---A-------------B----',
      '-------------E--------',
      'XXXXXXXXXXXXXXXXXXXXXX',
    ], route: [false, false] },
  ],
  // 2-1: a raised ledge with a guard on top
  plateau: [
    { rows: [
      '----------------------',
      '---------A------F-----',
      '--------E--oo---------',
      '-----XXXXXXXX-----B---',
      '-----XXXXXXXX---------',
      'XXXXXXXXXXXXXXXXXXXXXX',
    ], route: [false, false] },
  ],
};

const SOLID = new Set(['X', 'S', '?', '<', '>', '[', ']', 'P']);
const CHARS = new Set(['-', 'X', 'S', '?', '<', '>', '[', ']', 'P', 'o', 'E', 'F', 'A', 'B']);

// Graph check, independent of any bot: can the pig get from the left edge of the chunk to both bubble spots and to the right edge?
// A "ledge" is a tile with 2 free tiles above it (the pig is 17px tall). From a ledge the pig can reach another ledge that is
// <= 3 tiles higher, across at most MAXGAP empty columns (numbers derived from JUMPV 5.8 / GRAV 0.28 / MAXV 1.7 in client.js,
// rounded down for safety). Falling down is always allowed over <= 4 columns.
const MAXGAP = { '-1': 4, 0: 3, 1: 3, 2: 2, 3: 1 };
export function chunkReachability(rows) {
  const H = rows.length, W = rows[0].length;
  const solid = (x, i) => x >= 0 && x < W && i >= 0 && i < H && SOLID.has(rows[i][x]);
  const ledges = [];   // [x, i] with the floor tile at row i
  for (let x = 0; x < W; x++) for (let i = 0; i < H; i++) if (solid(x, i) && !solid(x, i - 1) && !solid(x, i - 2)) ledges.push([x, i]);
  const key = (x, i) => x + ',' + i, seen = new Set(), queue = [];
  for (const [x, i] of ledges) if (x < 3 && i === H - 1) { seen.add(key(x, i)); queue.push([x, i]); }
  while (queue.length) {
    const [x, f] = queue.shift();
    for (const [x2, f2] of ledges) {
      if (seen.has(key(x2, f2))) continue;
      const up = f - f2, gap = Math.abs(x2 - x) - 1;
      if (up > 3 || gap < 0 && x2 !== x || x2 === x) continue;
      const maxGap = up < 0 ? MAXGAP['-1'] : MAXGAP[up];
      if (gap > maxGap) continue;
      let clear = true;   // the columns in between must be free at body height of the higher ledge
      for (let xb = Math.min(x, x2) + 1; xb < Math.max(x, x2) && clear; xb++) for (let r = Math.min(f, f2) - 2; r <= Math.min(f, f2) - 1; r++) if (solid(xb, r)) clear = false;
      if (clear) { seen.add(key(x2, f2)); queue.push([x2, f2]); }
    }
  }
  const reach = (mx, mi) => ledges.some(([x, f]) => seen.has(key(x, f)) && Math.abs(x - mx) <= 1 && f * 16 - (mi * 16 + 2) >= 0 && f * 16 - (mi * 16 + 2) <= 64);
  const out = { exit: ledges.some(([x, f]) => seen.has(key(x, f)) && x >= W - 3 && f === H - 1), A: false, B: false };
  for (let i = 0; i < H; i++) for (let x = 0; x < W; x++) if (rows[i][x] === 'A' || rows[i][x] === 'B') out[rows[i][x]] = reach(x, i);
  return out;
}

// Checks every chunk against what the pig can do. Returns a list of problems (empty = fine).
export function validateChunks() {
  const errs = [];
  for (const [kind, variants] of Object.entries(CHUNKS)) {
    variants.forEach((ch, vi) => {
      const id = `chunk ${kind}#${vi}`, rows = ch.rows, H = rows.length, W = rows[0].length;
      if (!rows.every(r => r.length === W)) { errs.push(`${id}: rows differ in width`); return; }
      if (![...rows.join('')].every(k => CHARS.has(k))) errs.push(`${id}: unknown character`);
      for (const m of ['A', 'B']) if (rows.join('').split(m).length !== 2) errs.push(`${id}: needs exactly one ${m}`);
      const ground = rows[H - 1];
      if (!/^XXX/.test(ground) || !/XXX$/.test(ground)) errs.push(`${id}: needs 3 solid ground tiles at both ends`);
      let pit = 0; for (const k of ground + 'X') { if (k === 'X') { if (pit > 3) errs.push(`${id}: pit ${pit} tiles wide (max 3)`); pit = 0; } else pit++; }
      const reach = chunkReachability(rows);
      if (!reach.exit) errs.push(`${id}: the right edge can't be reached from the left edge`);
      if (!reach.A) errs.push(`${id}: bubble spot A can't be reached`);
      if (!reach.B) errs.push(`${id}: bubble spot B can't be reached`);
      const heights = [];
      for (let x = 0; x < W; x++) { let h = 0; for (let i = H - 2; i >= 0 && SOLID.has(rows[i][x]); i--) h++; heights.push(h); if (h > 3) errs.push(`${id}: column ${x} is ${h} tiles tall (max 3)`); }
      for (let x = 0; x < W; x++) for (let i = 0; i < H; i++) if (rows[i][x] === 'E' && (!SOLID.has(rows[i + 1]?.[x]) || (i === H - 1))) errs.push(`${id}: ground enemy at column ${x} has no floor`);
    });
  }
  return errs;
}
