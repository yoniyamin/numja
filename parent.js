// Grown-ups corner: a progress report built from the learning log that the game keeps on this device.
// Every answered question is logged as { t: time, k: kind, n: number, lv: level, w: world, ms: milliseconds, ok: 1 if right first try, tries, sk: 1 if skipped }.
// Nothing here leaves the device (the CSV is only downloaded when a grown-up asks for it).

const KIND_ORDER = ['trace', 'count', 'missing', 'multi', 'after', 'before', 'between', 'bigger', 'smaller', 'order', 'add', 'sub', 'sum3'];
const BUCKETS = [[1, 5], [6, 10], [11, 15], [16, 20], [21, 30], [31, 40], [41, 50], [51, 60], [61, 70], [71, 80], [81, 90], [91, 100]];

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') el.className = v; else if (k === 'style') el.style.cssText = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}

// ---- statistics (exported so they can be tested) ----
const avg = a => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
export function summarize(rows) {
  const n = rows.length, first = rows.filter(r => r.ok).length;
  return { n, acc: n ? first / n : 0, ms: avg(rows.map(r => r.ms)) };
}
export function groupBy(rows, keyFn) {
  const m = new Map();
  for (const r of rows) { const k = keyFn(r); if (k == null) continue; if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
  return m;
}
// good / ok / practice / few. A group that is both clearly slower than the child's usual pace and not solid is also flagged.
export function statusOf(sum, overallMs) {
  if (sum.n < 5) return 'few';
  const slow = overallMs > 0 && sum.ms > overallMs * 1.8;
  if (sum.acc < 0.6 || (slow && sum.acc < 0.85)) return 'practice';
  if (sum.acc < 0.85) return 'ok';
  return 'good';
}
export function bucketOf(n) { for (const b of BUCKETS) if (n >= b[0] && n <= b[1]) return b; return null; }
export function weakNumbers(rows, overallMs) {
  const out = [];
  for (const [n, rs] of groupBy(rows, r => r.n)) {
    if (rs.length < 3) continue;
    const s = summarize(rs);
    if (s.acc < 0.6 || (s.ms > overallMs * 2 && s.acc < 0.85)) out.push({ n, ...s });
  }
  return out.sort((a, b) => a.acc - b.acc || b.ms - a.ms).slice(0, 8);
}

const secs = (ms, tr) => (ms / 1000).toFixed(1) + tr('p_secs');
const pct = v => Math.round(v * 100) + '%';

function csv(rows) {
  const head = 'date,question_type,number,level,world,time_ms,right_first_try,tries';
  return [head, ...rows.map(r => [new Date(r.t).toISOString(), r.k, r.n, r.lv, r.w, r.ms, r.ok, r.tries].join(','))].join('\n');
}

function table(tr, firstCol, rows, overallMs) {
  const stLabel = { good: tr('p_good'), ok: tr('p_ok'), practice: tr('p_practice'), few: tr('p_few') };
  return h('table', { class: 'p-table' },
    h('thead', null, h('tr', null, [firstCol, tr('p_col_n'), tr('p_col_acc'), tr('p_col_time'), tr('p_col_status')].map(t => h('th', null, t)))),
    h('tbody', null, rows.map(({ label, sum }) => {
      const st = statusOf(sum, overallMs);
      return h('tr', { class: 'st-' + st },
        h('td', { class: 'p-lab' }, label),
        h('td', null, String(sum.n)),
        h('td', null, h('div', { class: 'p-barwrap' }, h('div', { class: 'p-bar' }, h('i', { style: `width:${Math.round(sum.acc * 100)}%` })), h('span', null, pct(sum.acc)))),
        h('td', null, h('div', { class: 'p-barwrap' }, h('div', { class: 'p-bar t' }, h('i', { style: `width:${Math.min(100, Math.round((sum.ms / Math.max(overallMs * 2.5, 1)) * 100))}%` })), h('span', null, secs(sum.ms, tr)))),
        h('td', null, h('b', { class: 'p-st' }, stLabel[st])));
    })));
}

function buildReport(ctx) {
  const { tr, save, lang } = ctx, log = save.log || [], root = h('div', { class: 'p-report' });
  if (!log.length) { root.append(h('p', { class: 'p-empty' }, tr('p_no_data'))); return root; }
  const all = summarize(log), last = log[log.length - 1].t;
  root.append(h('div', { class: 'p-cards' },
    card(tr('p_questions'), String(all.n)), card(tr('p_accuracy'), pct(all.acc)), card(tr('p_avg'), secs(all.ms, tr)),
    card(tr('p_last'), new Date(last).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short' }))));
  // by question type
  const byKind = groupBy(log, r => r.k);
  const kindRows = KIND_ORDER.filter(k => byKind.has(k)).map(k => ({ k, label: tr('k_' + k), sum: summarize(byKind.get(k)) }));
  root.append(h('h3', null, tr('p_by_type')), table(tr, tr('p_col_type'), kindRows, all.ms));
  // by number range
  const byRange = groupBy(log, r => { const b = bucketOf(r.n); return b ? b.join('-') : null; });
  const rangeRows = BUCKETS.map(b => b.join('-')).filter(k => byRange.has(k)).map(k => ({ label: k.replace('-', '\u2013'), sum: summarize(byRange.get(k)) }));
  root.append(h('h3', null, tr('p_by_range')), table(tr, tr('p_col_range'), rangeRows, all.ms));
  // numbers to practise
  const weak = weakNumbers(log, all.ms);
  root.append(h('h3', null, tr('p_focus')),
    weak.length ? h('div', { class: 'p-chips' }, weak.map(w => h('span', { class: 'p-chip', title: `${pct(w.acc)} \u00b7 ${secs(w.ms, tr)}` }, String(w.n)))) : h('p', { class: 'p-muted' }, tr('p_focus_none')));
  // what to practise at home
  const need = kindRows.filter(r => statusOf(r.sum, all.ms) === 'practice').sort((a, b) => a.sum.acc - b.sum.acc).slice(0, 4);
  root.append(h('h3', null, tr('p_tips')),
    need.length ? h('ul', { class: 'p-tips' }, need.map(r => h('li', null, h('b', null, r.label + ': '), tr('tip_' + r.k)))) : h('p', { class: 'p-muted' }, tr('p_tips_none')));
  root.append(h('p', { class: 'p-note' }, tr('p_note')));
  return root;
}
const card = (label, value) => h('div', { class: 'p-card' }, h('b', null, value), h('span', null, label));

// ---- the overlay ----
export function openParent(ctx) {
  const { tr, save, persist, onClose } = ctx;
  let host = document.getElementById('parent');
  if (!host) { host = h('section', { id: 'parent', role: 'dialog', 'aria-modal': 'true' }); document.body.append(host); }
  host.hidden = false; host.replaceChildren();
  const close = () => { host.hidden = true; host.replaceChildren(); removeEventListener('keydown', onKey, true); onClose && onClose(); };
  const onKey = e => { if (e.code === 'Escape') { e.stopPropagation(); close(); } };
  addEventListener('keydown', onKey, true);

  // a quick sum keeps small children out (not a security feature)
  const a = 12 + Math.floor(Math.random() * 8), b = 6 + Math.floor(Math.random() * 4);
  const input = h('input', { type: 'text', inputmode: 'numeric', pattern: '[0-9]*', autocomplete: 'off', 'aria-label': tr('p_gate_q', { a, b }) });
  const msg = h('p', { class: 'p-msg', 'aria-live': 'polite' }, '');
  const tryGate = () => { if (parseInt(input.value, 10) === a + b) showReport(); else { msg.textContent = tr('p_gate_bad'); input.value = ''; input.focus(); } };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') tryGate(); });
  host.append(h('div', { class: 'p-panel p-gate' },
    h('h2', null, tr('p_gate_title')), h('p', { class: 'p-q' }, tr('p_gate_q', { a, b })),
    h('div', { class: 'p-row' }, input, h('button', { class: 'p-btn go', type: 'button', onclick: tryGate }, tr('p_gate_go'))), msg,
    h('button', { class: 'p-btn ghost', type: 'button', onclick: close }, tr('p_close'))));
  input.focus();
  if (ctx.skipGate) showReport(); // (test hook only)

  function showReport() {
    host.replaceChildren();
    const body = h('div', { class: 'p-body' });
    const render = () => body.replaceChildren(buildReport(ctx));
    render();
    const resetRow = h('div', { class: 'p-row p-reset', hidden: true }, h('span', null, tr('p_reset_ask')),
      h('button', { class: 'p-btn danger', type: 'button', onclick: () => { save.log = []; persist(); resetRow.hidden = true; render(); } }, tr('p_reset')),
      h('button', { class: 'p-btn ghost', type: 'button', onclick: () => { resetRow.hidden = true; } }, '\u2715'));
    host.append(h('div', { class: 'p-panel' },
      h('div', { class: 'p-head' }, h('div', null, h('h2', null, '\ud83d\udc6a ' + tr('p_title')), h('p', { class: 'p-sub' }, tr('p_sub'))),
        h('button', { class: 'p-btn ghost p-x', type: 'button', onclick: close, 'aria-label': tr('p_close') }, '\u2715')),
      body, resetRow,
      h('div', { class: 'p-actions' },
        h('button', { class: 'p-btn', type: 'button', onclick: () => window.print() }, '\ud83d\udda8 ' + tr('p_print')),
        h('button', { class: 'p-btn', type: 'button', onclick: () => {
          const url = URL.createObjectURL(new Blob([csv(save.log || [])], { type: 'text/csv' })), x = h('a', { href: url, download: 'numja-progress.csv' });
          document.body.append(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        } }, '\u2b07 ' + tr('p_csv')),
        (() => {   // calm mode: no screen shake or flashes
          const b = h('button', { class: 'p-btn', type: 'button', title: tr('calm_hint'), onclick: () => { save.calm = !save.calm; persist(); b.textContent = '\ud83c\udf3f ' + tr(save.calm ? 'calm_on' : 'calm_off'); } }, '\ud83c\udf3f ' + tr(save.calm ? 'calm_on' : 'calm_off'));
          return b;
        })(),
        h('button', { class: 'p-btn danger', type: 'button', onclick: () => { resetRow.hidden = false; resetRow.scrollIntoView({ block: 'nearest' }); } }, tr('p_reset')),
        h('button', { class: 'p-btn go', type: 'button', onclick: close }, tr('p_close')))));
  }
}
