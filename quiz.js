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

const diffOpts = (opts = {}) => {
  const d = opts.difficulty === 'easy' || opts.difficulty === 'hard' ? opts.difficulty : 'normal';
  return {
    d,
    nChoices: d === 'hard' ? 4 : 3,
    distractN: d === 'hard' ? 3 : 2,
    nearSpan: d === 'easy' ? 2 : d === 'hard' ? 6 : 3,
    wide: d === 'hard',
  };
};

// the `count` values of `vals` closest to `answer` (excluding it), in random order; wide = mix in farther picks on Hard
function distract(rng, answer, vals, count, avoid = [], wide = false) {
  const pool = vals.filter(v => v !== answer && !avoid.includes(v));
  pool.sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer));
  let near = pool.slice(0, Math.max(count + 2, Math.min(4, pool.length)));
  if (wide && pool.length > near.length) {
    const far = shuffle(rng, pool.slice(Math.min(4, pool.length)));
    near = shuffle(rng, [...near, ...far.slice(0, Math.min(2, far.length))]);
  }
  return shuffle(rng, near).slice(0, count);
}
function nearInts(rng, answer, span, capHi = 99) {
  const near = [];
  for (let v = Math.max(0, answer - span); v <= Math.min(capHi, answer + span); v++) near.push(v);
  return near;
}

export const BLOCK_KINDS = ['count', 'missing', 'bigger', 'after', 'before', 'smaller', 'add', 'sub'];
export const BLOCK_KINDS_W2 = ['missing', 'multi', 'between', 'order', 'bigger', 'after', 'before', 'smaller', 'add', 'sub', 'sum3'];
// World 3 (numbers up to 100): no dots to count, no 3-number sums; add / sub stay inside 100 (opts.within)
export const BLOCK_KINDS_W3 = ['missing', 'multi', 'between', 'order', 'bigger', 'smaller', 'after', 'before', 'add', 'sub'];
export const KINDS = ['trace', 'count', 'missing', 'after', 'before', 'bigger', 'smaller', 'multi', 'between', 'order', 'add', 'sub', 'sum3'];

// kind: count | missing | bigger | smaller | after | before | between | multi | order | add | sub | sum3
// opts.zero: allow "0 dots";  opts.step: numbers go up in steps (10 = counting by tens)
// opts.difficulty: easy | normal | hard;  opts.within: add / sub stay inside 0..within (World 3: 100)
export function genQuestion(kind, range, rng, opts = {}) {
  const [lo, hi] = range, step = opts.step || 1;
  const { nChoices, distractN, nearSpan, wide } = diffOpts(opts);
  const vals = []; for (let v = lo; v <= hi; v += step) vals.push(v);
  const pick = (a, b) => a + Math.floor(rng() * (b - a + 1));      // index helper
  const q = { kind, answer: 0, choices: [], n: 0 };
  const mkChoices = answer => {
    const cap = opts.within || Math.max(15, hi + (wide ? 12 : 6));   // opts.within: sums / differences stay inside 0..within
    let pool;
    if (step > 1) {   // counting by 5s / 10s: the wrong answers are steps too (60, 70, 80 - never 61 or 58)
      pool = [];
      for (let k = -nearSpan; k <= nearSpan; k++) { const v = answer + k * step; if (v >= 0 && v <= cap) pool.push(v); }
    } else pool = nearInts(rng, answer, nearSpan, cap);
    if (wide) for (let v = lo; v <= cap; v += step) if (!pool.includes(v)) pool.push(v);
    const dist = distract(rng, answer, pool.length ? pool : vals, distractN, [], wide);
    while (dist.length < distractN) {
      const extra = vals[pick(0, vals.length - 1)];
      if (extra !== answer && !dist.includes(extra)) dist.push(extra);
    }
    return shuffle(rng, [answer, ...dist]).slice(0, nChoices);
  };
  const three = answer => mkChoices(answer);
  if (kind === 'count') {
    const zero = !!opts.zero && rng() < (wide ? 0.22 : 0.18);
    const span = wide ? 4 : nearSpan;
    const n = zero ? 0 : randInt(rng, lo, Math.min(hi, wide ? hi : Math.min(hi, lo + 8)));
    q.n = n; q.answer = n;
    const near = nearInts(rng, n, span, Math.min(opts.countCap || 15, hi + span));   // (opts.countCap: the rainbow slide counts up to 20 dots)
    q.choices = shuffle(rng, [n, ...distract(rng, n, near.filter(v => v > 0 || n === 0), distractN, [], wide)]).slice(0, nChoices);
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
    const extra = distract(rng, q.answers[0], vals, distractN, q.answers, wide);
    const merged = new Set(q.answers);
    for (const v of extra) { if (merged.size >= nChoices) break; merged.add(v); }
    let guardM = 0;
    while (merged.size < nChoices && guardM++ < 40) merged.add(vals[pick(0, vals.length - 1)]);
    q.choices = shuffle(rng, [...merged]);
  } else if (kind === 'add' && opts.within) {   // World 3: add inside 100 - a big number plus ones or tens (or steps of 5 / 10 when counting by steps)
    const W = opts.within;
    let a, b;
    if (step > 1) {
      const okA = vals.filter(v => v + step <= W); a = okA[pick(0, okA.length - 1)];
      b = step * randInt(rng, 1, Math.max(1, Math.floor((W - a) / step)));
    } else {
      a = randInt(rng, lo, Math.min(hi, W - 1)); const room = W - a;
      b = room >= 10 && rng() < 0.5 ? 10 * randInt(rng, 1, Math.floor(room / 10)) : randInt(rng, 1, Math.min(9, room));
    }
    q.a = a; q.b = b; q.answer = a + b;
    q.choices = three(q.answer);
  } else if (kind === 'sub' && opts.within) {
    let a, b;
    if (step > 1) {
      const okA = vals.filter(v => v >= 2 * step); a = okA[pick(0, okA.length - 1)];
      b = step * randInt(rng, 1, Math.floor((a - 1) / step));
    } else {
      a = randInt(rng, lo, hi);
      b = a >= 20 && rng() < 0.5 ? 10 * randInt(rng, 1, Math.floor((a - 1) / 10)) : randInt(rng, 1, Math.min(9, a - 1));
    }
    q.a = a; q.b = b; q.answer = a - b;
    q.choices = three(q.answer);
  } else if (kind === 'add') {
    const a = randInt(rng, lo, hi), b = randInt(rng, lo, Math.min(hi, wide ? hi : Math.min(hi, a + 8)));
    q.a = a; q.b = b; q.answer = a + b;
    q.choices = three(q.answer);
  } else if (kind === 'sub') {
    let a = randInt(rng, lo, hi), b = randInt(rng, lo, hi), guard = 0;
    while (a < b && guard++ < 60) { a = randInt(rng, lo, hi); b = randInt(rng, lo, a); }
    if (a < b) { a = b; }
    q.a = a; q.b = b; q.answer = a - b;
    q.choices = three(q.answer);
  } else if (kind === 'sum3') {
    const a = randInt(rng, lo, Math.min(hi, 20)), b = randInt(rng, lo, Math.min(hi, 15)), c = randInt(rng, lo, Math.min(hi, 15));
    q.a = a; q.b = b; q.c = c; q.answer = a + b + c;
    q.choices = three(q.answer);
  } else if (kind === 'order') { // tap the numbers from smallest to biggest
    const cnt = Math.min(vals.length, rng() < 0.5 ? 3 : 4), chosen = [];
    while (chosen.length < cnt) { const v = vals[pick(0, vals.length - 1)]; if (!chosen.includes(v)) chosen.push(v); }
    q.answers = chosen.slice().sort((a, b) => a - b); q.answer = q.answers[0];
    let items = shuffle(rng, chosen), guard = 0;
    while (items.every((v, i) => v === q.answers[i]) && guard++ < 20) items = shuffle(rng, chosen); // never already sorted
    q.choices = items;
  }
  return q;
}