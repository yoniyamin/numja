// Pure helpers: seeded RNG + question generators (no DOM).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const randInt = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// the `count` values of `vals` closest to `answer` (excluding it), in random order
function distract(rng, answer, vals, count, avoid = []) {
  const pool = vals.filter(v => v !== answer && !avoid.includes(v));
  pool.sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer));
  const near = pool.slice(0, Math.max(count, Math.min(4, pool.length)));
  return shuffle(rng, near).slice(0, count);
}

export const BLOCK_KINDS = ['count', 'missing', 'bigger', 'after', 'before', 'smaller'];
export const BLOCK_KINDS_W2 = ['missing', 'multi', 'between', 'order', 'bigger', 'after', 'before', 'smaller'];
export const KINDS = ['trace', 'count', 'missing', 'after', 'before', 'bigger', 'smaller', 'multi', 'between', 'order'];

// kind: count | missing | bigger | smaller | after | before | between | multi | order
// opts.zero: allow "0 dots";  opts.step: numbers go up in steps (10 = counting by tens)
export function genQuestion(kind, range, rng, opts = {}) {
  const [lo, hi] = range, step = opts.step || 1;
  const vals = []; for (let v = lo; v <= hi; v += step) vals.push(v);
  const pick = (a, b) => a + Math.floor(rng() * (b - a + 1));      // index helper
  const q = { kind, answer: 0, choices: [], n: 0 };
  const three = answer => shuffle(rng, [answer, ...distract(rng, answer, vals, 2)]);
  if (kind === 'count') {
    const zero = !!opts.zero && rng() < 0.18;
    const n = zero ? 0 : randInt(rng, lo, hi);
    q.n = n; q.answer = n;
    const near = []; for (let v = Math.max(0, n - 3); v <= Math.min(15, n + 3); v++) near.push(v);
    q.choices = shuffle(rng, [n, ...distract(rng, n, near, 2)]);
  } else if (kind === 'missing') {
    const len = Math.min(5, vals.length), s = pick(0, vals.length - len);
    q.seq = vals.slice(s, s + len);
    q.blank = pick(0, len - 1);
    q.answer = q.seq[q.blank];
    q.choices = three(q.answer);
  } else if (kind === 'bigger' || kind === 'smaller') {
    const a = vals[pick(0, vals.length - 1)];
    let b = vals[pick(0, vals.length - 1)], guard = 0;
    while (b === a && guard++ < 50) b = vals[pick(0, vals.length - 1)];
    if (b === a) b = a === vals[vals.length - 1] ? vals[vals.length - 2] : a + step;
    q.pair = [a, b];
    q.answer = kind === 'bigger' ? Math.max(a, b) : Math.min(a, b);
    q.choices = shuffle(rng, [a, b]);
  } else if (kind === 'after') {
    const i = pick(0, vals.length - 2);
    q.n = vals[i]; q.answer = vals[i + 1];
    q.choices = three(q.answer);
  } else if (kind === 'before') {
    const i = pick(1, vals.length - 1);
    q.n = vals[i]; q.answer = vals[i - 1];
    q.choices = three(q.answer);
  } else if (kind === 'between') { // X _ Y  (Y = X + 2 steps)
    const i = pick(0, vals.length - 3);
    q.n = vals[i]; q.m = vals[i + 2]; q.answer = vals[i + 1];
    q.choices = three(q.answer);
  } else if (kind === 'multi') { // a row of numbers with two blanks that are filled in order
    const len = Math.min(6, vals.length), s = pick(0, vals.length - len);
    q.seq = vals.slice(s, s + len);
    const inner = Array.from({ length: len - 2 }, (_, i) => i + 1);
    let b1 = inner[pick(0, inner.length - 1)], b2, guard = 0;
    do { b2 = inner[pick(0, inner.length - 1)]; } while ((b2 === b1 || (rng() < 0.5 && Math.abs(b2 - b1) === 1)) && guard++ < 40);
    if (b2 === b1) b2 = b1 === inner[inner.length - 1] ? b1 - 1 : b1 + 1;
    q.blanks = [b1, b2].sort((a, b) => a - b);
    q.answers = q.blanks.map(i => q.seq[i]); q.answer = q.answers[0];
    q.choices = shuffle(rng, [...q.answers, ...distract(rng, q.answers[0], vals, 2, q.answers)]);
  } else { // order: tap the numbers from smallest to biggest
    const cnt = Math.min(vals.length, rng() < 0.5 ? 3 : 4), chosen = [];
    while (chosen.length < cnt) { const v = vals[pick(0, vals.length - 1)]; if (!chosen.includes(v)) chosen.push(v); }
    q.answers = chosen.slice().sort((a, b) => a - b); q.answer = q.answers[0];
    let items = shuffle(rng, chosen), guard = 0;
    while (items.every((v, i) => v === q.answers[i]) && guard++ < 20) items = shuffle(rng, chosen); // never already sorted
    q.choices = items;
  }
  return q;
}
