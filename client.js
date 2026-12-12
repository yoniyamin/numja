// Numja — a ninja-themed, Mario-style number-practice platformer for ages 6-7 (EN/ES).
import { SafeAudioKit } from './kits/SafeAudioKit.js';
import { STR, numWord, GAME_NAME } from './i18n.js';
import { LEVELS, LEVELS_PER_WORLD, worldLevels, FLY, NOSTOMP, buildLevel, buildBossArena, buildSlide, pickFromPool, ARENA_COLS, TILE as TS, ROWS, GROUND, T } from './levels.js';
import { makeArt, getTheme, PAL, drawStormBolt, drawDecor, drawGoal, drawCastle, drawCheckpoint, drawCoin, drawLava, drawSecretDoor, drawRainbowRibbon, drawDotGroup, drawDotFace, drawPipComposite, drawItemFx, powerFxVisible, POWER_WARN_TICKS } from './art.js';
import { mulberry32, shuffle, genQuestion, BLOCK_KINDS, BLOCK_KINDS_W2, KINDS } from './quiz.js';
import { validateChunks, CHUNKS } from './chunks.js';
import { openParent } from './parent.js';

const UW = 960, UH = 544, LW = 320, LH = 181, SC = 3, CAMY = 91;
const MAXEXW = 80, MAXEYW = 60; // most extra world pixels shown on each side (wide phones) / above+below (tall tablets)
const FONT = '"Trebuchet MS","Arial Rounded MT Bold",Verdana,sans-serif';
const INK = '#1b1b2f';
const params = new URLSearchParams(location.search);
const debug = params.has('debug');
const SPEED = Math.max(1, Math.min(8, +params.get('speed') || 1));
const $ = id => document.getElementById(id);
const canvas = $('game'), g = canvas.getContext('2d');
const wc = document.createElement('canvas'); wc.width = LW; wc.height = LH;
const wg = wc.getContext('2d');
const card = $('card'), startBtn = $('start'), muteBtn = $('mute'), hudEl = $('hud');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------- save / language ----------------
const STORE = 'numja:v2:' + location.pathname;
const save = {
  unlocked: 1, stars: {}, cleared: {}, coins: 0, world: 1, log: [], difficulty: 'normal',
  lang: (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en',
};
try {
  const raw = JSON.parse(localStorage.getItem(STORE) || localStorage.getItem('numja:v1:' + location.pathname) || '{}');
  Object.assign(save, raw);
} catch {}
save.cleared = save.cleared || {};
const legacyU = save.unlocked || 1;
for (let i = 1; i < legacyU && i <= LEVELS.length; i++) save.cleared[i] = true;
if (legacyU > LEVELS_PER_WORLD) for (let i = 1; i <= LEVELS_PER_WORLD; i++) save.cleared[i] = true;
if (save.difficulty !== 'easy' && save.difficulty !== 'hard') save.difficulty = 'normal';
const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch {} };
const quizOpts = () => ({ zero: R?.spec?.zero, step: R?.spec?.step, within: R?.spec?.within, difficulty: save.difficulty });
const setDifficulty = d => {
  if (d !== 'easy' && d !== 'normal' && d !== 'hard') return;
  save.difficulty = d; persist(); SFX.click();
};
const levelCleared = id => !!(save.cleared[id] || (save.stars[id] || 0) > 0);
const WORLDS = 3;
const worldCleared = w => worldLevels(w).every(l => levelCleared(l.id));
const w1Complete = () => worldCleared(1);
const worldOpen = w => w === 1 || (w >= 2 && w <= WORLDS && worldCleared(w - 1));   // each world opens when the one before it is cleared
const worldNo = () => (R && R.spec ? R.spec.world : curWorld);
let lang = save.lang === 'es' ? 'es' : 'en';
const tr = (k, v) => { let s = STR[lang][k] ?? STR.en[k] ?? k; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
const word = n => numWord(lang, n);
// the title card logo: one <span> per letter so each can be coloured and bounce on its own
function setCardTitle(text) {
  const t = $('card-title');
  if (t.getAttribute('aria-label') === text) return;
  t.setAttribute('aria-label', text); t.textContent = '';
  for (const ch of text) { const s = document.createElement('span'); s.textContent = ch; s.setAttribute('aria-hidden', 'true'); t.appendChild(s); }
}
function setLang(l) {
  lang = l; save.lang = l; persist();
  document.documentElement.lang = l;
  $('lang-en').classList.toggle('on', l === 'en'); $('lang-es').classList.toggle('on', l === 'es');
  setCardTitle(tr('title')); $('card-sub').textContent = tr('sub'); startBtn.textContent = tr('start'); $('card-keys').textContent = tr('keys');
  $('parent-btn').textContent = '\ud83d\udc6a ' + tr('grownups');
  document.title = GAME_NAME;
  $('rotate-text').textContent = tr('rotate_play');
}

// ---------------- audio ----------------
const audio = new SafeAudioKit({ masterVolume: 0.85, bgmVolume: 0.5, sfxVolume: 0.85 });
const tone = (f, e, d, type = 'square', gain = 0.14) => audio.playTone({ freq: f, endFreq: e, duration: d, type, gain: gain * 2 });
// safety net: if the browser suspended the audio engine (or voices got stuck), bring it back
setInterval(() => {
  try {
    if (!audio.unlocked || document.hidden) return;
    if (audio.ctx && audio.ctx.state !== 'running' && !audio.paused) void audio.ctx.resume().catch(() => {});
    if (audio.activeVoices >= 10 && audio.ctx && audio.ctx.state === 'running') { audio.stuck = (audio.stuck || 0) + 1; if (audio.stuck >= 3) { audio.activeVoices = 0; audio.stuck = 0; } } else audio.stuck = 0;
  } catch {}
}, 1000);
const later = (ms, fn) => setTimeout(fn, ms);
const arp = (notes, step, type = 'triangle', gain = 0.2, dur = 0.14) => notes.forEach((f, i) => later(i * step, () => tone(f, f, dur, type, gain)));
const SFX = {
  jump() { tone(320, 700, 0.15, 'square', 0.1); },
  // a chain of coins climbs a major scale (step 0 = the plain coin sound), like the coin ladder in Mario
  coin(step = 0) { const f = 988 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][Math.min(step, 9)] / 12); tone(f, f, 0.07, 'square', 0.1); later(70, () => tone(f * 1.335, f * 1.335, 0.14, 'square', 0.1)); },
  pick() { arp([660, 880, 1175], 60); },
  good() { arp([523, 659, 784, 1047], 85); },
  bad() { tone(240, 150, 0.22, 'triangle', 0.18); },
  stomp() { tone(260, 80, 0.14, 'square', 0.14); later(60, () => tone(700, 1100, 0.08, 'square', 0.08)); },
  hurt() { tone(420, 90, 0.3, 'sawtooth', 0.14); },
  bump() { tone(160, 90, 0.1, 'square', 0.14); },
  brickBreak() { tone(120, 70, 0.12, 'square', 0.16); later(40, () => tone(80, 50, 0.14, 'triangle', 0.12)); },
  flag() { arp([523, 659, 784, 1047, 784, 1047, 1319], 110, 'triangle', 0.22, 0.18); },
  click() { tone(520, 680, 0.06, 'triangle', 0.16); },
  star() { arp([784, 1047], 90, 'triangle', 0.22, 0.2); },
  tick() { tone(880, 880, 0.05, 'square', 0.08); },
  timeup() { arp([523, 440, 349, 262], 160, 'triangle', 0.22, 0.28); },
  power(kind) {   // every power-up has its own little jingle
    const J = { spring: [392, 523, 784, 1047, 784], magnet: [440, 880, 440, 880, 1175], hammer: [196, 262, 196, 392, 523], shield: [523, 659, 523, 784, 1047],
      fart_box: [330, 392, 330, 262, 392], ninja: [659, 523, 784, 659, 1047], car_key: [262, 330, 392, 523, 523], hourglass: [880, 740, 622, 740, 880], flower: [523, 784, 659, 1047, 1319] };
    arp(J[kind] || [523, 659, 784, 1047, 1319], 60, kind === 'hammer' || kind === 'fart_box' ? 'sawtooth' : 'square', 0.1, 0.12);
  },
  // ---- the "every action makes a sound" set
  land(s = 0.5) { tone(150 - 40 * s, 60, 0.06 + 0.07 * s, 'triangle', 0.07 + 0.09 * s); },
  step() { tone(110 + Math.random() * 25, 70, 0.035, 'triangle', 0.045); },
  fall() { tone(900, 160, 0.5, 'triangle', 0.12); },
  itemPop() { tone(300, 900, 0.09, 'square', 0.09); later(80, () => tone(900, 1300, 0.08, 'square', 0.07)); },
  whoosh() { tone(200, 900, 0.18, 'triangle', 0.1); later(60, () => tone(500, 1200, 0.12, 'sine', 0.07)); },
  go() { arp([392, 523, 659, 784], 70, 'square', 0.09, 0.1); },
  ring() { tone(1200, 1800, 0.12, 'sine', 0.07); },
  nope() { tone(300, 220, 0.12, 'triangle', 0.1); later(70, () => tone(230, 170, 0.14, 'triangle', 0.1)); },
  count(i = 0) { tone(600 + Math.min(i, 30) * 14, 600 + Math.min(i, 30) * 14, 0.04, 'square', 0.06); },
  bridgeClose() { tone(180, 45, 0.45, 'sawtooth', 0.14); later(70, () => tone(900, 300, 0.25, 'triangle', 0.08)); },
  bridgeOpen() { arp([392, 523, 659, 784, 1047], 50, 'triangle', 0.1, 0.12); },
  secret() { arp([523, 659, 784, 1047, 1319, 1568], 70, 'triangle', 0.14, 0.2); later(420, () => tone(2093, 2093, 0.3, 'sine', 0.08)); },
  slideStart() { tone(300, 1500, 0.5, 'triangle', 0.14); later(120, () => arp([784, 988, 1175, 1568], 80, 'square', 0.08, 0.12)); },
  dotsAlert() { tone(180, 150, 0.16, 'sawtooth', 0.1); later(110, () => tone(150, 120, 0.2, 'sawtooth', 0.1)); },
  nice(n = 5) { for (let i = 0; i < Math.min(n, 10); i++) later(i * 70, () => { const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i] / 12); tone(f, f, 0.12, 'triangle', 0.13); }); },
  boing() { tone(200, 600, 0.12, 'sine', 0.15); later(110, () => tone(600, 150, 0.2, 'sine', 0.12)); },
  starPower() { arp([784, 988, 1175, 1568, 1175, 1568, 1976], 70, 'square', 0.1, 0.12); },
  throwStar() { tone(1000, 520, 0.08, 'square', 0.08); },
  shield() { tone(500, 200, 0.2, 'triangle', 0.16); },
  fire() { tone(500, 120, 0.35, 'sawtooth', 0.12); later(60, () => tone(300, 90, 0.3, 'square', 0.08)); },
  lob() { tone(220, 520, 0.25, 'triangle', 0.16); },
  egg() { tone(700, 420, 0.07, 'triangle', 0.14); },
  splat() { tone(380, 120, 0.16, 'square', 0.14); later(40, () => tone(220, 80, 0.12, 'triangle', 0.1)); },
  roar() { tone(120, 60, 0.5, 'sawtooth', 0.16); later(120, () => tone(160, 70, 0.4, 'square', 0.1)); },
  burn() { tone(600, 80, 0.4, 'sawtooth', 0.12); },
  zap() { tone(1500, 80, 0.28, 'sawtooth', 0.15); later(35, () => tone(1000, 60, 0.22, 'square', 0.1)); later(90, () => tone(180, 50, 0.3, 'triangle', 0.16)); },
  boom() { tone(140, 40, 0.5, 'triangle', 0.3); later(80, () => tone(90, 35, 0.5, 'square', 0.14)); },
  // level complete: a short, happy major-key fanfare (~3 s): rising run, bouncy tune, big final chord
  victory() {
    const mel = [[523.25, 0, 120], [659.25, 120, 120], [783.99, 240, 120], [1046.5, 360, 260],
      [783.99, 700, 150], [1046.5, 850, 150], [880, 1050, 200], [783.99, 1300, 150], [880, 1450, 150], [1046.5, 1600, 200],
      [1174.66, 1900, 220], [1318.51, 2150, 220], [1567.98, 2400, 700]];
    for (const [f, t, d] of mel) later(t, () => tone(f, f, d / 1000 + 0.08, 'square', 0.09));
    // harmony: the same tune a third below in a softer wave, then the final C major chord
    for (const [f, t, d] of mel) later(t, () => tone(f * 0.8, f * 0.8, d / 1000 + 0.06, 'triangle', 0.12));
    later(2400, () => { tone(523.25, 523.25, 0.9, 'triangle', 0.14); tone(659.25, 659.25, 0.9, 'triangle', 0.1); tone(392, 392, 0.9, 'triangle', 0.12); });
    for (const t of [0, 360, 850, 1300, 1900]) later(t, () => tone(130.81, 100, 0.2, 'triangle', 0.18));  // little bass bounces
  },
};
const N = { E2: 82.41, F2: 87.31, G2: 98, A2: 110, Bb2: 116.54, B2: 123.47, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, Ab3: 207.65, Bb3: 233.08, B3: 246.94, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, B4: 493.88, F5: 698.46, E4: 329.63, F4: 349.23, Bb4: 466.16, Db5: 554.37 };
const BGMS = {
  level: { step: 150, wave: 'square', gain: 0.2, bassEvery: 8, bass: [N.A2, N.A2, N.G2, N.E2], drumEvery: 4,
    mel: [N.A4, 0, N.C5, N.D5, N.E5, 0, N.D5, N.C5, N.A4, 0, N.C5, 0, N.D5, N.E5, 0, 0, N.G5, 0, N.E5, N.D5, N.C5, 0, N.D5, N.E5, N.A4, 0, 0, N.C5, N.D5, 0, N.A4, 0] },
  map: { step: 260, wave: 'triangle', gain: 0.36, bassEvery: 8, bass: [N.A2, N.G2, N.A2, N.E2], drumEvery: 0,
    mel: [N.E5, 0, N.D5, 0, N.C5, 0, N.D5, 0, N.E5, 0, N.G5, 0, N.E5, 0, 0, 0, N.D5, 0, N.C5, 0, N.A4, 0, N.C5, 0, N.D5, 0, N.E5, 0, 0, 0, 0, 0] },
};
// World 2 music: same instruments, but slow, minor/phrygian, with a tritone drone and a heartbeat
BGMS.level2 = { step: 230, wave: 'triangle', gain: 0.3, bassEvery: 8, bass: [N.E2, N.E2, N.F2, N.E2], bass2: [N.Bb2, N.B2], drumEvery: 8, drumLow: true,
  mel: [N.E4, 0, 0, N.F4, 0, 0, N.E4, 0, N.Bb3, 0, 0, N.B3, 0, 0, 0, 0, N.E4, 0, N.Bb4, 0, N.F4, 0, 0, N.E4, 0, 0, N.Ab3, 0, N.Bb3, 0, 0, 0] };
BGMS.map2 = { step: 340, wave: 'triangle', gain: 0.34, bassEvery: 8, bass: [N.E2, N.F2, N.E2, N.B2], bass2: [N.Bb2], drumEvery: 0,
  mel: [N.E5, 0, 0, N.Db5, 0, 0, N.Bb4, 0, 0, 0, N.F4, 0, 0, 0, N.E4, 0, 0, 0, 0, 0, N.Bb4, 0, 0, N.B4, 0, 0, 0, 0, 0, 0, 0, 0] };
// boss fights: faster and more urgent (world 1 = bright, world 2 = dark)
BGMS.boss = { step: 115, wave: 'square', gain: 0.18, bassEvery: 4, bass: [N.A2, N.A2, N.G2, N.E2], drumEvery: 2,
  mel: [N.A4, N.A4, 0, N.C5, N.A4, 0, N.E5, 0, N.D5, 0, N.C5, N.B4, N.A4, 0, 0, 0, N.G5, 0, N.E5, 0, N.D5, N.E5, N.C5, 0, N.B4, 0, N.A4, 0, 0, 0, 0, 0] };
BGMS.boss2 = { step: 135, wave: 'sawtooth', gain: 0.1, bassEvery: 4, bass: [N.E2, N.E2, N.F2, N.E2], bass2: [N.Bb2, N.B2], drumEvery: 2, drumLow: true,
  mel: [N.E4, N.E4, 0, N.F4, N.E4, 0, N.Bb4, 0, N.F4, 0, N.E4, N.Bb3, N.B3, 0, 0, 0, N.Bb4, 0, N.E4, 0, N.F4, N.E4, N.Ab3, 0, N.Bb3, 0, N.E4, 0, 0, 0, 0, 0] };
// World 3 music (sky): light and floaty, C major pentatonic; the boss theme is a stormy A minor
BGMS.level3 = { step: 175, wave: 'triangle', gain: 0.27, bassEvery: 8, bass: [130.81, 110, 87.31, 98], drumEvery: 4,
  mel: [N.E5, 0, N.G5, 0, N.A5, N.G5, N.E5, 0, N.D5, 0, N.E5, 0, N.G5, N.E5, N.D5, 0, N.C5, 0, N.E5, 0, N.G5, 0, N.A5, 0, N.G5, N.E5, N.D5, 0, N.C5, 0, 0, 0] };
BGMS.map3 = { step: 300, wave: 'sine', gain: 0.4, bassEvery: 8, bass: [130.81, 98, 110, 87.31], drumEvery: 0,
  mel: [N.G5, 0, 0, N.E5, 0, 0, N.D5, 0, N.E5, 0, 0, 0, N.C5, 0, 0, 0, N.D5, 0, 0, N.G5, 0, 0, N.E5, 0, N.D5, 0, N.C5, 0, 0, 0, 0, 0] };
BGMS.boss3 = { step: 105, wave: 'sawtooth', gain: 0.11, bassEvery: 4, bass: [N.A2, N.A2, N.F2, N.G2], drumEvery: 2,
  mel: [N.A4, N.A4, 0, N.C5, N.A4, 0, N.E5, 0, N.D5, N.C5, N.A4, 0, N.G3, 0, N.A4, 0, N.E5, 0, N.E5, N.D5, N.C5, 0, N.B4, N.A4, N.E4, 0, N.A4, 0, 0, 0, 0, 0] };
// super-star music: fast, bright, bouncing arpeggios in C major (plays while the star power lasts)
BGMS.star = { step: 85, wave: 'square', gain: 0.17, bassEvery: 4, bass: [130.81, 130.81, 174.61, 98], drumEvery: 2,
  mel: [523.25, 659.25, 783.99, 659.25, 523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 587.33, 698.46, 880, 698.46,
    659.25, 783.99, 1046.5, 783.99, 659.25, 783.99, 1046.5, 783.99, 587.33, 783.99, 987.77, 783.99, 1046.5, 0, 783.99, 0] };
const bgm = { name: null, timer: null, i: 0 };
function stopBgm() { clearInterval(bgm.timer); bgm.timer = null; bgm.name = null; }
const bgmName = base => base + ({ 2: '2', 3: '3' }[worldNo()] || '');   // world 1 keeps the plain names
function playBgm(name) {
  if (bgm.name === name) return;
  stopBgm(); bgm.name = name; bgm.i = 0;
  const B = BGMS[name];
  const tick = () => {
    const i = bgm.i++, m = B.mel[i % B.mel.length];
    if (m) audio.playTone({ freq: m, endFreq: m, duration: (B.step / 1000) * 0.85, type: B.wave, gain: B.gain, bus: 'bgm' });
    if (i % B.bassEvery === 0) { const b = B.bass[Math.floor(i / B.bassEvery) % B.bass.length]; audio.playTone({ freq: b, endFreq: b * 0.97, duration: (B.step / 1000) * B.bassEvery * 0.9, type: 'triangle', gain: 0.34, bus: 'bgm' }); }
    if (B.bass2 && i % (B.bassEvery * 2) === B.bassEvery) { const b = B.bass2[Math.floor(i / (B.bassEvery * 2)) % B.bass2.length]; audio.playTone({ freq: b, endFreq: b * 0.96, duration: (B.step / 1000) * B.bassEvery * 0.9, type: 'sine', gain: 0.3, bus: 'bgm' }); }
    if (B.drumEvery && i % B.drumEvery === 0) {
      if (B.drumLow) { audio.playTone({ freq: 62, endFreq: 38, duration: 0.2, type: 'sine', gain: 0.55, bus: 'bgm' }); later(B.step * 0.9, () => { if (bgm.name === name) audio.playTone({ freq: 55, endFreq: 36, duration: 0.18, type: 'sine', gain: 0.4, bus: 'bgm' }); }); } // heartbeat: lub-dub
      else audio.playTone({ freq: 90, endFreq: 45, duration: 0.14, type: 'triangle', gain: i % (B.drumEvery * 2) === 0 ? 0.38 : 0.26, bus: 'bgm' });
    }
  };
  tick(); bgm.timer = setInterval(tick, B.step);
}
let lastSpoken = '';
// Speech on iOS (Safari / home-screen PWA) is picky: the first speak() must happen inside a real user activation (click / touchend,
// NOT pointerdown), speak() right after cancel() is dropped, the default voice can be missing, and an utterance nobody references can be
// garbage-collected mid-sentence. So: unlock once from a gesture, pick a voice by language, cancel only when needed, keep references.
const tts = { ready: false, voice: null, voiceLang: '', keep: new Set() };
const ttsOK = () => { try { return !!(window.speechSynthesis && window.SpeechSynthesisUtterance); } catch { return false; } };
function pickVoice() {
  try {
    if (!ttsOK()) return;
    const want = lang === 'es' ? 'es' : 'en', vs = speechSynthesis.getVoices() || [];
    const ok = v => (v.lang || '').toLowerCase().replace('_', '-').split('-')[0] === want;
    tts.voice = vs.find(v => ok(v) && v.localService && v.default) || vs.find(v => ok(v) && v.localService) || vs.find(ok) || null;
    tts.voiceLang = want;
  } catch {}
}
try { if (ttsOK()) { pickVoice(); speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', pickVoice) : (speechSynthesis.onvoiceschanged = pickVoice); } } catch {}
function unlockSpeech() {   // first speak() must run under a user gesture on iOS / Safari
  if (tts.ready || !ttsOK()) return;
  tts.ready = true;
  const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios) return;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; tts.keep.add(u); u.onend = u.onerror = () => tts.keep.delete(u); speechSynthesis.speak(u); } catch {}
}
const gestureUnlock = () => { audio.unlock(); unlockSpeech(); };
function say(text) {
  if (text == null) return;
  text = String(text).trim();
  if (!text) return;
  lastSpoken = text;
  try {
    if (debug || audio.muted || !ttsOK()) return;
    const ss = speechSynthesis, want = lang === 'es' ? 'es' : 'en';
    if (tts.voiceLang !== want || !tts.voice) pickVoice();
    const vs = ss.getVoices();
    let voice = tts.voice;
    if (voice && !vs.some(v => v === voice || (v.name === voice.name && v.lang === voice.lang))) { pickVoice(); voice = tts.voice; }
    const busy = ss.speaking || ss.pending;
    if (busy) ss.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'es' ? 'es-ES' : 'en-US'; u.rate = 0.85; u.volume = 0.95;
    if (voice) {
      const vp = (voice.lang || '').toLowerCase().replace('_', '-').split('-')[0];
      if (vp === want) u.voice = voice;
    }
    tts.keep.add(u); u.onend = u.onerror = () => tts.keep.delete(u);
    const go = () => { try { ss.resume(); ss.speak(u); } catch {} };
    setTimeout(go, busy ? 60 : 0);   // iOS drops speak() in the same tick as cancel()
  } catch {}
}
for (const ev of ['click', 'touchend', 'keydown']) document.addEventListener(ev, unlockSpeech, { passive: true });
function speak(n) { say(word(n)); }
// read a question out loud so a child who can't read yet knows what to do
const questionText = z => {
  if (z.type === 'trace') return tr('q_trace');
  const q = z.q, p = {};
  if (q.n != null) p.n = q.n;
  if (q.m != null) p.m = q.m;
  if (q.a != null) p.a = q.a;
  if (q.b != null) p.b = q.b;
  if (q.c != null) p.c = q.c;
  return tr('q_' + q.kind, p);
};
const readQuestion = z => { if (z) say(questionText(z)); };
const readSoon = z => later(450, () => { if (QZ === z && z.state === 'ask') readQuestion(z); });

// ---------------- layout ----------------
// The playfield is designed at UW x UH (960x544). Screens with another shape (iPhone: wider, iPad: taller) are filled
// completely instead of showing blank bars: EX / EY = the extra playfield (UI units) visible left+right / above+below
// the design area, EXW / EYW = the same in world pixels (the world canvas `wc` is that much bigger than LW x LH).
// HL / HR / HT = how far the HUD is moved to reach the real screen edges (kept clear of the iPhone notch / home bar).
let S = 1, ox = 0, oy = 0, dpr = 1, EX = 0, EY = 0, EXW = 0, EYW = 0, HL = 0, HR = 0, HT = 0, safe = { t: 0, r: 0, b: 0, l: 0 };
const insetProbe = document.createElement('div'); // reads the safe-area insets (notch, rounded corners, home bar) in CSS px
insetProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
document.body.appendChild(insetProbe);
function readSafe() {
  const cs = getComputedStyle(insetProbe), n = v => parseFloat(v) || 0;
  safe = { t: n(cs.paddingTop), r: n(cs.paddingRight), b: n(cs.paddingBottom), l: n(cs.paddingLeft) };
}
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr); canvas.height = Math.floor(innerHeight * dpr);
  S = Math.min(canvas.width / UW, canvas.height / UH); ox = (canvas.width - UW * S) / 2; oy = (canvas.height - UH * S) / 2;
  EX = ox / S; EY = oy / S;
  EXW = Math.max(0, Math.min(MAXEXW, Math.ceil(EX / SC - 0.01))); EYW = Math.max(0, Math.min(MAXEYW, Math.ceil(EY / SC - 0.01)));
  const ww = LW + 2 * EXW, wh = LH + 2 * EYW;
  if (wc.width !== ww || wc.height !== wh) { wc.width = ww; wc.height = wh; }
  readSafe();
  const k = S / dpr, sz = Math.round(40 * k); // k = CSS pixels per playfield unit
  HL = Math.min(0, safe.l / k - EX); HR = Math.max(0, EX - safe.r / k); HT = Math.min(0, safe.t / k - EY);
  // keep the sound button just left of the timer, in playfield space
  muteBtn.style.width = muteBtn.style.height = sz + 'px'; muteBtn.style.fontSize = Math.round(18 * k) + 'px';
  muteBtn.style.left = Math.round(ox / dpr + (UW - 376 + HR) * k) + 'px'; muteBtn.style.top = Math.round(oy / dpr + (12 + HT) * k) + 'px'; muteBtn.style.right = 'auto';
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => { setTimeout(resize, 120); setTimeout(resize, 450); }); // iOS reports the new size late
if (window.visualViewport) visualViewport.addEventListener('resize', resize);
resize();
const toUI = e => ({ x: (e.clientX * dpr - ox) / S, y: (e.clientY * dpr - oy) / S });

// ---------------- art ----------------
const art = makeArt();
// the ninja pig on the title card (idle + jump frames, enlarged with hard pixel edges; CSS swaps them during its hop)
for (const [id, frame] of [['pig-idle', 'idle'], ['pig-jump', 'jump']]) {
  const c = $(id), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const s = art.pip[frame]; x.drawImage(s, 0, 0, s.width, s.height, 0, 0, c.width, c.height);
}

// ambient particles (petals, leaves, embers) in UI space
let amb = [], ambDef = PAL.map.amb;
function setAmb(def) {
  ambDef = def; amb = [];
  if (!def || def.kind === 'none') return;
  const n = clamp(Math.round(26 * (1 + 2 * EX / UW) * (1 + 2 * EY / UH)), 26, 70); // more particles on a bigger view
  for (let i = 0; i < n; i++) amb.push({ x: -EX + Math.random() * (UW + 2 * EX), y: -EY + Math.random() * (UH + 2 * EY), ph: Math.random() * 6.28, s: 0.7 + Math.random() * 0.8 });
}
function tickAmb() {
  const k = ambDef && ambDef.kind, rx = () => -EX + Math.random() * (UW + 2 * EX);
  for (const a of amb) {
    a.ph += 0.03;
    if (k === 'ember') { a.y -= 0.5 * a.s; a.x += Math.sin(a.ph) * 0.5; if (a.y < -EY - 10) { a.y = UH + EY + 10; a.x = rx(); } }
    else { a.y += 0.7 * a.s; a.x += 0.9 * a.s + Math.sin(a.ph) * 0.6; if (a.y > UH + EY + 10) { a.y = -EY - 10; a.x = rx(); } if (a.x > UW + EX + 10) a.x = -EX - 10; }
  }
}
function drawAmb() {
  if (!amb.length) return;
  const k = ambDef.kind;
  g.fillStyle = ambDef.col;
  for (const a of amb) {
    g.save(); g.translate(a.x, a.y); g.rotate(a.ph);
    if (k === 'ember') { g.globalAlpha = 0.5 + 0.4 * Math.sin(a.ph * 2); g.fillRect(-2 * a.s, -2 * a.s, 4 * a.s, 4 * a.s); }
    else if (k === 'leaf') { g.beginPath(); g.ellipse(0, 0, 9 * a.s, 3.5 * a.s, 0, 0, 6.3); g.fill(); }
    else { g.beginPath(); g.ellipse(0, 0, 6 * a.s, 3.5 * a.s, 0, 0, 6.3); g.fill(); }
    g.restore();
  }
  g.globalAlpha = 1;
}

// ---------------- state ----------------
let scene = 'title', sceneT = 0, gt = 0, prevScene = 'map';
let R = null;      // level runtime
let C = null;      // challenge runtime
let QZ = null;     // active quiz round (block quiz or challenge round)
let mapSel = 0, resultInfo = null, bot = false;
let curWorld = save.world >= 1 && save.world <= WORLDS && worldOpen(save.world) ? save.world : 1;   // which world map is shown
let parentOpen = false;                                                              // the grown-ups page is open
let btns = [];
const stats = { mistakes: 0 };
const confetti = [];
function setScene(s) { if ((s === 'pause' && scene === 'level') || (s === 'level' && scene === 'pause')) SFX.click(); scene = s; sceneT = 0; }
setAmb(PAL.map.amb);

// ---------------- input ----------------
const keys = new Set();
let jumpBuf = 0;
const touch = { left: false, right: false, jump: false, down: false };
const touchPtr = new Map();
let isTouch = false;
try { isTouch = matchMedia('(pointer: coarse)').matches; } catch {}
const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const THROW_KEYS = ['KeyX', 'KeyJ', 'ShiftLeft', 'ShiftRight'];
addEventListener('keydown', e => {
  if (parentOpen) return; // the grown-ups page has its own keyboard handling
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  const rep = e.repeat; keys.add(e.code);
  gestureUnlock();
  if (rep) return;
  onKey(e.code);
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); touch.left = touch.right = touch.jump = touch.down = false; touchPtr.clear(); if (scene === 'level') { prevScene = 'level'; setScene('pause'); } });
document.addEventListener('visibilitychange', () => audio.setPaused(document.hidden));

function held(name) {
  if (name === 'left') return keys.has('ArrowLeft') || keys.has('KeyA') || touch.left;
  if (name === 'right') return keys.has('ArrowRight') || keys.has('KeyD') || touch.right;
  if (name === 'down') return keys.has('ArrowDown') || keys.has('KeyS') || touch.down;   // only used by the jetpack
  return JUMP_KEYS.some(k => keys.has(k)) || touch.jump;
}

function onKey(code) {
  if (scene === 'title') { if (code === 'Enter') enterMap(); return; }
  if (scene === 'map') {
    if (code === 'ArrowLeft' || code === 'ArrowRight') { const m0 = mapSel; mapSel = clamp(mapSel + (code === 'ArrowLeft' ? -1 : 1), 0, LEVELS_PER_WORLD - 1); mapSel !== m0 ? SFX.click() : SFX.nope(); }
    else if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'Tab') {   // on to the next open world (up = the one before)
      const dir = code === 'ArrowUp' ? -1 : 1; let w = curWorld;
      for (let k = 0; k < WORLDS; k++) { w = ((w - 1 + dir + WORLDS) % WORLDS) + 1; if (worldOpen(w)) break; }
      if (w === curWorld) SFX.bad(); else switchWorld(w);
    }
    else if (code === 'Enter' || code === 'Space') tryStart(mapSel);
    return;
  }
  if (scene === 'level') {
    if (JUMP_KEYS.includes(code)) jumpBuf = 7;
    else if (THROW_KEYS.includes(code)) { if (R && R.carT > 0 && !R.boss) toggleCarLights(); else throwShuriken(); }
    else if (code === 'Escape' || code === 'KeyP') { prevScene = 'level'; setScene('pause'); }
    return;
  }
  if (scene === 'pause') { if (code === 'Escape' || code === 'KeyP' || code === 'Enter') resumeGame(); return; }
  if (scene === 'timeup') { if (code === 'Enter' || code === 'Space') retryAfterFail(); return; }
  if ((scene === 'quiz' || scene === 'challenge') && QZ) {
    if (code === 'KeyR') { readQuestion(QZ); return; }
    if (code === 'KeyS') { skipQuiz(); return; }
    if (QZ.type === 'trace') { if (code === 'KeyC') clearTrace(QZ); return; }
    const n = QZ.q.choices.length, dig = /^(Digit|Numpad)([1-6])$/.exec(code);
    if (dig && +dig[2] <= n) answerChoice(+dig[2] - 1);
    else if (code === 'ArrowLeft') { QZ.sel = (QZ.sel + n - 1) % n; SFX.click(); }
    else if (code === 'ArrowRight') { QZ.sel = (QZ.sel + 1) % n; SFX.click(); }
    else if (code === 'Enter' || code === 'Space') answerChoice(QZ.sel);
    return;
  }
  if (scene === 'result') { if (code === 'Enter' || code === 'Space') resultNext(); }
}

function touchRects() {
  // the buttons sit at the real screen corners, but stay clear of the iPhone notch / rounded corners / home bar
  const sz = clamp(Math.min(innerWidth, innerHeight) * 0.2, 64, 110), m = 14;
  const ml = Math.max(m, safe.l + 6), mr = Math.max(m, safe.r + 6), mb = Math.max(m, safe.b), y = innerHeight - sz - mb;
  return {
    left: { x: ml, y, w: sz, h: sz, label: '\u25c0' },
    right: { x: ml + sz + 12, y, w: sz, h: sz, label: '\u25b6' },
    jump: { x: innerWidth - mr - sz * 1.35, y: innerHeight - sz * 1.35 - mb, w: sz * 1.35, h: sz * 1.35, label: '\u25b2' },
    throw: { x: innerWidth - mr - sz * 1.35 - sz * 0.95 - 14, y: innerHeight - sz * 0.95 - mb, w: sz * 0.95, h: sz * 0.95, label: '\u2726' },
    down: { x: innerWidth - mr - sz * 1.15, y: innerHeight - sz * 1.35 - mb - sz * 0.95 - 12, w: sz * 0.95, h: sz * 0.95, label: '\u25bc' },   // jetpack only: sits above the jump button
  };
}
const touchKeys = () => { const k = ['left', 'right', 'jump']; if (canThrow()) k.push('throw'); if (R && R.fartT > 0) k.push('down'); return k; };
function touchHit(e) {
  const r = touchRects();
  for (const k of touchKeys()) { const b = r[k]; if (e.clientX >= b.x && e.clientX <= b.x + b.w && e.clientY >= b.y && e.clientY <= b.y + b.h) return k; }
  return null;
}
canvas.addEventListener('pointerdown', e => {
  gestureUnlock();
  if (e.pointerType === 'touch' || e.pointerType === 'pen') isTouch = true;
  if (scene === 'level' && isTouch) {
    const k = touchHit(e);
    if (k === 'throw') { if (R && R.carT > 0 && !R.boss) toggleCarLights(); else throwShuriken(); return; }
    if (k) { touch[k] = true; touchPtr.set(e.pointerId, k); if (k === 'jump') jumpBuf = 7; try { canvas.setPointerCapture(e.pointerId); } catch {} return; }
  }
  const p = toUI(e);
  if ((scene === 'quiz' || scene === 'challenge') && QZ && QZ.type === 'trace' && QZ.state === 'ask' && traceStart(QZ, p, e)) return;
  for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.fn(); return; } }
});
canvas.addEventListener('pointermove', e => {
  if (QZ && QZ.type === 'trace' && QZ.drawing && QZ.pid === e.pointerId) traceMove(QZ, toUI(e));
});
const release = e => {
  const k = touchPtr.get(e.pointerId);
  if (k) { touch[k] = false; touchPtr.delete(e.pointerId); }
  if (QZ && QZ.type === 'trace' && QZ.drawing && QZ.pid === e.pointerId) traceEnd(QZ);
};
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

// ---------------- landscape ----------------
// The game is played sideways. Installed Android app: the manifest locks landscape. Android browser: go fullscreen and lock it on the
// first tap. iPhone / iPad can't be locked by a web page, so the "turn your device sideways" overlay (CSS) covers the screen in portrait
// and the running level is paused until the device is turned.
const IS_APPLE = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function tryLandscape() {
  try {
    if (IS_APPLE || !matchMedia('(pointer: coarse)').matches) return;
    const el = document.documentElement, installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
    const fs = !installed && !document.fullscreenElement && el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;
    Promise.resolve(fs).catch(() => {}).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
  } catch {}
}
try {
  const portraitTouch = matchMedia('(orientation: portrait) and (pointer: coarse)');
  const onTurn = () => { if (portraitTouch.matches && scene === 'level') { prevScene = 'level'; setScene('pause'); } };
  portraitTouch.addEventListener ? portraitTouch.addEventListener('change', onTurn) : portraitTouch.addListener(onTurn);
} catch {}

startBtn.addEventListener('click', () => { gestureUnlock(); tryLandscape(); SFX.click(); enterMap(); });
$('parent-btn').addEventListener('click', () => { gestureUnlock(); SFX.click(); showParent(); });
$('lang-en').addEventListener('click', () => { gestureUnlock(); setLang('en'); });
$('lang-es').addEventListener('click', () => { gestureUnlock(); setLang('es'); });
muteBtn.addEventListener('click', () => {
  gestureUnlock(); const m = audio.toggleMute(); muteBtn.textContent = m ? '\ud83d\udd07' : '\ud83d\udd0a';
  if (m) { try { speechSynthesis.cancel(); } catch {} }
});

// ---------------- scene control ----------------
const levelPlayable = lv => worldOpen(lv.world);   // any level in an open world is freely selectable
const recommendedLevel = () => {
  const lvls = worldLevels(curWorld);
  const idx = lvls.findIndex(l => !levelCleared(l.id));
  return idx >= 0 ? idx : 0;
};
const mapTheme = () => ['map', 'lavamap', 'skymap'][curWorld - 1];
const globalIdx = i => (curWorld - 1) * LEVELS_PER_WORLD + i;
function enterMap(world) {
  card.hidden = true; stopLevelState(); setScene('map');
  const want = world >= 1 && world <= WORLDS ? world : save.world;
  curWorld = want >= 1 && want <= WORLDS && worldOpen(want) ? want : 1;
  save.world = curWorld; persist();
  playBgm(bgmName('map')); setAmb(PAL[mapTheme()].amb);
  mapSel = clamp(recommendedLevel(), 0, LEVELS_PER_WORLD - 1);
}
function switchWorld(w) {
  if (!worldOpen(w)) { SFX.bad(); return; }
  if (w === curWorld) return;
  SFX.click(); curWorld = w; save.world = w; persist();
  playBgm(bgmName('map')); setAmb(PAL[mapTheme()].amb);
  mapSel = clamp(recommendedLevel(), 0, LEVELS_PER_WORLD - 1);
}
function stopLevelState() { R = null; QZ = null; C = null; }
function tryStart(i) {
  const lv = worldLevels(curWorld)[i];
  if (lv && levelPlayable(lv)) { SFX.click(); startLevel(globalIdx(i)); }
  else SFX.bad();
}
// the grown-ups page (progress report) is a DOM overlay that pauses the game
function showParent(skipGate) {
  if (parentOpen) return;
  parentOpen = true;
  if (scene === 'level') { prevScene = 'level'; setScene('pause'); }
  openParent({ tr, lang, save, persist, skipGate: skipGate === true, onClose: () => { parentOpen = false; } });
}
function resumeGame() { setScene(prevScene === 'level' ? 'level' : prevScene); }

// every run gets its own seed (use ?seed=N to replay a fixed run when testing)
const FIXED_SEED = params.has('seed') ? (+params.get('seed') >>> 0) : null;
const newSeed = () => FIXED_SEED ?? ((Math.random() * 4294967296) >>> 0);
function startLevel(idx) {
  const spec = LEVELS[idx], runSeed = newSeed(), d = buildLevel(spec, runSeed);
  curWorld = save.world = spec.world; mapSel = spec.num - 1; stats.mistakes = 0;
  // remember last run's questions so this run can avoid repeating them
  save.lastQ = save.lastQ || {};
  const prevSigs = new Set(save.lastQ[spec.id] || []); save.lastQ[spec.id] = []; persist();
  R = {
    runSeed, prevSigs, sigs: new Set(),
    idx, spec, d, th: getTheme(spec.theme), cols: d.cols, grid: d.grid.map(r => r.slice()),
    t: 0, cam: 0, next: 0, coins: 0, quizCount: 0, cool: 0, invuln: 0, banner: 190, flash: 0, timeHit: 0,
    timeLeft: (spec.time + (save.difficulty === 'easy' ? 30 : 0)) * 60, lastSec: spec.time + (save.difficulty === 'easy' ? 30 : 0),
    flower: false, star: 0, springT: 0, magnetT: 0, shield: false, ninjaT: 0, carT: 0, carLights: true, fartT: 0, hammerT: 0, hammerSwing: 0, hourglassFlash: 0, jetDir: 0,
    shotCool: 0, items: [], shots: [], eggs: 0, hearts: 3, boss: null, bossLost: false, lava: !!PAL[spec.theme].lava,
    player: { x: 2 * TS, y: GROUND * TS - 17, w: 11, h: 17, vx: 0, vy: 0, face: 1, onGround: true, coyote: 0, sqx: 1, sqy: 1 },
    rings: [], combo: 0, comboT: 0, chain: 0, stepT: 0,
    bubbles: d.bubbles.map((b, i) => ({ ...b, id: i, taken: false, wob: 0 })),
    coinsList: d.coins.map(c => ({ ...c })), enemies: d.enemies.map(e => ({ ...e })),
    bumps: new Map(), parts: [], pops: [], checkX: 2 * TS, checkOn: new Set(), finish: null,
    bridges: (d.bridges || []).map((b, i) => ({ ...b, off: (i * 131 + 40) % bridgeTimes(spec).cycle })), door: null, slide: false, parent: null,
  };
  R.cam = EXW; QZ = null; C = null; jumpBuf = 0;
  FX.shake = FX.stop = FX.vig = 0; FX.coinDisp = FX.lastCoins = 0;
  updateBridges(true);
  setAmb(R.th.pal.amb);
  setScene('level'); playBgm(bgmName('level')); SFX.go();
}

// ---------------- World 3 traps: rainbow bridges that open and close ----------------
// A bridge is open, then flickers for a moment (still solid: time to hurry or step back), then fades away, then returns.
// It gets quicker to close and slower to come back in the later levels.
function bridgeTimes(spec) {
  const n = spec.num || 2, open = 330 - 30 * (n - 1), warn = 55, closed = 90 + 15 * (n - 1);
  return { open, warn, closed, cycle: open + warn + closed };
}
const bridgeState = (b, tm, t) => { const u = (t + b.off) % tm.cycle; return u < tm.open ? 'open' : u < tm.open + tm.warn ? 'warn' : 'closed'; };
const bridgeLeft = b => { const tm = bridgeTimes(R.spec), u = (R.t + b.off) % tm.cycle; return u < tm.open ? tm.open - u : 0; };   // ticks of "open" still to come
function updateBridges(force) {
  if (!R.bridges.length) return;
  const tm = bridgeTimes(R.spec), p = R.player;
  for (const b of R.bridges) {
    const st = bridgeState(b, tm, R.t), near = Math.abs((b.x0 + b.x1) / 2 * TS - p.x) < 280;
    if (st === 'warn' && b.st === 'warn' && near && R.t % 12 === 0) SFX.tick();   // a ticking warning while it flickers (only if you are close enough to hear it)
    if (st === b.st && !force) continue;
    const was = b.st; b.st = st;
    const solid = st !== 'closed';
    for (let x = b.x0; x <= b.x1; x++) R.grid[b.row][x] = solid ? T.BRIDGE : T.EMPTY;
    if (st === 'warn' && !force && near) SFX.tick();
    if (st === 'closed' && was) {   // the bridge vanishes: whoever is standing on it falls and loses 5 seconds
      if (near) { SFX.bridgeClose(); addShake(2.5); }
      for (let x = b.x0; x <= b.x1; x++) { spark(x * TS + 8, b.row * TS + 4, ['#ff6b6b', '#ffe066', '#4dabf7', '#9775fa'], 2, 0.8); puff(x * TS + 8, b.row * TS + 8, 1); }
      if (p.onGround && p.x + p.w > b.x0 * TS && p.x < (b.x1 + 1) * TS && Math.floor((p.y + p.h + 1) / TS) === b.row) {
        R.timeLeft = Math.max(0, R.timeLeft - 300); R.timeHit = 45; addShake(4); FX.vig = 0.7; popup(tr('bridge_fall'), p.x - 40, p.y - 24, '#ff5a5a');
      }
    }
    if (st === 'open' && was === 'closed') { if (near) SFX.bridgeOpen(); for (let x = b.x0; x <= b.x1; x++) sparkle(x * TS + 8, b.row * TS + 4, ['#fff', '#ffe066', '#9775fa'], 2, 0.9); }
  }
}

function popup(text, x, y, color = '#fff') { R.pops.push({ text, x, y, t: 0, color }); }
function spark(x, y, cols, n = 10, sp = 1.4) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = sp * (0.4 + Math.random()); R.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.5, life: 26 + Math.random() * 16, col: cols[i % cols.length] }); }
}
function burstUI(x, y, n = 30) {
  const cols = ['#ffd23f', '#ff6b6b', '#4dabf7', '#51cf66', '#ff8fb1', '#fff'];
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 6; confetti.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, life: 60 + Math.random() * 40, col: cols[i % cols.length], s: 5 + Math.random() * 6 }); }
}

// ---------------- juice: screen shake, hit-stop, sparkles, rings ----------------
// Every action gets feedback (a sound, a burst, a nudge of the screen) and a reward (a coin, a pop-up, a higher note), so the next action feels good too.
// Calm mode (pause menu / grown-ups page) turns the screen shake, hit-stop and flashes off.
const FX = { shake: 0, stop: 0, vig: 0, coinDisp: 0, coinPop: 0, lastCoins: 0 };
const calm = () => !!save.calm;
function addShake(a) { if (!calm()) FX.shake = Math.min(14, Math.max(FX.shake, a)); }   // (a ~ pixels at the strongest moment; it fades out in about 20 ticks)
function hitStop(n) { if (!calm()) FX.stop = Math.max(FX.stop, n); }                       // a tiny freeze on a hit: it makes impacts feel heavy
const rnd01 = Math.random;
function sparkle(x, y, cols, n = 8, sp = 1.6, size = 3) {   // little 4-point stars
  if (!R) return;
  for (let i = 0; i < n; i++) { const a = rnd01() * 6.28, v = sp * (0.35 + rnd01()); R.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.5, life: 26 + rnd01() * 20, col: cols[i % cols.length], kind: 'star', g: 0.035, fade: 1, size }); }
}
function puff(x, y, n = 3, dir = 0) {   // dust
  if (!R) return;
  for (let i = 0; i < n; i++) R.parts.push({ x: x + (rnd01() - 0.5) * 6, y: y - 1, vx: (rnd01() - 0.5) * 0.7 + dir * 0.35, vy: -0.1 - rnd01() * 0.35, life: 14 + rnd01() * 10, col: 'rgba(255,255,255,.8)', g: -0.004, drag: 0.95, fade: 1, size: 2 + ((rnd01() * 2) | 0) });
}
function ring(x, y, col = '#fff', max = 22) { if (R && R.rings) R.rings.push({ x, y, r: 2, max, col, t: 0 }); }
function juicePower(kind, x, y) {   // the burst colours of each power-up
  const C = { flower: ['#ff4d6d', '#ff9bb0', '#fff'], star: ['#ffd23f', '#fff6b0', '#fff'], spring: ['#74c0fc', '#d0ebff', '#fff'], magnet: ['#ffd43b', '#fff3a8', '#fff'], hourglass: ['#fab005', '#ffe8a3', '#fff'],
    shield: ['#4dabf7', '#a5d8ff', '#fff'], car_key: ['#e03131', '#ff8787', '#fff'], fart_box: ['#82c91e', '#c0eb75', '#fff'], ninja: ['#ff8fb1', '#ffd6e4', '#fff'], hammer: ['#e8590c', '#ffa94d', '#fff'] }[kind] || ['#fff'];
  sparkle(x, y, C, 16, 2.2, 5); ring(x, y, C[0], 34); addShake(kind === 'star' ? 2.5 : 1.4); SFX.ring();
}
function coinFx(x, y) {   // a chain of coins within 1.3 s climbs a scale; every 5th coin of a chain is worth one extra
  R.combo = R.comboT > 0 ? R.combo + 1 : 0; R.comboT = 80;
  SFX.coin(R.combo); sparkle(x, y, ['#ffd23f', '#fff3a8', '#fff'], 4 + Math.min(R.combo, 6), 1.1); ring(x, y, '#ffd23f', 9 + Math.min(R.combo, 8) * 1.5);
  if (R.combo > 0 && R.combo % 5 === 4) { R.coins++; popup('+1 \u2605', x - 12, y - 16, '#fff3a8'); sparkle(x, y, ['#fff', '#ffd23f'], 10, 2, 5); }
}
function landFx(p, vy) {   // the pig lands: squash, dust and a soft thud (a big drop also shakes the screen a little)
  const s = clamp((vy - 1.4) / 4.5, 0, 1);
  p.sqx = 1 + 0.2 * s + 0.04; p.sqy = 1 - 0.2 * s - 0.04;
  puff(p.x + p.w / 2, p.y + p.h, 1 + Math.round(s * 3)); SFX.land(s); if (s > 0.55) addShake(s * 2.4);
  R.chain = 0;
}

// ---------------- level physics ----------------
const GRAV = 0.28, JUMPV = 5.8, MAXV = 1.95;   // (the run speed was 1.7 before the "juice" update: 15% faster; jump height / gravity unchanged)
const solidAt = (tx, ty) => { if (tx < 0 || tx >= R.cols) return true; if (ty < 0 || ty >= ROWS) return false; return R.grid[ty][tx] !== 0; };

// Would the pig land on something solid if it held direction `dir` (-1 left, 0 nothing, 1 right) for the rest of this jump? (same air physics as the real thing)
function botLands(p, dir) {
  let x = p.x, y = p.y, vx = p.vx, vy = p.vy;
  for (let i = 0; i < 100; i++) {
    if (dir) { if (Math.sign(vx) !== dir) vx += dir * 0.23; vx += dir * 0.23; } else { vx *= 0.96; if (Math.abs(vx) < 0.05) vx = 0; }
    vx = clamp(vx, -MAXV, MAXV);
    const nx = x + vx, wx = Math.floor((vx > 0 ? nx + p.w : nx) / TS);
    let blocked = false;
    if (vx) for (let ty = Math.floor(y / TS); ty <= Math.floor((y + p.h - 0.01) / TS); ty++) if (solidAt(wx, ty)) blocked = true;
    if (blocked) vx = 0; else x = nx;
    vy = Math.min(vy + GRAV, 6); y += vy;
    if (vy > 0) { const ty = Math.floor((y + p.h) / TS); for (let tx = Math.floor(x / TS); tx <= Math.floor((x + p.w - 0.01) / TS); tx++) if (solidAt(tx, ty)) return true; }
    else if (vy < 0 && solidAt(Math.floor((x + p.w / 2) / TS), Math.floor(y / TS))) vy = 0;
    if (y > ROWS * TS) return false;
  }
  return true;
}

function botInput() {
  const p = R.player, out = { left: false, right: true, jump: false, hold: true }, cx = p.x + p.w / 2;
  if (R.slide) return out;   // the rainbow slide runs by itself: the bot just lets it carry it into the dots and answers the questions
  // a rainbow bridge about to close: wait on solid ground (never step onto one that is flickering or gone)
  for (const b of R.bridges) {
    const ahead = b.x0 * TS - (p.x + p.w), onIt = p.x + p.w > b.x0 * TS && p.x < (b.x1 + 1) * TS;
    if (!onIt && p.onGround && ahead > -2 && ahead < 22 && p.x < b.x0 * TS && b.st !== 'open') { out.right = false; out.hold = false; return out; }
    if (!onIt && p.onGround && ahead > -2 && ahead < 22 && p.x < b.x0 * TS && bridgeLeft(b) < ((b.x1 - b.x0 + 3) * TS) / MAXV + 20) { out.right = false; out.hold = false; return out; }
  }
  const want = R.spec.targets[R.next];
  let wb = null;
  for (const b of R.bubbles) if (!b.taken && !b.decoy && b.n === want && (!wb || Math.abs(b.x - cx) < Math.abs(wb.x - cx))) wb = b;   // the real bubble (a decoy that happens to show the same number may be out of reach)
  let bubbleJump = false;
  if (wb) {
    const dx = wb.x - cx;
    if (dx < -8 && -dx < 160) { out.left = true; out.right = false; if (p.onGround && p.vx < -1.4 && -dx < 30) bubbleJump = true; }
    else if (dx > 0 && dx < 28 && p.onGround && p.vx > 1.4) bubbleJump = true;
  }
  const d = out.left ? -1 : 1, fxp = d > 0 ? p.x + p.w : p.x, feetRow = Math.floor((p.y + p.h - 1) / TS);
  const wall = solidAt(Math.floor((fxp + d * 12) / TS), feetRow) || solidAt(Math.floor((fxp + d * 3) / TS), feetRow);
  const gap = p.onGround && !solidAt(Math.floor((fxp + d * 2) / TS), Math.floor((p.y + p.h + 1) / TS));
  let foeJump = false;
  for (const e of R.enemies) if (e.alive && !FLY.has(e.type)) { const ahead = (e.x + e.w / 2 - cx) * d; if (ahead > 6 && ahead < 38 && Math.abs(e.y - p.y) < 22) foeJump = true; }
  // the real bubble is clearly above us: head for the next ledge (1-3 tiles up) on the way to it, and hop onto it
  let ledgeJump = false;
  if (wb && p.onGround && p.y + p.h - wb.y > 40) {
    const dt = wb.x >= cx ? 1 : -1, tx0 = Math.floor(cx / TS), fr = Math.floor((p.y + p.h + 0.5) / TS);
    let ledge = null, dl = dt;
    const find = (dir, kmax) => {
      for (let k = 1; k <= kmax; k++) for (let up = 1; up <= 3; up++) {
        const tx = tx0 + dir * k, ty = fr - up;
        if (solidAt(tx, ty) && !solidAt(tx, ty - 1) && !solidAt(tx, ty - 2)) return { tx, up };
      }
      return null;
    };
    ledge = find(dt, 4);
    // stuck right under a high bubble with no ledge close by: the stairs up may start further away, even behind us. Commit to that walk (or the next step flips it back).
    if (!ledge && R.botLedge && R.t < R.botLedge.t && R.botLedge.fr === fr) { ledge = find(R.botLedge.dir, 12); if (ledge) dl = R.botLedge.dir; else R.botLedge = null; }
    else if (!ledge && p.y + p.h - wb.y > 70 && Math.abs(wb.x - cx) < 40) for (const dir of [-dt, dt]) { ledge = find(dir, 12); if (ledge) { dl = dir; R.botLedge = { dir, fr, t: R.t + 300 }; break; } }
    if (ledge) {
      let head = true; for (let r = fr - 1; r >= fr - 1 - ledge.up - 1; r--) if (solidAt(tx0, r)) head = false;   // no ceiling right above us
      out.left = dl < 0; out.right = dl > 0;
      const edge = dl > 0 ? ledge.tx * TS - (p.x + p.w) : p.x - (ledge.tx + 1) * TS;
      if (head && edge <= 24) ledgeJump = true;
    }
  }
  if (p.onGround && (wall || gap || bubbleJump || foeJump || ledgeJump)) out.jump = true;
  // in the air (small clouds!): steer like a player would; if carrying on would miss every ledge, let go of the key or turn back
  if (!p.onGround) {
    if (R.botLedge && R.t < R.botLedge.t) { out.left = R.botLedge.dir < 0; out.right = R.botLedge.dir > 0; }   // mid-jump towards the stairs we committed to
    const dir = out.left ? -1 : 1;
    if (!botLands(p, dir)) for (const alt of [0, -dir]) if (botLands(p, alt)) { out.left = alt < 0; out.right = alt > 0; break; }
  }
  return out;
}

function updateFoes() {
  for (const e of R.enemies) {
    if (!e.alive) { if (e.sq > 0) e.sq--; continue; }
    e.t++;
    if (FLY.has(e.type)) { const sk = e.type === 'skull'; e.x += e.vx; e.y = e.baseY + Math.sin(e.t * (sk ? 0.09 : 0.06)) * (sk ? 14 : 8); }
    else if (e.type === 'kappa' || e.type === 'slime') {
      const hop = e.type === 'slime';
      e.x += e.vx * (e.air && hop ? 1.7 : 1);
      if (!e.air && e.t % (hop ? 95 : 120) === 70) { e.vy = hop ? -3.3 : -2.7; e.air = true; }
      if (e.air) { e.vy += 0.18; e.y += e.vy; if (e.y >= e.baseY) { e.y = e.baseY; e.vy = 0; e.air = false; } }
    } else if (e.type === 'podo') { // leaps out of the lava every few seconds
      const cyc = e.t % 170;
      e.y = cyc < 100 ? e.baseY : e.baseY - Math.sin(((cyc - 100) / 70) * Math.PI) * 62;
      continue;
    } else e.x += e.vx;
    if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); } else if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
  }
}

// ---- power-ups: shuriken flower + super star ----
function spawnItem(kind, tx, ty) {
  SFX.itemPop(); sparkle(tx * TS + 8, ty * TS + 4, ['#fff', '#ffd23f'], 8, 1.4); ring(tx * TS + 8, ty * TS + 6, '#fff', 20);
  R.items.push({ kind, x: tx * TS + 2, y: ty * TS + 2, w: 12, h: 12, vx: 0, vy: 0, state: 'rise', t: 0, life: kind === 'star' ? 720 : 6000, dir: R.player.face || 1 });
}
// What lies ahead of the pig (the next ~19 tiles)? The power-up picker uses this so a reward is useful where it is found.
function powerContext() {
  const p = R.player, x0 = p.x, x1 = p.x + 300, cxp = p.x + p.w / 2;
  const c = { foes: 0, hardCoins: 0, highGoals: 0, pits: 0, bricks: 0, toGate: R.d.flagX - cxp, left: R.spec.targets.length - R.next, timeFrac: R.timeLeft / 60 / (R.spec.time || 180) };
  for (const e of R.enemies) if (e.alive && e.x + e.w > x0 && e.x < x1) c.foes++;
  // something is "out of reach" when it hangs high above the floor, or above a pit: nothing to stand on below it
  const floorBelow = (tx, ty) => { for (let r = Math.max(0, ty); r < ROWS; r++) if (R.grid[r] && R.grid[r][tx]) return r; return -1; };
  const outOfReach = (x, y) => { const tx = Math.floor(x / TS), ty = Math.floor(y / TS), f = floorBelow(tx, ty); return f < 0 || (f * TS - y) > 56; };
  for (const k of R.coinsList) if (!k.got && k.x > x0 && k.x < x1 && outOfReach(k.x, k.y)) c.hardCoins++;
  for (const b of R.bubbles) if (!b.taken && !b.decoy && b.x > x0 && b.x < x1 && outOfReach(b.x, b.y)) c.highGoals++;
  for (let tx = Math.max(0, Math.floor(x0 / TS)); tx < Math.min(R.cols, Math.ceil(x1 / TS)); tx++) {
    if (!R.grid[GROUND][tx]) c.pits++;
    for (let ty = 4; ty < GROUND; ty++) if (R.grid[ty][tx] === T.BRICK) c.bricks++;
  }
  return c;
}
// how well a power-up fits the situation (0 = useless right now, 1 = neutral, bigger = great)
const POWER_FIT = {
  flower: c => 0.25 + 1.1 * Math.min(c.foes, 3),                                           // shuriken: needs something to shoot
  star: c => 0.5 + 0.7 * Math.min(c.foes, 3) + 0.2 * Math.min(c.pits, 3),
  ninja: c => c.foes ? 0.5 + 0.9 * Math.min(c.foes, 3) : 0.15,                              // a buddy that fights
  car_key: c => (c.toGate > 330 ? 0.4 + 0.5 * Math.min(c.foes, 3) : 0),                    // needs a long road
  magnet: c => (c.hardCoins ? 0.6 + 1.2 * Math.min(c.hardCoins, 4) : 0.05),                // coins you could not grab otherwise
  spring: c => 0.35 + 1.3 * Math.min(c.highGoals + (c.hardCoins > 2 ? 1 : 0), 2),
  fart_box: c => 0.25 + 0.9 * Math.min(c.pits, 2) + 0.6 * Math.min(c.highGoals, 2),
  hammer: c => (c.bricks >= 4 ? 0.6 + 0.12 * Math.min(c.bricks, 12) : 0.1),
  hourglass: c => (c.timeFrac > 0.7 ? 0.1 : c.timeFrac > 0.4 ? 0.9 : 2.8),
  shield: c => (c.toGate < 230 || c.left <= 0 ? 0 : 0.3 + 0.8 * Math.min(c.foes, 3)),     // pointless right before the gate
};
function pickPowerKind() {
  const base = R.spec.powerPool || [{ kind: 'flower', w: 2 }, { kind: 'star', w: 1 }];
  const rnd = mulberry32(((R.runSeed * 97 + R.quizCount * 31) ^ 0x9e3779b9) >>> 0);
  const have = { flower: R.flower, star: R.star > 0, shield: R.shield, magnet: R.magnetT > 360, spring: R.springT > 450, hammer: R.hammerT > 300, ninja: R.ninjaT > 400, car_key: R.carT > 0, fart_box: R.fartT > 0 };
  const ctx = powerContext();
  let pool = base.filter(e => !have[e.kind]).map(e => ({ kind: e.kind, w: e.w * (POWER_FIT[e.kind] ? POWER_FIT[e.kind](ctx) : 1) })).filter(e => e.w > 0.001);
  if (!pool.length) pool = base.filter(e => !have[e.kind] && e.kind !== 'shield').length ? base.filter(e => !have[e.kind] && e.kind !== 'shield') : base;
  return pickFromPool(pool, rnd);
}
const POWER_MSG = {
  flower: 'got_flower', star: 'got_star', spring: 'got_spring', magnet: 'got_magnet', hourglass: 'got_hourglass',
  shield: 'got_shield', car_key: 'got_car', fart_box: 'got_fart', ninja: 'got_ninja', hammer: 'got_hammer',
};
// only one power-up is active at a time (the combinations made no sense): a new pickup replaces the old one.
// The hourglass is instant, so it neither counts as active nor replaces anything.
function clearPowers() {
  R.flower = false; R.shield = false; R.springT = R.magnetT = R.ninjaT = R.carT = R.fartT = R.hammerT = 0; R.hammerSwing = 0; R.jetDir = 0;
  if (R.star > 0) { R.star = 0; if (bgm.name === 'star') playBgm(bgmName(R.boss ? 'boss' : 'level')); }
}
const JET_TICKS = 600;
function givePower(kind, x, y) {
  const p = R.player;
  const msg = POWER_MSG[kind] || 'got_flower';
  if (kind === 'flower' && R.flower) { R.coins += 3; popup('+3', x, y, '#ffd23f'); SFX.coin(); return; }   // already holding one: a coin bonus instead
  if (kind !== 'hourglass') clearPowers();
  juicePower(kind, p.x + p.w / 2, p.y + 6); p.sqx = 0.88; p.sqy = 1.15;
  if (kind === 'flower') {
    R.flower = true; SFX.power('flower'); popup(tr(msg), x - 40, y - 8, '#ff8fb1'); spark(p.x + 5, p.y + 6, ['#ff4d6d', '#ff9bb0', '#fff'], 14, 1.5);
    return;
  }
  if (kind === 'star') {
    R.star = 480; SFX.starPower(); playBgm('star'); popup(tr(msg), x - 50, y - 8, '#ffd23f'); spark(p.x + 5, p.y + 6, ['#ffd23f', '#fff6b0', '#fff'], 16, 1.6);
    return;
  }
  SFX.power(kind);
  if (kind === 'spring') { R.springT = 900; popup(tr(msg), x - 50, y - 8, '#74c0fc'); }
  else if (kind === 'magnet') { R.magnetT = 720; popup(tr(msg), x - 50, y - 8, '#ffd43b'); }
  else if (kind === 'hourglass') { R.timeLeft += 15 * 60; R.lastSec = Math.ceil(R.timeLeft / 60); R.hourglassFlash = 90; popup(tr(msg), x - 40, y - 8, '#fab005'); SFX.tick(); }
  else if (kind === 'shield') { R.shield = true; popup(tr(msg), x - 40, y - 8, '#4dabf7'); SFX.shield(); }
  else if (kind === 'car_key') { R.carT = 600; R.carLights = true; popup(tr(msg), x - 60, y - 8, '#e03131'); }
  else if (kind === 'fart_box') { R.fartT = JET_TICKS; R.jetDir = -1; p.vy = Math.min(p.vy, -2.4); p.onGround = false; popup(tr(msg), x - 55, y - 8, '#82c91e'); }
  else if (kind === 'ninja') { R.ninjaT = 780; popup(tr(msg), x - 55, y - 8, '#ff8fb1'); }
  else if (kind === 'hammer') { R.hammerT = 600; popup(tr(msg), x - 55, y - 8, '#e8590c'); }
  spark(p.x + 5, p.y + 6, ['#ffd23f', '#fff', '#a6f07a'], 12, 1.4);
}
function toggleCarLights() {
  if (!R || R.carT <= 0) return;
  R.carLights = !R.carLights; SFX.click();
  popup(tr(R.carLights ? 'car_lights_on' : 'car_lights_off'), R.player.x - 30, R.player.y - 20, R.carLights ? '#fff6b0' : '#adb5bd');
}
function updateItems() {
  const p = R.player;
  for (const it of R.items) {
    it.t++; it.life--;
    if (it.state === 'rise') { it.y -= 1; if (it.t >= 14) { it.state = 'move'; it.vy = 0; if (it.kind === 'star') it.vx = it.dir * 0.85; } }
    else {
      it.vy = Math.min(it.vy + 0.2, 4); it.y += it.vy; it.x += it.vx;
      const ty = Math.floor((it.y + it.h) / TS), cxT = Math.floor((it.x + it.w / 2) / TS);
      if (ty >= GROUND && it.vy >= 0 && solidAt(cxT, ty)) { it.y = ty * TS - it.h; it.vy = it.kind === 'star' ? -2.7 : 0; }
      if (it.vx) { const ax = Math.floor((it.x + (it.vx > 0 ? it.w : 0)) / TS), ay = Math.floor((it.y + it.h - 2) / TS); if (ay >= GROUND && solidAt(ax, ay)) it.vx = -it.vx; }
    }
    if (it.y > ROWS * TS + 20 || it.life <= 0) it.dead = true;
    else if (it.state !== 'rise' && p.x < it.x + it.w && p.x + p.w > it.x && p.y < it.y + it.h && p.y + p.h > it.y) { it.dead = true; givePower(it.kind, it.x, it.y - 6); }
  }
  R.items = R.items.filter(it => !it.dead);
}
const canThrow = () => !!R && (R.flower || R.eggs > 0 || (R.carT > 0 && !R.boss));
function throwShuriken() {
  if (!R || scene !== 'level' || R.shotCool > 0 || R.shots.length >= 2 || R.finish) return;
  const p = R.player;
  if (R.boss) { // in the boss arena you throw eggs
    if (R.eggs <= 0 || R.boss.phase !== 'fight') return;
    R.eggs--; R.shots.push({ x: p.x + p.w / 2 + p.face * 6, y: p.y + 5, vx: p.face * 3.2, t: 0, egg: true });
    R.shotCool = 14; SFX.egg(); return;
  }
  if (!R.flower && !(R.ninjaT > 0)) return;
  R.shots.push({ x: p.x + p.w / 2 + p.face * 6, y: p.y + 6, vx: p.face * 3.4, t: 0 });
  R.shotCool = 16; SFX.throwStar();
}
function killFoe(e, cause) {
  e.alive = false; e.sq = 24; R.coins++; SFX.stomp();
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  spark(cx, cy, cause === 'star' ? ['#ffd23f', '#fff6b0', '#fff'] : ['#e8eefc', '#ff5a5a', '#fff'], 10);
  sparkle(cx, cy, ['#fff', '#ffd23f', '#ff8fb1'], 6, 1.8); ring(cx, cy, '#fff', 20);
  if (cause === 'stomp') { addShake(2.6); hitStop(3); puff(cx, e.y + e.h, 4); } else { addShake(cause === 'star' ? 1.6 : 1); hitStop(1); }
  popup('+1', e.x, e.y - 8, '#ffd23f');
}
function updateShots() {
  for (const s of R.shots) {
    s.t++; s.x += s.vx;
    if (!s.egg && R.grid[Math.floor(s.y / TS)]?.[Math.floor(s.x / TS)] === T.TARGET) { hitTarget(Math.floor(s.x / TS), Math.floor(s.y / TS)); s.dead = true; continue; }
    if (s.t > 75 || solidAt(Math.floor(s.x / TS), Math.floor(s.y / TS))) { s.dead = true; spark(s.x, s.y, s.egg ? ['#fffaf0', '#ffe9c4'] : ['#e8eefc'], 4, 0.8); continue; }
    if (s.egg) { // eggs only hurt the boss
      const B = R.boss;
      if (B && B.phase === 'fight' && s.x > B.x && s.x < B.x + B.w && s.y > B.y && s.y < B.y + B.h) { s.dead = true; bossHurt('egg'); }
      continue;
    }
    for (const e of R.enemies) if (e.alive && e.type !== 'dots' && s.x > e.x - 3 && s.x < e.x + e.w + 3 && s.y > e.y - 3 && s.y < e.y + e.h + 3) { killFoe(e, 'shuriken'); s.dead = true; break; }
  }
  R.shots = R.shots.filter(s => !s.dead);
}

function hurtPlayer(fromX) {
  const p = R.player;
  if (R.invuln > 0 || R.star > 0) return;
  addShake(3.5); hitStop(3);
  if (R.carT > 0) { R.carT = 0; R.invuln = 50; SFX.shield(); popup(tr('power_lost'), p.x - 20, p.y - 14, '#e03131'); return; }
  if (R.shield) {
    R.shield = false; R.invuln = 70; p.vx = p.x + p.w / 2 < fromX ? -2 : 2; p.vy = -2.2; p.onGround = false;
    SFX.shield(); popup(tr('power_lost'), p.x - 20, p.y - 14, '#4dabf7'); spark(p.x + 5, p.y + 8, ['#4dabf7', '#fff'], 10);
    return;
  }
  if (R.flower) { // the flower takes the hit: no time lost
    R.flower = false; R.invuln = 70; p.vx = p.x + p.w / 2 < fromX ? -2 : 2; p.vy = -2.4; p.onGround = false;
    SFX.shield(); popup(tr('power_lost'), p.x - 20, p.y - 14, '#ff8fb1'); spark(p.x + 5, p.y + 8, ['#ff4d6d', '#ff9bb0', '#fff'], 12, 1.4);
    return;
  }
  p.vx = p.x + p.w / 2 < fromX ? -2.4 : 2.4; p.vy = -2.8; p.onGround = false;
  R.invuln = 70; R.timeLeft = Math.max(0, R.timeLeft - 300); R.flash = 16; R.timeHit = 45;
  addShake(6); hitStop(2); FX.vig = 1; p.sqx = 1.2; p.sqy = 0.82;
  SFX.hurt(); popup(tr('hit'), p.x, p.y - 14, '#ff5a5a'); spark(p.x + 5, p.y + 8, ['#ff5a5a', '#fff'], 10, 1.4);
}
function timeUp() {
  R.timeLeft = 0; R.bossLost = false; stopBgm(); SFX.timeup(); addShake(6); QZ = null; setScene('timeup');
}
// after a failure: retry the level, or just the boss arena if the boss won
function retryAfterFail() { if (R && R.bossLost) enterBoss(); else startLevel(R.idx); }

// ---------------- boss fight ----------------
// The boss arena replaces the level once the challenge is done. Being hit by the boss's attack (fire / potatoes)
// triggers a question: right = the boss is hurt, wrong = you lose a heart. Eggs from the baskets hurt it directly.
// Three hurts of either kind defeat it. The level clock is frozen here.
const BOSS_W = 22, BOSS_H = 28;
function bossHp() { return save.difficulty === 'hard' ? 5 : save.difficulty === 'easy' ? 3 : 4; }
// how the boss behaves on its last life: advance = px it steps toward the pig, sway = wider patrol, speed = patrol tempo,
// hop = Fried Chicken's hop chance per tick, combo = multi-shot attacks, aim = an aimed / extra third shot
function bossRage() {
  return save.difficulty === 'hard' ? { advance: 110, sway: 30, speed: 1.5, hop: 0.03, combo: true, aim: true }
    : save.difficulty === 'easy' ? { advance: 25, sway: 0, speed: 1, hop: 0.016, combo: false, aim: false }
    : { advance: 65, sway: 14, speed: 1.25, hop: 0.02, combo: true, aim: false };
}
function enterBoss() {
  // the arena is as wide as the whole view (more than one screen's worth on wide phones)
  const spec = R.spec, A = buildBossArena(Math.max(ARENA_COLS, Math.ceil((LW + 2 * EXW) / TS)));
  R.d = { ...R.d, ...A }; R.cols = A.cols; R.grid = A.grid.map(r => r.slice());
  R.bubbles = []; R.coinsList = []; R.enemies = []; R.items = []; R.shots = []; R.pops = []; R.parts = [];
  { const [lo, hi] = camRange(); R.cam = (lo + hi) / 2; }
  R.bridges = []; R.door = null; R.finish = null; R.checkX = 2 * TS; R.banner = 0; R.flower = false; R.star = 0; R.springT = R.magnetT = R.ninjaT = R.carT = R.fartT = R.hammerT = 0; R.shield = false; R.hammerSwing = 0; R.hourglassFlash = 0;
  R.eggs = 0; R.hearts = 3; R.bossLost = false; R.invuln = 60; R.shotCool = 0;
  const p = R.player; p.x = 2 * TS; p.y = GROUND * TS - p.h; p.vx = p.vy = 0; p.onGround = true; p.face = 1; jumpBuf = 0;
  const bk = (tx) => ({ x: tx * TS + TS / 2, y: 11 * TS, ready: true, cd: 0 });
  const off = ((A.cols - ARENA_COLS) >> 1);
  R.boss = {
    kind: spec.boss, x: A.cols * TS - 40, y: GROUND * TS - BOSS_H, w: BOSS_W, h: BOSS_H, phase: 'intro', t: 0, dmg: 0, hurtT: 0, qn: 0,
    shotT: 80, wind: 0, windKind: 0, projs: [], returns: [], lastHit: '', queue: [], advance: 0, rage: false, baskets: [bk(6 + off), bk(13 + off)],
    rng: mulberry32((R.runSeed ^ 0xb055) >>> 0), shake: 0,
    homeX: A.cols * TS - 40, patrolT: 0, hopT: 0, maxHp: bossHp(),
  };
  C = null; QZ = null; hudEl.textContent = tr('boss_name_' + spec.boss);
  setAmb(R.th.pal.amb); setScene('level'); playBgm(bgmName('boss')); SFX.roar();
}
function tickBoss() {
  const B = R.boss, p = R.player, fried = B.kind === 'fried';
  B.t++; if (B.shake > 0) B.shake--;
  // egg baskets (they refill after a while)
  for (const b of B.baskets) {
    if (!b.ready) { if (--b.cd <= 0) b.ready = true; continue; }
    if (R.eggs < 3 && Math.abs(b.x - (p.x + p.w / 2)) < 12 && p.y + p.h > b.y - 14 && p.y + p.h <= b.y + 6) {
      b.ready = false; b.cd = 420; R.eggs = Math.min(3, R.eggs + 1); SFX.power(); popup(tr('got_eggs'), b.x - 50, b.y - 26, '#fffaf0'); spark(b.x, b.y - 6, ['#fffaf0', '#ffe9c4', '#ffd23f'], 10, 1.2);
    }
  }
  if (B.phase === 'intro') { if (B.t >= 130) { B.phase = 'fight'; B.t = 0; } return; }
  if (B.phase === 'dying') {
    if (B.t % 6 === 0) spark(B.x + Math.random() * B.w, B.y + Math.random() * B.h, ['#ffd23f', '#ff6b00', '#fff', '#e63946'], 6, 1.8);
    if (B.t === 1) { stopBgm(); SFX.boom(); burstUI(UW / 2, 260, 60); }
    if (B.t === 110) { B.defeated = true; SFX.flag(); }
    if (B.t >= 150) { R.boss = null; finishLevel(); }
    return;
  }
  if (B.phase === 'hurt') { B.hurtT--; if (B.hurtT <= 0) { B.phase = 'fight'; B.shotT = 70; } }
  if (B.phase === 'fight') {
    B.patrolT++;
    // on its last life the boss gets angry: it steps forward, patrols wider and (below) attacks more cleverly; how much depends on the difficulty
    const lv = bossRage(), adv = B.rage ? lv.advance : 0;
    B.advance += (adv - B.advance) * 0.015;
    const px = B.homeX - B.advance + Math.sin(B.patrolT * 0.02 * lv.speed) * (28 + (B.rage ? lv.sway : 0));
    B.x += (px - B.x) * 0.08;
    if (B.rage && B.t % 7 === 0) spark(B.x + Math.random() * B.w, B.y + B.h * 0.35, ['#ff6b00', '#ffd23f', '#e63946'], 2, 0.7);
    for (const qd of B.queue) if (--qd.t <= 0) { qd.fn(); qd.dead = true; }   // follow-up shots of a combo
    B.queue = B.queue.filter(qd => !qd.dead);
    if (fried && B.hopT <= 0 && B.rng() < (B.rage ? lv.hop : 0.012) && p.x < B.x - 20) {
      B.hopT = 45; B.vy = -4.2;
    }
    if (B.hopT > 0) {
      B.hopT--; B.vy = (B.vy || 0) + 0.22; B.y += B.vy;
      const floor = GROUND * TS - B.h;
      if (B.y >= floor) { B.y = floor; B.vy = 0; }
    }
  }
  // attacks
  if (B.phase === 'fight') {
    if (B.wind > 0) { // winding up: the boss rears back so the child can see it coming
      if (--B.wind === 0) bossShoot();
    } else if (--B.shotT <= 0) { B.wind = 38; B.windKind = B.rng() < 0.5 ? 0 : 1; SFX.roar(); }
  }
  // projectiles
  for (const pr of B.projs) {
    pr.t++;
    if (pr.kind === 'bolt') {   // the Thunderbird's lightning: a warning on the floor first, then a strike down the whole column
      if (pr.t === pr.warn) { SFX.zap(); B.shake = Math.max(B.shake, 8); addShake(2.5); }
      if (pr.t > pr.warn + pr.strike) pr.dead = true;
      else if (pr.t >= pr.warn && B.phase === 'fight' && p.x < pr.x + pr.w / 2 && p.x + p.w > pr.x - pr.w / 2) { pr.dead = true; bossHit(pr.x, 'bolt'); }
      continue;
    }
    if (pr.kind === 'fire' || pr.kind === 'feather') { pr.x += pr.vx; pr.y += pr.vy || 0; if (pr.y > GROUND * TS) pr.dead = true; }
    else { // potatoes: lobbed, bouncing, then rolling
      pr.x += pr.vx; pr.vy += 0.13; pr.y += pr.vy;
      const floor = GROUND * TS - pr.h;
      if (pr.y >= floor) { pr.y = floor; if (pr.bounces < 3) { pr.vy = -Math.abs(pr.vy) * 0.62; pr.bounces++; SFX.lob(); } else pr.vy = 0; }
    }
    if (pr.x < -20) pr.dead = true;
    if (!pr.dead && B.phase === 'fight' && p.x < pr.x + pr.w && p.x + p.w > pr.x && p.y < pr.y + pr.h && p.y + p.h > pr.y) { pr.dead = true; bossHit(pr.x, pr.kind); }
  }
  B.projs = B.projs.filter(q => !q.dead);
  // touching the boss counts as a hit too
  if (B.phase === 'fight' && p.x < B.x + B.w - 3 && p.x + p.w > B.x + 3 && p.y < B.y + B.h && p.y + p.h > B.y) bossHit(B.x + B.w / 2, 'touch');
  // shots sent back by a right answer: they fly to the boss, and the hit lands when they arrive
  for (const r of B.returns) {
    const tx = B.x + B.w / 2, ty = B.y + B.h / 2;
    if (r.t < r.dur) r.t++;
    const k = r.t / r.dur;
    r.x = r.x0 + (tx - r.x0) * k; r.y = r.y0 + (ty - r.y0) * k - Math.sin(k * Math.PI) * 26;
    if (r.t % 3 === 0) spark(r.x, r.y, r.kind === 'fire' ? ['#ffd23f', '#ff6b00'] : ['#fffaf0', '#ffd23f'], 2, 0.5);
    if (r.t >= r.dur) {
      if (B.phase === 'fight') { r.dead = true; spark(tx, ty, ['#ffd23f', '#ff6b00', '#fff'], 18, 2.2); bossHurt('answer'); }
      else if (B.phase === 'dying') r.dead = true;   // (another hit already finished the boss)
    }   // while the boss is still blinking from an egg, the shot waits at the boss
  }
  B.returns = B.returns.filter(r => !r.dead);
}
// a right answer sends the very thing that hit the pig (fireball / potato, or an egg after a touch) back at the boss
function sendBack() {
  const B = R.boss, p = R.player;
  B.returns.push({ kind: ['fire', 'potato', 'feather'].includes(B.lastHit) ? B.lastHit : B.lastHit === 'bolt' ? 'orb' : 'egg', x0: p.x + p.w / 2, y0: p.y + 6, x: p.x + p.w / 2, y: p.y + 6, t: 0, dur: 34 });
  SFX.lob(); popup(tr('boss_back'), p.x - 24, p.y - 22, '#ffd23f');
}
// the Thunderbird (World 3): lightning that strikes where the pig stood (a warning shows on the floor first), and aimed storm feathers
function stormShoot() {
  const B = R.boss, p = R.player, lv = bossRage(), spd = save.difficulty === 'hard' ? 0.35 : 0.25, hard = save.difficulty === 'hard';
  const after = (t, fn) => B.queue.push({ t, fn });
  const warn = B.rage ? 32 : 44;
  const bolt = x => { B.projs.push({ kind: 'bolt', x: clamp(x, 14, R.cols * TS - 14), y: 0, w: 14, h: GROUND * TS, warn, strike: 14, t: 0 }); };
  const feather = (vyFix, vxMul = 1) => {
    const vx = -(1.35 + spd * B.dmg) * vxMul, y0 = B.y + 8, px = p.x + p.w / 2, py = p.y + p.h / 2, ticks = Math.max(12, (B.x - px) / -vx);
    const vy = vyFix ?? clamp((py - y0) / ticks, -1.1, 1.1);
    B.projs.push({ kind: 'feather', x: B.x - 8, y: y0, w: 12, h: 6, vx, vy, t: 0 }); SFX.fire();
  };
  if (B.windKind === 0) {   // lightning
    bolt(p.x + p.w / 2);
    if (B.rage && lv.combo) { after(26, () => bolt(p.x + p.w / 2)); if (lv.aim) after(52, () => bolt(p.x + p.w / 2 + (p.face > 0 ? 30 : -30))); }
    else if (B.dmg >= 2) after(14, () => bolt(p.x + p.w / 2 + (B.rng() < 0.5 ? -40 : 40)));
  } else {   // feathers
    feather();
    if (B.rage && lv.combo) { feather(-0.5, 0.9); feather(0.5, 1.1); if (lv.aim) after(34, () => feather()); }
    else if (B.dmg >= 2) after(16, () => feather());
  }
  B.shotT = Math.max(60, (hard ? 150 : 190) - 26 * B.dmg) + Math.floor(B.rng() * 40);
}
function bossShoot() {
  if (R.boss.kind === 'storm') { stormShoot(); return; }
  const B = R.boss, p = R.player, fried = B.kind === 'fried';
  const spd = save.difficulty === 'hard' ? 0.35 : 0.25, lv = bossRage();
  const fire = (y, vx, vy = 0) => { B.projs.push({ kind: 'fire', x: B.x - 8, y, w: 11, h: 8, vx, vy, t: 0 }); SFX.fire(); };
  const lob = m => {   // a potato lobbed at where the pig stands; m stretches the throw (a fan of potatoes lands short / long)
    const vy = -3.1 - B.rng() * 0.9, air = (2 * Math.abs(vy)) / 0.13, dx = B.x - (p.x + p.w / 2);
    const vx = -clamp((dx / air) * (0.85 + B.rng() * 0.3) * m, 0.7, 2.4);
    B.projs.push({ kind: 'potato', x: B.x - 6, y: B.y + 4, w: 9, h: 9, vx, vy, bounces: 0, t: 0 }); SFX.lob();
  };
  const later = (t, fn) => B.queue.push({ t, fn });
  if (!fried) {
    const low = B.windKind === 0, lowY = GROUND * TS - 9, highY = GROUND * TS - 31;
    if (B.rage && lv.combo) {
      // angry: a low fireball, then a high one a moment later (jump the first, land under the second) - on hard a third one is aimed at the pig
      fire(lowY, -(1.5 + spd * B.dmg));
      later(20, () => fire(highY, -(1.5 + spd * B.dmg)));
      if (lv.aim) later(44, () => {
        const px = p.x + p.w / 2, py = p.y + p.h / 2, vx = -(1.7 + spd * B.dmg), ticks = Math.max(10, (B.x - px) / -vx);
        fire(GROUND * TS - 20, vx, clamp((py - (GROUND * TS - 16)) / ticks, -1, 0.6));
      });
    } else if (B.windKind === 1 && B.rng() < 0.35) {
      fire(lowY, -(1.2 + spd * B.dmg)); fire(highY, -(1.1 + spd * B.dmg));
    } else fire(low ? lowY : highY, -(1.45 + spd * B.dmg));
  } else {
    lob(1);
    if (B.rage && lv.combo) { later(18, () => lob(0.8)); if (lv.aim) later(36, () => lob(1.25)); }   // angry: a fan of potatoes, landing short and long
  }
  B.shotT = Math.max(55, (save.difficulty === 'hard' ? 150 : 190) - 28 * B.dmg) + Math.floor(B.rng() * 40);
}
function bossHit(fromX, kind = 'touch') {
  const B = R.boss, p = R.player;
  if (!B || B.phase !== 'fight' || R.invuln > 0 || scene !== 'level') return;
  B.lastHit = kind;
  R.invuln = 110; R.flash = 16; B.projs = []; B.queue = []; B.wind = 0; B.shotT = 90;
  p.vx = p.x + p.w / 2 < fromX ? -2.4 : 2.4; p.vy = -2.8; p.onGround = false;
  SFX.burn(); spark(p.x + 5, p.y + 8, ['#ff6b00', '#ffd23f', '#fff'], 12, 1.5);
  openBossQuiz();
}
function openBossQuiz() {
  const B = R.boss, rng = mulberry32(((R.runSeed * 131 + (B.qn++) * 977 + 5) ^ 0x5bd1e995) >>> 0);
  const kinds = R.spec.blockKinds || BLOCK_KINDS;
  const q = freshQuestion(kinds[Math.floor(rng() * kinds.length)], rng);
  QZ = makeChoice(q, ok => {
    QZ = null; setScene('level');
    if (R.hearts <= 0) { bossLost(); return; }
    if (ok) sendBack();
  }, 'boss');
  setScene('quiz'); readSoon(QZ);
}
function bossHurt(src) { // a correct answer or an egg: the boss takes one hit
  const B = R.boss; if (!B || B.phase !== 'fight') return;
  B.dmg++; B.projs = []; B.queue = []; B.wind = 0; B.shake = 30; SFX.splat(); addShake(6); hitStop(4); sparkle(B.x + B.w / 2, B.y + B.h / 2, ['#fff', '#ffd23f', '#ff8fb1'], 18, 2.6, 5); ring(B.x + B.w / 2, B.y + B.h / 2, '#fff', 40);
  spark(B.x + B.w / 2, B.y + 10, ['#fffaf0', '#ffd23f', '#ff6b00'], 14, 1.8);
  if (B.dmg >= (B.maxHp || bossHp())) { B.phase = 'dying'; B.t = 0; popup(tr('boss_win'), B.x - 60, B.y - 20, '#ffd23f'); }
  else if (B.dmg === (B.maxHp || bossHp()) - 1) {   // one life left: the boss is furious
    B.phase = 'hurt'; B.hurtT = 80; B.rage = true; B.shake = 50; SFX.roar && SFX.roar();
    popup(tr('boss_rage'), Math.min(B.x - 70, R.cols * TS - 130), B.y - 24, '#ff6b00');
  }
  else { B.phase = 'hurt'; B.hurtT = 80; popup(tr('boss_ouch'), Math.min(B.x - 70, R.cols * TS - 130), B.y - 24, '#ffd23f'); }
}
function bossLost() {
  R.bossLost = true; R.boss.projs = []; stopBgm(); SFX.timeup(); QZ = null; setScene('timeup');
}
// the bot dodges fireballs and answers the questions; it never throws eggs
function botBoss() {
  const p = R.player, B = R.boss, out = { left: false, right: false, jump: false, hold: true };
  const cx = p.x + p.w / 2;
  for (const pr of B.projs) { if (pr.kind === 'bolt') continue; const dx = cx - pr.x; if (dx > -4 && dx < 34 && p.onGround && (pr.kind === 'potato' || pr.y > GROUND * TS - 16)) out.jump = true; }
  if (B.phase === 'fight' && cx < 60) out.right = true; // walk into the boss so a question is asked
  else if (B.phase === 'fight') out.right = B.t % 200 < 150;
  return out;
}

function tickLevel() {
  const p = R.player;
  R.t++;
  if (R.cool > 0) R.cool--;
  if (R.banner > 0) R.banner--;
  if (R.invuln > 0) R.invuln--;
  if (R.flash > 0) R.flash--;
  if (R.timeHit > 0) R.timeHit--;
  if (R.shotCool > 0) R.shotCool--;
  if (R.star > 0) { R.star--; if (R.star === 0 && bgm.name === 'star') playBgm(bgmName(R.boss ? 'boss' : 'level')); if (R.t % 3 === 0) spark(p.x + 2 + Math.random() * 8, p.y + Math.random() * 16, ['#ffd23f', '#ff8fb1', '#7be0ff', '#a6f07a', '#fff'], 1, 0.5); }
  if (R.springT > 0) R.springT--;
  if (R.magnetT > 0) R.magnetT--;
  if (R.ninjaT > 0) { R.ninjaT--; if (!R.boss && R.shotCool <= 0 && R.t % 24 === 0) throwShuriken(); }
  if (R.carT > 0) R.carT--;
  if (R.hammerT > 0) R.hammerT--;
  if (R.hammerSwing > 0) R.hammerSwing--;
  if (R.hourglassFlash > 0) R.hourglassFlash--;
  if (R.fartT > 0) {
    R.fartT--;
    if (R.t % 3 === 0) spark(p.x + 4 + Math.random() * 4, p.y + (R.jetDir > 0 ? 0 : 14), ['#82c91e', '#a9e34b', '#69db7c'], 2, 0.6);
  }
  for (const [k, v] of R.bumps) { if (v <= 1) R.bumps.delete(k); else R.bumps.set(k, v - 1); }
  for (const q of R.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.g ?? 0.06; if (q.drag) q.vx *= q.drag; q.life--; }
  R.parts = R.parts.filter(q => q.life > 0);
  for (const r of R.rings) { r.t++; r.r += (r.max - r.r) * 0.2; }
  R.rings = R.rings.filter(r => r.t < 16);
  if (R.comboT > 0) R.comboT--;
  p.sqx += (1 - p.sqx) * 0.22; p.sqy += (1 - p.sqy) * 0.22;   // squash and stretch settle back
  for (const q of R.pops) q.t++;
  R.pops = R.pops.filter(q => q.t < 70);

  if (R.finish) { R.finish.t++; if (R.finish.t === 100) beginChallenge(); camFollow(); return; }
  if (R.bridges.length) updateBridges();

  // the clock (it stops in the boss arena, so boss questions are never rushed, and in the secret rainbow slide)
  if (!R.boss && !R.slide) {
    R.timeLeft--;
    const sl = Math.ceil(R.timeLeft / 60);
    if (sl !== R.lastSec) { R.lastSec = sl; if (sl <= 10 && sl > 0) SFX.tick(); }
    if (R.timeLeft <= 0) { timeUp(); return; }
  }

  updateFoes(); updateItems(); updateShots();
  if (R.boss) { tickBoss(); if (scene !== 'level') return; }
  if (bot && R.flower && R.shotCool <= 0) {
    for (const e of R.enemies) if (e.alive && !FLY.has(e.type)) { const ahead = (e.x + e.w / 2 - (p.x + p.w / 2)) * p.face; if (ahead > 16 && ahead < 100 && Math.abs(e.y - p.y) < 24) { throwShuriken(); break; } }
  }

  let L = held('left'), Rt = held('right'), jh = held('jump'), dn = held('down');
  if (bot) { const b = R.boss ? botBoss() : botInput(); L = b.left; Rt = b.right; jh = b.hold; dn = false; if (b.jump) jumpBuf = 7; }
  // jetpack (fart box): you steer it. Up / W / Space / the jump button climb, Down / S / the down button dive, nothing = hover.
  // (the test bot just walks: it has no idea how to fly)
  const jet = R.fartT > 0 && !bot;
  const tgt = R.slide ? 0 : (Rt ? 1 : 0) - (L ? 1 : 0), ax = p.onGround || jet ? 0.32 : 0.23;
  if (tgt) { if (Math.sign(p.vx) !== tgt) p.vx += tgt * ax; p.vx += tgt * ax; p.face = tgt; }
  else if (!R.slide) { p.vx *= p.onGround || jet ? 0.78 : 0.96; if (Math.abs(p.vx) < 0.05) p.vx = 0; }
  const maxSpd = MAXV + (R.carT > 0 ? 1.1 : 0) + (jet ? 0.3 : 0);
  p.vx = clamp(p.vx, -maxSpd, maxSpd);
  if (R.slide) {   // on the rainbow slide the pig runs by itself: left / right only steer a little (a bounce off the dots stuns it for a moment)
    const sl = R.slide;
    if (sl.stun > 0) { sl.stun--; p.vx *= 0.93; }
    else { p.vx += (SLIDE_V + (Rt ? 0.5 : 0) - (L ? 0.8 : 0) - p.vx) * 0.12; p.face = 1; }
  }

  p.coyote = p.onGround ? 6 : p.coyote - 1;
  if (jumpBuf > 0) jumpBuf--;
  if (jet) {
    jumpBuf = 0;
    R.jetDir = (jh ? -1 : 0) + (dn ? 1 : 0);                 // both keys = hover
    p.vy += (R.jetDir * 2.1 - p.vy) * 0.16;                  // gravity is off: ease toward the wanted climb / dive speed
  } else {
    R.jetDir = 0;
    if (jumpBuf > 0 && p.coyote > 0) { p.vy = -(JUMPV + (R.springT > 0 ? 1.4 : 0) + (R.slide ? 2.6 : 0)); p.onGround = false; p.coyote = 0; jumpBuf = 0; SFX.jump(); p.sqx = 0.82; p.sqy = 1.22; puff(p.x + p.w / 2, p.y + p.h, 3); }   // (the slide's jump is a big hop over the dots)
    if (!jh && p.vy < -2.4 && !R.slide) p.vy = -2.4;
    p.vy = Math.min(p.vy + GRAV, 6);
  }

  // horizontal
  p.x += p.vx;
  const r0 = Math.floor(p.y / TS), r1 = Math.floor((p.y + p.h - 0.01) / TS);
  if (p.vx > 0) {
    const tx = Math.floor((p.x + p.w) / TS);
    for (let ty = r0; ty <= r1; ty++) if (solidAt(tx, ty)) {
      if (smashBrick(tx, ty)) continue;
      p.x = tx * TS - p.w; p.vx = 0; break;
    }
  } else if (p.vx < 0) {
    const tx = Math.floor(p.x / TS);
    for (let ty = r0; ty <= r1; ty++) if (solidAt(tx, ty)) {
      if (smashBrick(tx, ty)) continue;
      p.x = (tx + 1) * TS; p.vx = 0; break;
    }
  }
  // vertical
  const wasGround = p.onGround, preVy = p.vy;
  p.y += p.vy; p.onGround = false;
  const c0 = Math.floor(p.x / TS), c1 = Math.floor((p.x + p.w - 0.01) / TS);
  if (R.slide) {   // the rainbow slide has no tiles: the pig rides its curve (and sticks to it going downhill)
    const sf = R.d.surf(p.x + p.w / 2);
    if (p.vy >= 0 && p.y + p.h >= sf - (wasGround ? 7 : 0)) { p.y = sf - p.h; p.vy = 0; p.onGround = true; }
  } else if (p.vy > 0) {
    const ty = Math.floor((p.y + p.h) / TS);
    for (let tx = c0; tx <= c1; tx++) if (solidAt(tx, ty)) {
      if (smashBrick(tx, ty)) continue;
      p.y = ty * TS - p.h; p.vy = 0; p.onGround = true; break;
    }
  } else if (p.vy < 0) {
    const ty = Math.floor(p.y / TS);
    for (let tx = c0; tx <= c1; tx++) if (solidAt(tx, ty)) { p.y = (ty + 1) * TS; p.vy = 0; bumpTile(tx, ty); break; }
  }
  if (!wasGround && p.onGround && preVy > 1.4 && !jet) landFx(p, preVy);
  if (p.onGround) {   // footsteps and a little dust while running; speed lines when going flat out
    const sp = Math.abs(p.vx);
    if (sp > 0.9) { R.stepT += sp; if (R.stepT > 22) { R.stepT = 0; SFX.step(); if (sp > 1.5) puff(p.x + p.w / 2 - p.face * 3, p.y + p.h, 1, -p.face); } }
    if (sp > 1.85 && R.t % 3 === 0) R.parts.push({ x: p.x + (p.face > 0 ? -3 : p.w + 3), y: p.y + 3 + rnd01() * (p.h - 6), vx: -p.face * 0.5, vy: 0, g: 0, life: 9, col: 'rgba(255,255,255,.55)', kind: 'line', size: 6, fade: 1 });
  }
  if (jet) { const top = CAMY - EYW + 4; if (p.y < top) { p.y = top; if (p.vy < 0) p.vy = 0; } }   // stay on screen
  if (scene !== 'level') return;
  if (p.y > (R.lava ? GROUND * TS + 14 : ROWS * TS + 24)) respawn();   // fell in a pit (in the Lava Realm: into the lava)

  // checkpoints
  for (const cx of R.d.checkpoints) if (p.x > cx && !R.checkOn.has(cx)) { R.checkOn.add(cx); R.checkX = cx; SFX.star(); popup(tr('checkpoint'), cx, GROUND * TS - 44, '#4dabf7'); sparkle(cx + 4, GROUND * TS - 30, ['#4dabf7', '#a5d8ff', '#fff'], 14, 2.2, 5); ring(cx + 4, GROUND * TS - 28, '#4dabf7', 36); addShake(1.2); }

  // enemies: stomp them from above (spiky ones can't be stomped); touching costs 5 seconds
  for (const e of R.enemies) {
    if (!e.alive) continue;
    if (e.type === 'dots') {   // an angry group of dots: touching it starts the counting question (nice ones are harmless)
      if (e.cd > 0) e.cd--;
      else if (!e.nice && p.x < e.x + e.w && p.x + p.w > e.x && p.y + p.h > e.y + 4) { touchDots(e); return; }
      continue;
    }
    if (p.x < e.x + e.w && p.x + p.w > e.x && p.y < e.y + e.h && p.y + p.h > e.y) {
      if (R.carT > 0) { killFoe(e, 'star'); p.vx = p.face * 1.2; continue; }
      if (R.star > 0) killFoe(e, 'star');
      else if (!NOSTOMP.has(e.type) && p.vy > 0.4 && p.y + p.h - e.y < 11) {
        p.vy = -4.4; R.chain++; p.sqx = 1.25; p.sqy = 0.8; killFoe(e, 'stomp');
        if (R.chain > 1) { R.coins += R.chain - 1; popup(`x${R.chain}  +${R.chain - 1}`, e.x - 6, e.y - 22, '#fff3a8'); SFX.coin(Math.min(R.chain, 9)); }   // chain stomps without touching the ground pay extra
      }
      else hurtPlayer(e.x + e.w / 2);
    }
  }
  // coins
  const mag = R.magnetT > 0;
  for (const c of R.coinsList) {
    if (c.got) continue;
    if (mag) { const dx = (p.x + p.w / 2) - c.x, dy = (p.y + p.h / 2) - c.y, d = Math.hypot(dx, dy) || 1; if (d < 120) { c.x += dx / d * 2.2; c.y += dy / d * 2.2; } }
    if (Math.abs(c.x - (p.x + p.w / 2)) < (mag ? 18 : 10) && Math.abs(c.y - (p.y + p.h / 2)) < (mag ? 18 : 12)) { c.got = true; R.coins++; coinFx(c.x, c.y); }
  }
  // the secret door
  if (R.door && !R.door.used && !R.slide && p.x + p.w > R.door.x + 3 && p.x < R.door.x + TS - 3) { startSlide(); return; }
  // number bubbles
  for (const b of R.bubbles) {
    if (b.taken) continue;
    if (b.wob > 0) b.wob--;
    // wrong numbers have a smaller touch area than the right ones, so they are easy to steer around
    const dx = Math.abs(b.x - (p.x + p.w / 2)), dy = Math.abs(b.y - (p.y + p.h / 2));
    if (b.decoy ? (dx < 13 && dy < 15) : (dx < 18 && dy < 20)) touchBubble(b);
  }
  // goal gate
  const fx = R.d.flagX;
  if (R.slide) { if (p.x + p.w > fx) { leaveSlide(); return; } }   // the end of the slide
  else if (p.x + p.w > fx - 6 && p.x < fx + 6) {
    if (R.next >= R.spec.targets.length) {
      R.finish = { t: 0 }; stopBgm(); SFX.flag(); burstUI(UW / 2, 200, 60); p.vx = 0; addShake(5); sparkle(fx, GROUND * TS - 40, ['#ffd23f', '#fff', '#ff8fb1', '#7be0ff'], 30, 3, 5); ring(fx, GROUND * TS - 30, '#ffd23f', 60);
    } else if (R.cool <= 0) { R.cool = 70; SFX.bad(); popup(tr('need_first', { n: R.spec.targets[R.next] }), fx - 40, 140, '#ff8fb1'); }
  }
  camFollow();
  if (R.t % 30 === 0) hudEl.textContent = R.slide ? tr('slide_title') : `${tr('find')} ${R.spec.targets[R.next] ?? ''} · ${fmtTime(R.timeLeft)}`;
}

// R.cam is the world x at the left edge of the 960x544 design area; the view reaches EXW pixels further to each side,
// so the camera stays inside [EXW, cols*TS - LW - EXW] and the view never goes past either end of the level.
const camRange = () => { const lo = EXW; return [lo, Math.max(lo, R.cols * TS - LW - EXW)]; };
function camFollow() {
  const p = R.player, [lo, hi] = camRange(), want = R.boss ? (lo + hi) / 2 : clamp(p.x - 120 + EXW, lo, hi);
  R.cam += (want - R.cam) * 0.14;
  if (Math.abs(want - R.cam) < 0.3) R.cam = want;
}
function respawn() {
  const p = R.player; p.x = R.checkX; p.y = GROUND * TS - p.h; p.vx = p.vy = 0; p.onGround = true; R.invuln = 70; R.chain = 0;
  SFX.fall(); addShake(2); FX.vig = 0.5; sparkle(p.x + 5, p.y + 8, ['#fff', '#4dabf7'], 8, 1.6); popup(tr('oops'), p.x, 150, '#ff8fb1'); spark(p.x, p.y, ['#fff', '#4dabf7'], 14);
}
function touchBubble(b) {
  const want = R.spec.targets[R.next];
  if (R.next < R.spec.targets.length && b.n === want) {
    for (const o of R.bubbles) if (o.n === want) o.taken = true;
    R.next++; SFX.pick(); speak(b.n); spark(b.x, b.y, ['#ffd23f', '#fff', '#ff8fb1'], 14, 1.6);
    sparkle(b.x, b.y, ['#ffd23f', '#fff', '#ff8fb1', '#7be0ff'], 14, 2.4, 5); ring(b.x, b.y, '#ffd23f', 40); ring(b.x, b.y, '#fff', 26); addShake(1.8); hitStop(2);
    popup(`${b.n} \u00b7 ${word(b.n)}`, b.x - 20, b.y - 20, '#ffd23f');
    if (R.next === R.spec.targets.length) later(500, () => { if (R && scene === 'level') popup(tr('all_found'), R.player.x - 60, 130, '#51cf66'); });
  } else if (b.decoy && !R.player.onGround) {
    b.wob = 14; // brushing past a wrong number in mid-air (jumping over a hole...) is harmless and silent
  } else if (R.cool <= 0) {
    R.cool = 45; b.wob = 24; SFX.nope(); addShake(0.8); puff(b.x, b.y, 3); const w = R.spec.targets[R.next];
    if (w !== undefined) popup(tr('not_yet', { n: w }), b.x - 30, b.y - 26, '#ff8fb1');
  }
}
function smashBrick(tx, ty) {
  if (!R || R.hammerT <= 0 || ty < 0 || ty >= GROUND || R.grid[ty][tx] !== T.BRICK) return false;
  R.grid[ty][tx] = T.EMPTY;
  const x = tx * TS + TS / 2, y = ty * TS + TS / 2;
  spark(x, y, ['#c97a4b', '#8b5a2b', '#fff3e0'], 10, 1.6);
  for (let i = 0; i < 7; i++) R.parts.push({ x, y, vx: (Math.random() - 0.5) * 3.2, vy: -Math.random() * 2.4, life: 18 + Math.floor(Math.random() * 16), col: i % 2 ? '#a65e2e' : '#d4a574' });
  R.hammerSwing = 18; addShake(2.6); hitStop(2); ring(x, y, '#ffa94d', 24);
  SFX.brickBreak();
  return true;
}
function bumpTile(tx, ty) {
  const t = R.grid[ty][tx];
  if (t === T.QBLOCK) { R.grid[ty][tx] = T.USED; R.bumps.set(ty * 10000 + tx, 10); SFX.bump(); addShake(1.4); sparkle(tx * TS + 8, ty * TS + 8, ['#ffd23f', '#fff', '#ffa94d'], 8, 1.6); puff(tx * TS + 8, ty * TS + 16, 3); openBlockQuiz(tx, ty); }
  else if (t === T.BRICK) {
    if (smashBrick(tx, ty)) return;
    R.bumps.set(ty * 10000 + tx, 10); SFX.bump(); addShake(0.9); puff(tx * TS + 8, ty * TS + 16, 2);
  } else if (t === T.TARGET) { R.bumps.set(ty * 10000 + tx, 10); SFX.bump(); addShake(0.9); popup(tr('secret_hint'), tx * TS - 60, ty * TS - 24, '#ff8fb1'); }
}
// ---------------- the secret rainbow slide ----------------
// The pig slides along a long rainbow by itself (left / right steer a little), collecting coins and hopping over groups of evil dots.
// Touching a group asks "how many?" - 20 seconds to answer. Right: they all turn nice and smile (+1 coin each). Wrong or too slow: they
// stay angry and the pig bounces back (a few coins fall out of its pocket); it can try again. The level clock is paused meanwhile.
const SLIDE_V = 2.05, DOTS_LIMIT = 20 * 60;
const SLIDE_KEEP = ['d', 'cols', 'grid', 'bubbles', 'coinsList', 'enemies', 'bridges', 'items', 'shots', 'bumps', 'checkX', 'checkOn'];
function startSlide() {
  if (!R || R.slide || R.boss) return;
  const sd = buildSlide(R.spec, R.runSeed), keep = { cam: R.cam, player: { ...R.player } };
  for (const k of SLIDE_KEEP) keep[k] = R[k];
  R.parent = keep; R.slide = { calmed: 0, total: sd.enemies.length, coins0: R.coins, stun: 0 };
  if (R.door) R.door.used = true;
  R.d = sd; R.cols = sd.cols; R.grid = sd.grid.map(r => r.slice()); R.bubbles = []; R.coinsList = sd.coins.map(c => ({ ...c })); R.enemies = sd.enemies.map(e => ({ ...e, cd: 0 }));
  R.bridges = []; R.items = []; R.shots = []; R.bumps = new Map(); R.checkX = 2 * TS; R.checkOn = new Set(); R.parts = []; R.pops = [];
  R.fartT = 0; R.carT = 0; R.jetDir = 0;
  const p = R.player; p.x = 2 * TS; p.y = sd.surf(p.x + p.w / 2) - p.h; p.vx = 0; p.vy = 0; p.onGround = true; p.face = 1; p.coyote = 0;
  R.cam = EXW; R.invuln = 0; R.banner = 0; jumpBuf = 0; QZ = null;
  SFX.slideStart(); addShake(3.5); burstUI(UW / 2, 250, 40); popup(tr('slide_title'), 40, 90, '#ffd23f'); R.rings = [];
  hudEl.textContent = tr('slide_title');
}
function leaveSlide() {
  const sl = R.slide, pr = R.parent; if (!sl) return;
  const gained = Math.max(0, R.coins - sl.coins0);
  for (const k of SLIDE_KEEP) R[k] = pr[k];
  R.cam = pr.cam; R.slide = null; R.parent = null; R.parts = []; R.shots = []; R.pops = [];
  const p = R.player; Object.assign(p, pr.player, { vx: 0, vy: 0, onGround: true, coyote: 0 });
  p.x = R.door ? R.door.x + 2 : pr.player.x; p.y = GROUND * TS - p.h; R.invuln = 60; jumpBuf = 0;
  updateBridges(true);
  SFX.star(); SFX.bridgeOpen(); addShake(2.5); R.rings = []; burstUI(UW / 2, 250, 30); popup(tr('slide_done', { n: gained }), p.x - 60, p.y - 40, '#ffd23f');
  hudEl.textContent = `${tr('find')} ${R.spec.targets[R.next] ?? ''} · ${fmtTime(R.timeLeft)}`;
}
function touchDots(e) {
  e.tries = (e.tries || 0) + 1; e.cd = 30;
  const rng = mulberry32(((R.runSeed * 131 + Math.floor(e.x) * 7 + e.tries * 977) ^ 0xd075) >>> 0);
  const q = genQuestion('count', [e.n, e.n], rng, { difficulty: save.difficulty, countCap: 20 });
  QZ = makeChoice(q, ok => { QZ = null; setScene('level'); if (ok) turnNice(e); else bounceBack(e); }, 'dots');
  QZ.limit = DOTS_LIMIT; QZ.dots = e;
  R.player.vx = 0; SFX.dotsAlert(); addShake(2);
  setScene('quiz'); readSoon(QZ);
}
function turnNice(e) {
  e.nice = true; R.slide.calmed++; R.coins++; SFX.nice(e.n); addShake(2); hitStop(2);
  spark(e.x + e.w / 2, e.y + e.h / 2, ['#ffd23f', '#ff8fb1', '#7be0ff', '#a6f07a', '#fff'], 22, 1.8);
  sparkle(e.x + e.w / 2, e.y + e.h / 2, ['#ffd23f', '#ff8fb1', '#7be0ff', '#a6f07a', '#fff'], 16, 2.4, 5); ring(e.x + e.w / 2, e.y + e.h / 2, '#ffd23f', 44);
  popup(tr('dots_nice'), e.x - 20, e.y - 14, '#ffd23f');
}
function bounceBack(e) {
  const p = R.player, sl = R.slide, lose = Math.min(3, Math.max(0, R.coins - sl.coins0));
  R.coins -= lose; sl.stun = 38; e.cd = 40;
  p.x = Math.min(p.x, e.x - p.w - 2); p.vx = -3.4; p.vy = -3.6; p.onGround = false;
  for (let i = 0; i < lose; i++) R.parts.push({ x: p.x + 5, y: p.y + 4, vx: (Math.random() - 0.5) * 2.4, vy: -1.5 - Math.random(), life: 36, col: '#ffd23f' });
  SFX.boing(); addShake(4); FX.vig = 0.4; popup(lose ? `-${lose}  ${tr('dots_oops')}` : tr('dots_oops'), p.x - 40, p.y - 24, '#ff8fb1');
}

// ---------------- the secret: a target block + a rainbow door ----------------
// A shuriken star that hits the target block makes a rainbow door appear next to it. (The ? block just before it always holds the flower.)
function hitTarget(tx, ty) {
  if (!R || R.slide || R.door) return;
  R.grid[ty][tx] = T.USED; R.bumps.set(ty * 10000 + tx, 10);
  R.door = { x: (tx + 1) * TS, used: false };
  SFX.secret(); addShake(3); hitStop(3); ring(tx * TS + 8, ty * TS + 8, '#ffd23f', 40);
  spark(tx * TS + 8, ty * TS + 8, ['#ff6b6b', '#ffe066', '#69db7c', '#4dabf7', '#9775fa', '#fff'], 18, 1.8); sparkle((tx + 1) * TS + 8, GROUND * TS - 14, ['#ff6b6b', '#ffe066', '#69db7c', '#4dabf7', '#9775fa', '#fff'], 16, 2, 5);
  popup(tr('secret_open'), tx * TS - 30, ty * TS - 30, '#ffd23f');
}
function fmtTime(ticks) { const s = Math.max(0, Math.ceil(ticks / 60)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

// ---------------- quizzes ----------------
// fill-type questions (several missing numbers / put in order) have q.answers: tap the tiles in that order
const isFill = q => !!q.answers;
function makeChoice(q, onDone, tag) { return { type: 'choice', q, sel: 0, state: 'ask', wrong: [], shake: null, hint: false, t: 0, onDone, tag, fill: 0, used: new Set() }; }
// a question signature, so we can avoid asking the same thing twice in a run or again right after
const qSig = q => `${q.kind}:${q.n}:${q.a ?? ''}:${q.b ?? ''}:${q.c ?? ''}:${q.answer}:${q.seq ? q.seq.join(',') : ''}:${q.pair ? q.pair.join('-') : ''}:${q.answers ? q.answers.join(',') : ''}`;
// ---- learning log (feeds the grown-ups page). Bot runs and self-tests are never logged.
function logAnswer(kind, n, ms, ok, tries, skipped = false) {
  if (bot || !R) return;
  const log = save.log = save.log || [];
  log.push({ t: Date.now(), k: kind, n, lv: R.spec.id, w: R.spec.world, ms: Math.round(ms), ok: ok ? 1 : 0, tries, sk: skipped ? 1 : 0 });
  if (log.length > 800) log.splice(0, log.length - 800);
  persist();
}
// the number a question is "about" (used to group answers by range)
const qNumber = q => (q.answers ? Math.min(...q.answers) : q.kind === 'count' || q.kind === 'missing' ? q.answer : (q.n ?? q.answer));
function remember(sig) {
  R.sigs.add(sig);
  const l = (save.lastQ[R.spec.id] = save.lastQ[R.spec.id] || []); if (!l.includes(sig)) { l.push(sig); if (l.length > 24) l.shift(); persist(); }
}
function freshQuestion(kind, rng) {
  let q = null;
  for (let i = 0; i < 14; i++) {
    q = genQuestion(kind, R.spec.range, rng, quizOpts());
    const s = qSig(q); if (!R.sigs.has(s) && !R.prevSigs.has(s)) break;
  }
  remember(qSig(q)); return q;
}
function openBlockQuiz(tx, ty) {
  const rng = mulberry32(((R.runSeed * 31 + tx * 7 + ty) ^ (R.quizCount++ * 977)) >>> 0);
  const kinds = R.spec.blockKinds || BLOCK_KINDS;
  const kind = kinds[Math.floor(rng() * kinds.length)];
  const q = freshQuestion(kind, rng);
  QZ = makeChoice(q, () => {
    QZ = null; R.coins += 3; popup(tr('plus3'), R.player.x - 20, R.player.y - 30, '#ffd23f'); SFX.coin(); setScene('level');
    const sec = R.d.secret, sure = sec && sec.flowerAt === tx && ty === 10;   // the ? block before the target block always gives the flower
    spawnItem(sure ? 'flower' : pickPowerKind(), tx, ty); R.bumps.set(ty * 10000 + tx, 10);
    if (sure && !R.door) popup(tr('secret_hint'), R.player.x - 60, R.player.y - 50, '#ff8fb1');
  }, 'bonus');
  SFX.whoosh(); setScene('quiz'); readSoon(QZ);
}
function answerChoice(idx) {
  const z = QZ; if (!z || z.type !== 'choice' || z.state !== 'ask' || z.wrong.includes(idx) || z.used.has(idx) || idx < 0 || idx >= z.q.choices.length) return;
  const q = z.q, v = q.choices[idx], fill = isFill(q), ms = z.t * 1000 / 60; // z.t counts ticks since the question appeared
  const good = fill ? v === q.answers[z.fill] : v === q.answer;
  if (good) {
    if (fill) { z.used.add(idx); z.fill++; z.shake = null; z.orderHint = false; }
    if (!fill || z.fill >= q.answers.length) {
      z.state = 'right'; z.t = 0; z.picked = idx; SFX.good(); if (!fill) speak(v); burstUI(UW / 2, 330, 36);
      logAnswer(q.kind, qNumber(q), ms, !z.wrong.length && !z.missed, z.wrong.length + 1);
    } else SFX.pick();
  } else {
    if (z.tag !== 'dots') stats.mistakes++;   // (a wrong count on the rainbow slide never costs stars)
    SFX.bad();
    if (z.tag === 'dots') { z.state = 'miss'; z.t = 0; z.missed = true; z.wrongPick = idx; logAnswer(q.kind, qNumber(q), ms, false, 1); }   // one try; the group stays angry
    else if (z.tag === 'boss') { // one try only: the right answer is shown and a heart is lost
      z.state = 'miss'; z.t = 0; z.missed = true; z.wrongPick = idx; R.hearts--; R.flash = 16;
      logAnswer(q.kind, qNumber(q), ms, false, 1);
    } else {
      const keepForFill = fill && q.answers.slice(z.fill).includes(v);
      if (!keepForFill) z.wrong.push(idx);
      z.shake = { idx, t: 24 }; z.hint = true;
      if (keepForFill) z.orderHint = true;
    }
  }
}
function skipQuiz() {
  const z = QZ;
  if (!z || z.state !== 'ask' || !R) return;
  SFX.click();
  const kind = z.type === 'trace' ? 'trace' : z.q.kind;
  const n = z.type === 'trace' ? z.n : qNumber(z.q);
  logAnswer(kind, n, z.t * 1000 / 60, false, 1, true);
  const tag = z.tag, done = z.onDone;
  if (tag === 'boss') {
    const B = R.boss, rng = mulberry32(((R.runSeed * 131 + (B.qn++) * 977 + 41) ^ 0x5bd1e995) >>> 0);
    const kinds = R.spec.blockKinds || BLOCK_KINDS;
    QZ = makeChoice(freshQuestion(kinds[Math.floor(rng() * kinds.length)], rng), done, 'boss');
    readSoon(QZ);
    return;
  }
  if (tag === 'bonus') {
    const rng = mulberry32(((R.runSeed * 31 + R.quizCount++ * 977) ^ 0xdeadbeef) >>> 0);
    const kinds = R.spec.blockKinds || BLOCK_KINDS;
    QZ = makeChoice(freshQuestion(kinds[Math.floor(rng() * kinds.length)], rng), done, 'bonus');
    readSoon(QZ);
    return;
  }
  if (tag === 'round' && C) {
    const r = C.rounds[C.i];
    if (r.kind === 'trace') {
      const num = traceNumber();
      C.used.add(num); remember('trace:' + num);
      QZ = makeTrace(num, done);
    } else QZ = makeChoice(freshQuestion(r.kind, C.rng), done, 'round');
    readSoon(QZ);
  }
}

// trace
const GW = 420, GH = 250;
function mkc(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function makeTrace(n, onDone) {
  const font = `900 ${n > 9 ? 200 : 240}px ${FONT}`, s = String(n), cy = GH / 2 + 8;
  const glyph = mkc(GW, GH), gg = glyph.getContext('2d');
  gg.font = font; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillStyle = '#000'; gg.fillText(s, GW / 2, cy);
  const big = mkc(GW, GH), bg = big.getContext('2d');
  bg.font = font; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillStyle = '#000'; bg.strokeStyle = '#000'; bg.lineWidth = 46; bg.lineJoin = 'round'; bg.strokeText(s, GW / 2, cy); bg.fillText(s, GW / 2, cy);
  const show = mkc(GW, GH), sg = show.getContext('2d');
  sg.font = font; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillStyle = '#dde3f0'; sg.fillText(s, GW / 2, cy);
  sg.strokeStyle = '#8f9bb8'; sg.lineWidth = 4; sg.setLineDash([12, 9]); sg.strokeText(s, GW / 2, cy);
  return {
    type: 'trace', n, state: 'ask', t: 0, fails: 0, onDone, drawing: false, last: null, pid: null, msg: '', clearAt: 0,
    glyph, show, ink: mkc(GW, GH), mask: gg.getImageData(0, 0, GW, GH).data, bigMask: bg.getImageData(0, 0, GW, GH).data, rect: { x: UW / 2 - GW / 2, y: 176, w: GW, h: GH },
  };
}
function traceStart(z, p, e) {
  const r = z.rect; if (p.x < r.x - 10 || p.x > r.x + r.w + 10 || p.y < r.y - 10 || p.y > r.y + r.h + 10) return false;
  z.drawing = true; z.pid = e.pointerId; z.msg = ''; try { canvas.setPointerCapture(e.pointerId); } catch {}
  const pt = { x: p.x - r.x, y: p.y - r.y }; z.last = pt; const c = z.ink.getContext('2d');
  c.fillStyle = '#ff5a6e'; c.beginPath(); c.arc(pt.x, pt.y, 19, 0, 6.3); c.fill();
  return true;
}
function traceMove(z, p) {
  const r = z.rect, pt = { x: p.x - r.x, y: p.y - r.y }, c = z.ink.getContext('2d');
  c.strokeStyle = '#ff5a6e'; c.lineWidth = 38; c.lineCap = 'round'; c.beginPath(); c.moveTo(z.last.x, z.last.y); c.lineTo(pt.x, pt.y); c.stroke(); z.last = pt;
}
function evalTrace(z) {
  const d = z.ink.getContext('2d').getImageData(0, 0, GW, GH).data;
  let m = 0, cov = 0, ink = 0, out = 0;
  for (let y = 0; y < GH; y += 2) for (let x = 0; x < GW; x += 2) {
    const k = (y * GW + x) * 4 + 3, isM = z.mask[k] > 128, isI = d[k] > 128;
    if (isM) { m++; if (isI) cov++; }
    if (isI) { ink++; if (!(z.bigMask[k] > 128)) out++; }
  }
  return { cov: m ? cov / m : 0, over: ink ? out / ink : 1, ink };
}
// Numbers with two digits take two strokes (lift the finger between digits), so lifting is NOT judged as a failure:
// the ink stays and keeps adding up. Only a messy scribble (lots of ink off the number) is wiped and counted.
function traceEnd(z) {
  z.drawing = false; z.pid = null; z.lastUp = z.t;
  const r = evalTrace(z);
  if (r.cov >= 0.6 && r.over <= 0.5) traceWin(z);
  else if (r.ink > 40 && r.over > 0.5) { z.fails++; z.msg = tr('almost'); SFX.bad(); z.clearAt = z.t + 40; stats.mistakes++; }
  else z.partial = r.ink > 40; // so far so good: wait for the next stroke (a gentle hint appears if the child pauses)
}
function traceWin(z) {
  const ms = z.t * 1000 / 60; z.state = 'right'; z.t = 0; SFX.good(); speak(z.n); burstUI(UW / 2, 300, 40);
  logAnswer('trace', z.n, ms, z.fails === 0, z.fails + 1);
}
function clearTrace(z) { z.ink.getContext('2d').clearRect(0, 0, GW, GH); z.msg = ''; z.clearAt = 0; z.partial = false; }
function solveTrace(z) { const c = z.ink.getContext('2d'); c.clearRect(0, 0, GW, GH); c.drawImage(z.glyph, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ff5a6e'; c.fillRect(0, 0, GW, GH); c.globalCompositeOperation = 'source-over'; traceWin(z); }

// the number to trace: inside the level's range, on its step (counting by 5s / 10s), never three digits (100 is too wide to trace)
function traceNumber() {
  const sp = R.spec, step = sp.step || 1, hi = Math.min(sp.range[1], 99), cnt = Math.floor((hi - sp.range[0]) / step) + 1;
  let n, guard = 0;
  do { n = sp.range[0] + step * Math.floor(C.rng() * cnt); } while ((C.used.has(n) || R.prevSigs.has('trace:' + n)) && guard++ < 30);
  return n;
}
// challenge flow (the clock is paused here, so writing never feels rushed)
function beginChallenge(opts = {}) {
  const spec = R.spec, rng = mulberry32((R.runSeed * 101 + 7) >>> 0), used = new Set();
  const kinds = opts.kinds || shuffle(rng, spec.challenge);
  C = { i: 0, rounds: kinds.map(k => ({ kind: k })), rng, used, forceN: opts.n || 0 };
  setScene('challenge'); playBgm(bgmName('map')); startRound();
}
// the levels with a boss end with the boss arena; the others go straight to the results
const afterChallenge = () => { if (R.spec.boss) enterBoss(); else finishLevel(); };
function startRound() {
  const spec = R.spec, r = C.rounds[C.i], done = () => { QZ = null; C.i++; if (C.i >= C.rounds.length) afterChallenge(); else startRound(); };
  if (r.kind === 'trace') {
    const n = C.forceN && C.i === 0 ? C.forceN : traceNumber();
    C.used.add(n); remember('trace:' + n); QZ = makeTrace(n, done);
  } else QZ = makeChoice(freshQuestion(r.kind, C.rng), done, 'round');
  readSoon(QZ);
}
function finishLevel() {
  const m = stats.mistakes, stars = m <= 1 ? 3 : m <= 4 ? 2 : 1, id = R.spec.id;
  const secs = Math.ceil(R.timeLeft / 60), bonus = Math.floor(secs / 10);
  R.coins += bonus;
  const boss = R.spec.boss || null, firstClear = !(save.stars[id] > 0);
  save.stars[id] = Math.max(save.stars[id] || 0, stars); save.cleared[id] = true;
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, id + 1)); save.coins += R.coins;
  if (boss) { save.bossDone = save.bossDone || {}; save.bossDone[boss] = true; }
  persist();
  // the last level of a world ends the world: "World cleared" (and every world but the last opens the next one)
  const worldEnd = id % LEVELS_PER_WORLD === 0;
  resultInfo = { id, stars, coins: R.coins, idx: R.idx, bonus, secs, boss, worldEnd, world: R.spec.world, newWorld: worldEnd && R.spec.world < WORLDS, gameEnd: id >= LEVELS.length, firstClear };
  // happy victory fanfare, then the calm map music comes back
  setScene('result'); stopBgm(); SFX.victory(); burstUI(UW / 2, 160, 70);
  const sc = scene; later(3400, () => { if (scene === sc && bgm.name === null) playBgm(bgmName('map')); });
}
function resultNext() {
  if (!resultInfo) return;
  if (resultInfo.newWorld) { enterMap(resultInfo.world + 1); return; }
  if (resultInfo.worldEnd) { enterMap(resultInfo.world); return; }
  if (resultInfo.idx + 1 < LEVELS.length) startLevel(resultInfo.idx + 1); else enterMap();
}

// ---------------- update loop ----------------
const STEP = 1000 / 60;
function solveChoice(z) { answerChoice(z.q.choices.indexOf(isFill(z.q) ? z.q.answers[z.fill] : z.q.answer)); }
function botScene() {
  if (scene === 'map' && sceneT > 30) startLevel(globalIdx(mapSel));
  else if (scene === 'timeup' && sceneT > 60) retryAfterFail();
  else if ((scene === 'quiz' || scene === 'challenge') && QZ && QZ.state === 'ask' && sceneT > 0 && QZ.t > 40) {
    if (QZ.type === 'trace') solveTrace(QZ); else solveChoice(QZ);
  } else if (scene === 'result' && sceneT > 100) { if (resultInfo.gameEnd) { bot = false; enterMap(); } else resultNext(); }
}
function update() {
  gt++; sceneT++;
  tickAmb();
  for (const q of confetti) { q.x += q.vx; q.y += q.vy; q.vy += 0.25; q.life--; }
  for (let i = confetti.length - 1; i >= 0; i--) if (confetti[i].life <= 0) confetti.splice(i, 1);
  FX.shake *= 0.85; if (FX.shake < 0.12) FX.shake = 0; if (FX.vig > 0) FX.vig = Math.max(0, FX.vig - 0.025);
  if (R) { FX.coinDisp += (R.coins - FX.coinDisp) * 0.3; if (Math.abs(R.coins - FX.coinDisp) < 0.5) FX.coinDisp = R.coins; if (R.coins > FX.lastCoins) FX.coinPop = 10; FX.lastCoins = R.coins; if (FX.coinPop > 0) FX.coinPop--; }
  if (bot) botScene();
  if (scene === 'level') { if (FX.stop > 0) FX.stop--; else tickLevel(); }   // (a hit-stop freezes the world for a few ticks)
  else if ((scene === 'quiz' || scene === 'challenge') && QZ) {
    QZ.t++;
    if (QZ.shake) { QZ.shake.t--; if (QZ.shake.t <= 0) QZ.shake = null; }
    if (QZ.type === 'trace' && QZ.clearAt && QZ.t >= QZ.clearAt && QZ.state === 'ask') clearTrace(QZ);
    // a pause between the digits of a two-digit number: nudge the child to keep going
    if (QZ.type === 'trace' && QZ.partial && !QZ.drawing && !QZ.msg && QZ.state === 'ask' && QZ.t - QZ.lastUp > 100) QZ.msg = tr('keep_going');
    // the rainbow slide's counting question: 20 seconds, then the dots win this round
    if (QZ.tag === 'dots' && QZ.state === 'ask' && QZ.t >= QZ.limit) { QZ.state = 'miss'; QZ.t = 0; QZ.missed = true; QZ.wrongPick = -1; SFX.bad(); logAnswer(QZ.q.kind, qNumber(QZ.q), QZ.limit * 1000 / 60, false, 1); }
    else if (QZ.tag === 'dots' && QZ.state === 'ask' && QZ.limit - QZ.t <= 300 && (QZ.limit - QZ.t) % 60 === 0) SFX.tick();   // a tick for each of the last 5 seconds
    if (QZ.state === 'right' && QZ.t > 80) { const d = QZ.onDone; d(true); }
    else if (QZ.state === 'miss' && QZ.t > 130) { const d = QZ.onDone; d(false); }
  }
}

// ---------------- drawing helpers ----------------
function veil(col) { g.fillStyle = col; g.fillRect(-EX - 2, -EY - 2, UW + 2 * EX + 4, UH + 2 * EY + 4); } // tints the whole screen, not just the 960x544 design area
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function rrs(x, y, w, h, r, col, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
function txt(s, x, y, size, col = '#fff', align = 'center', stroke = null, weight = 800) {
  g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineWidth = Math.max(3, size / 5); g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
}
function wrapLines(s, maxW, size) {
  g.font = `700 ${size}px ${FONT}`;
  const words = s.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}
function panel(x, y, w, h, fill = '#fbf3dc') {
  g.fillStyle = '#0b0b18'; rr(x, y + 8, w, h, 22); g.fillStyle = fill; rr(x, y, w, h, 22); rrs(x, y, w, h, 22, INK, 6);
  g.fillStyle = '#c1121f'; g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, 12, [19, 19, 0, 0]); g.fill();
}
function button(label, x, y, w, h, fn, o = {}) {
  const c = o.color || '#4dabf7', d = o.dark || '#1c7ed6', dis = o.disabled;
  g.fillStyle = dis ? '#7c8498' : d; rr(x, y + 6, w, h, 16); g.fillStyle = dis ? '#a4acbd' : c; rr(x, y, w, h, 16); rrs(x, y, w, h, 16, INK, 4);
  let size = o.size || 26; // shrink long labels (e.g. in Spanish) so they always fit inside the button
  for (g.font = `800 ${size}px ${FONT}`; size > 11 && g.measureText(label).width > w - 22; ) { size--; g.font = `800 ${size}px ${FONT}`; }
  txt(label, x + w / 2, y + h / 2 + 1, size, '#fff', 'center', INK);
  if (!dis) { const m = g.getTransform(); btns.push({ x: x + (m.e - ox) / S, y: y + (m.f - oy) / S, w, h, fn }); } // (honours a g.translate used to move HUD / map buttons to the screen edges)
}
function starPath(cx, cy, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const rad = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } g.closePath(); }
function star(cx, cy, r, on) { starPath(cx, cy, r); g.fillStyle = on ? '#ffd23f' : '#9aa4bd'; g.fill(); g.lineWidth = Math.max(2, r / 5); g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
const BCOL = ['#ffd23f', '#ff9fc2', '#7be0ff', '#a6f07a', '#ffb347'];
function numberBubble(x, y, n, r, wob = 0) {
  const ox2 = wob ? Math.sin(wob * 1.4) * 5 : 0;
  g.save(); g.translate(x + ox2, y);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, r + 8, r * 0.8, 5, 0, 0, 6.3); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 0, r + 4, 0, 6.3); g.fill();
  g.fillStyle = BCOL[n % 5]; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.fill();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.4, r * 0.35, r * 0.2, -0.6, 0, 6.3); g.fill();
  txt(String(n), 0, 2, n > 99 ? r * 0.8 : n > 9 ? r * 1.0 : r * 1.25, INK);
  g.restore();
}
function drawSpriteBig(img, cx, feet, sc, flip) {
  g.imageSmoothingEnabled = false; g.save(); g.translate(cx, feet); g.scale(flip ? -sc : sc, sc); g.drawImage(img, -img.width / 2, -img.height + 1); g.restore();
}
// The world canvas is (LW + 2*EXW) x (LH + 2*EYW): the 320x181 design view sits at (EXW, EYW) and the extra margin
// fills wide / tall screens. A parallax layer repeats sideways; on tall screens its top and bottom rows are stretched.
function layer(img, off) {
  const W = wc.width; let x = ((EXW - Math.round(off)) % LW + LW) % LW - LW;
  for (; x < W; x += LW) {
    wg.drawImage(img, x, EYW);
    if (EYW) { wg.drawImage(img, 0, 0, LW, 1, x, 0, LW, EYW); wg.drawImage(img, 0, LH - 1, LW, 1, x, EYW + LH, LW, EYW); }
  }
}
function blitWorld() { g.imageSmoothingEnabled = false; g.drawImage(wc, -EXW * SC, -EYW * SC, wc.width * SC, wc.height * SC); }
function scenery(th, off) {
  const W = wc.width;
  if (EYW) { wg.drawImage(th.skyCol, 0, 0, 1, 1, 0, 0, W, EYW); wg.drawImage(th.skyCol, 0, LH - 1, 1, 1, 0, EYW + LH, W, EYW); }
  wg.drawImage(th.sky, EXW, EYW);
  if (EXW) { // wide screens: the sky continues mirrored on the left and repeated on the right (no sun / moon is repeated)
    wg.save(); wg.translate(EXW, 0); wg.scale(-1, 1); wg.drawImage(th.sky, 0, EYW); wg.restore();
    wg.drawImage(th.sky, EXW + LW, EYW);
  }
  layer(th.clouds, off * 0.3); layer(th.far, off * 0.6); layer(th.mid, off * 0.9); layer(th.near, off * 1.4);
}
function backdrop(name, off = 0) { scenery(getTheme(name), off); blitWorld(); }
function flipDraw(ctx, img, x, y, flip) {
  if (flip) { ctx.save(); ctx.translate(x + img.width, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore(); } else ctx.drawImage(img, x, y);
}

// ---------------- level drawing ----------------
function pipLookOpts(p) {
  return {
    cx: 0, y: 0, face: p.face, t: R.t, onGround: p.onGround, vy: p.vy,
    star: R.star, flower: R.flower, springT: R.springT, magnetT: R.magnetT, shield: R.shield,
    ninjaT: R.ninjaT, carT: R.carT, carLights: R.carLights, fartT: R.fartT, hammerT: R.hammerT,
    hammerSwing: R.hammerSwing, hourglassFlash: R.hourglassFlash, vx: p.vx, jetDir: R.jetDir,
  };
}
function drawPlayerPip(cam) {
  const p = R.player;
  const fr = !p.onGround ? art.pip.jump : Math.abs(p.vx) > 0.3 ? (Math.floor(R.t / 5) % 2 ? art.pip.run1 : art.pip.run2) : art.pip.idle;
  // drawPipComposite expects the foot line (it subtracts the sprite height itself)
  const cx = Math.round(p.x + p.w / 2 - cam), y = Math.round(p.y + p.h);
  if (Math.abs((p.sqx || 1) - 1) > 0.03 || Math.abs((p.sqy || 1) - 1) > 0.03) {   // squash and stretch around the feet
    wg.save(); wg.translate(cx, y); wg.scale(p.sqx, p.sqy); drawPipComposite(wg, art, fr, { ...pipLookOpts(p), cx: 0, y: 0 }); wg.restore();
  } else drawPipComposite(wg, art, fr, { ...pipLookOpts(p), cx, y });
}
function testDrawPipPowers() {
  const cv = document.createElement('canvas'); cv.width = 48; cv.height = 48;
  const tg = cv.getContext('2d'), fr = art.pip.idle;
  const cases = [
    {}, { star: 400 }, { flower: true }, { springT: 500 }, { magnetT: 500 }, { shield: true },
    { ninjaT: 500 }, { carT: 500, carLights: true }, { fartT: 300 }, { hammerT: 500, hammerSwing: 12 },
    { hourglassFlash: 50 }, { star: 400, magnetT: 500, shield: true, flower: true },
  ];
  const base = { cx: 24, y: 42, face: 1, t: 55, onGround: false, vy: -2, star: 0, flower: false, springT: 0, magnetT: 0, shield: false, ninjaT: 0, carT: 0, carLights: false, fartT: 0, hammerT: 0, hammerSwing: 0, hourglassFlash: 0 };
  for (const extra of cases) { tg.clearRect(0, 0, 48, 48); drawPipComposite(tg, art, fr, { ...base, ...extra }); }
  for (const left of [0, 80]) { tg.clearRect(0, 0, 48, 48); drawPipComposite(tg, art, fr, { ...base, star: left, springT: left }); }
}
function drawItem(it, cam) {
  const im = art.items[it.kind] || art.items.flower;
  const bob = it.state !== 'rise' && it.vy === 0 && !it.vx ? Math.round(Math.sin(R.t * 0.12)) : 0;
  const x = Math.round(it.x - cam + it.w / 2 - im.width / 2), y = Math.round(it.y + it.h - (im.height - 1)) + bob;
  if (it.kind === 'star' && it.life < 150 && Math.floor(it.life / 6) % 2) return;
  if (it.state === 'rise') wg.drawImage(im, x, y);   // still sliding out of the block: no glow yet
  else drawItemFx(wg, im, x, y, it.kind, R.t, it.vy === 0);
}
function drawBoss(cam) {
  const B = R.boss, frames = art.boss[B.kind];
  for (const b of B.baskets) if (b.ready) { const im = art.items.basket, bob = Math.round(Math.sin(R.t * 0.1 + b.x)); wg.drawImage(im, Math.round(b.x - cam - im.width / 2), Math.round(b.y - im.height + 1 + bob)); }
  for (const pr of B.projs) {
    if (pr.kind === 'bolt') { drawStormBolt(wg, Math.round(pr.x - cam), GROUND * TS, pr.t, pr.warn, pr.strike); continue; }
    const im = pr.kind === 'fire' ? art.proj.fire[Math.floor(pr.t / 4) % 2] : pr.kind === 'feather' ? art.proj.feather : art.proj.potato[Math.floor(pr.t / 5) % 2];
    wg.drawImage(im, Math.round(pr.x - cam + pr.w / 2 - im.width / 2), Math.round(pr.y + pr.h / 2 - im.height / 2));
  }
  for (const r of B.returns) {   // shots flying back at the boss (mirrored, spinning a little)
    const im = r.kind === 'fire' ? art.proj.fire[Math.floor(r.t / 3) % 2] : r.kind === 'potato' ? art.proj.potato[Math.floor(r.t / 4) % 2] : r.kind === 'feather' ? art.proj.feather : r.kind === 'orb' ? art.proj.orb : art.proj.egg;
    wg.save(); wg.translate(Math.round(r.x - cam), Math.round(r.y)); if (r.kind !== 'fire' && r.kind !== 'feather') wg.rotate(r.t * 0.35); else wg.scale(-1, 1);
    wg.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); wg.restore();
  }
  const blink = B.phase === 'hurt' && Math.floor(B.hurtT / 4) % 2;
  if (blink || (B.phase === 'dying' && (B.defeated || Math.floor(B.t / 3) % 2))) return;
  const fr = B.wind > 0 ? frames[2] : frames[Math.floor(R.t / 18) % 2];
  const sh = B.shake > 0 ? Math.round(Math.sin(B.shake * 1.6) * 2) : 0, wob = B.wind > 0 ? Math.round(Math.sin(R.t * 1.2) * 1) : 0;
  wg.drawImage(fr, Math.round(B.x - cam + B.w / 2 - fr.width / 2) + sh + wob, Math.round(B.y + B.h - fr.height + 1));
}
function drawLevel() {
  const th = R.th, cam = Math.round(R.cam), p = R.player;
  scenery(th, cam * 0.4);
  wg.save(); wg.translate(EXW, EYW - CAMY);
  const tx0 = Math.max(0, Math.floor((cam - EXW) / TS)), tx1 = Math.min(R.cols - 1, Math.floor((cam + LW + EXW) / TS));
  const rowsEnd = ROWS + (EYW ? Math.ceil(EYW / TS) + 1 : 0); // tall screens: the ground goes on below the last row
  for (let tx = Math.max(3, tx0 - 3); tx <= Math.min(R.cols - 1, tx1 + 3); tx++) {
    if (R.grid[GROUND][tx] === T.GRASS && !R.grid[GROUND - 1][tx] && !R.grid[GROUND - 1][Math.min(R.cols - 1, tx + 1)] && (tx * 7 + 3) % 9 === 0 && tx * TS < R.d.flagX - 40) drawDecor(wg, th, tx * TS - cam, GROUND * TS, tx, R.t);
  }
  if (!R.slide) drawCastle(wg, R.d.castleX - cam, GROUND * TS);
  for (const cx of R.d.checkpoints) drawCheckpoint(wg, cx - cam, GROUND * TS, R.checkOn.has(cx));
  drawGoal(wg, R.d.flagX - cam, R.slide ? Math.round(R.d.surf(R.d.flagX)) : GROUND * TS, R.t);
  for (const it of R.items) if (it.state === 'rise') drawItem(it, cam);
  for (let ty = 0; ty < rowsEnd; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = ty < ROWS ? R.grid[ty][tx] : (R.grid[ROWS - 1][tx] === T.DIRT ? T.DIRT : 0); if (!t) continue;
    let v = '';
    if (t === T.PIPE) v = (ty > 0 && R.grid[ty - 1][tx] === T.PIPE ? 'b' : 't') + (tx > 0 && R.grid[ty][tx - 1] === T.PIPE ? 'r' : 'l');
    const img = th.tile(t, v, t === T.QBLOCK ? Math.floor(R.t / 22) % 2 : 0);
    const bt = R.bumps.get(ty * 10000 + tx), dy = bt ? -Math.round(Math.sin((bt / 10) * Math.PI) * 5) : 0;
    const warn = t === T.BRIDGE && R.bridges.length && R.bridges.some(b => b.st === 'warn' && ty === b.row && tx >= b.x0 && tx <= b.x1);
    if (warn) wg.globalAlpha = Math.floor(R.t / 4) % 2 ? 0.3 : 1;   // a closing bridge flickers
    wg.drawImage(img, tx * TS - cam, ty * TS + dy);
    if (warn) wg.globalAlpha = 1;
  }
  for (const b of R.bridges) if (b.st === 'closed') {   // a closed bridge leaves a faint ghost of itself
    wg.globalAlpha = 0.14 + Math.sin(R.t * 0.1) * 0.04; for (let tx = b.x0; tx <= b.x1; tx++) if (tx >= tx0 && tx <= tx1) wg.drawImage(th.tile(T.BRIDGE, '', 0), tx * TS - cam, b.row * TS);
    wg.globalAlpha = 1;
  }
  if (R.slide) drawRainbowRibbon(wg, -EXW, LW + EXW, cam, R.d.surf, R.t);
  if (R.door && !R.slide) drawSecretDoor(wg, R.door.x - cam, GROUND * TS, R.t, R.door.used);
  for (let i = 0; i < R.coinsList.length; i++) {
    const c = R.coinsList[i]; if (c.got) continue;
    const cx = Math.round(c.x - cam); if (cx < -12 || cx > LW + EXW + 12) continue;
    wg.globalAlpha = 0.12 + 0.05 * Math.sin(R.t * 0.1 + i); wg.fillStyle = '#ffd23f'; wg.beginPath(); wg.arc(cx, Math.round(c.y), 8, 0, 6.3); wg.fill(); wg.globalAlpha = 1;   // a soft glow
    drawCoin(wg, cx, c.y, R.t);
    const ph = (R.t + i * 17) % 110;   // an occasional glint
    if (ph < 8) { const s = ph < 4 ? ph : 8 - ph, gx = cx + 3, gy = Math.round(c.y) - 4; wg.fillStyle = '#fff'; wg.fillRect(gx - s, gy, s * 2 + 1, 1); wg.fillRect(gx, gy - s, 1, s * 2 + 1); }
  }
  for (const it of R.items) if (it.state !== 'rise') drawItem(it, cam);
  for (const e of R.enemies) {
    if (e.type === 'dots') { if (e.x - cam > -80 && e.x - cam < LW + EXW + 80) drawDotGroup(wg, e, cam, R.t); continue; }
    const frames = art.foe[e.type], img = frames[Math.floor(e.t / (e.type === 'spike' || e.type === 'zap' ? 5 : e.type === 'hawk' ? 9 : 14)) % frames.length];
    const bx = Math.round(e.x - cam + e.w / 2 - img.width / 2);
    if (FLY.has(e.type)) { if (e.alive) wg.drawImage(img, bx, Math.round(e.y + e.h / 2 - img.height / 2)); continue; }
    const by = Math.round(e.y + e.h - (img.height - 1));
    if (e.alive) wg.drawImage(img, bx, by);
    else if (e.sq > 0) wg.drawImage(img, bx, by + img.height - 6, img.width, 6);
  }
  if (R.boss) drawBoss(cam);
  if (!(R.invuln > 0 && Math.floor(R.invuln / 4) % 2)) drawPlayerPip(cam);
  for (const s of R.shots) { const im = s.egg ? art.proj.egg : art.items.shuriken[Math.floor(s.t / 3) % 2]; wg.drawImage(im, Math.round(s.x - cam - im.width / 2), Math.round(s.y - im.height / 2)); }
  if (R.lava) { // the pits of the Lava Realm are lava (drawn over whatever falls in)
    for (let tx = tx0; tx <= tx1; tx++) if (!R.grid[GROUND][tx] && tx >= 3 && tx * TS < R.d.flagX) drawLava(wg, tx * TS - cam, GROUND * TS + 4, TS, ROWS * TS - GROUND * TS - 4 + EYW + 2, R.t);
  }
  for (const q of R.parts) {
    const qx = Math.round(q.x - cam), qy = Math.round(q.y);
    wg.globalAlpha = q.fade ? Math.min(1, q.life / 12) : 1; wg.fillStyle = q.col;
    if (q.kind === 'star') {   // a twinkling four-point star that shrinks as it fades
      const s = Math.max(1, Math.round((q.size || 3) * Math.min(1, q.life / 16)));
      if ((q.life >> 2) % 3 === 0) wg.fillStyle = '#fff';
      wg.fillRect(qx - s, qy, s * 2 + 1, 1); wg.fillRect(qx, qy - s, 1, s * 2 + 1); if (s > 1) wg.fillRect(qx - 1, qy - 1, 3, 3);
    } else if (q.kind === 'line') wg.fillRect(q.vx < 0 ? qx : qx - q.size, qy, q.size, 1);   // a speed line
    else { const s = q.size || 2; wg.fillRect(qx, qy, s, s); }
  }
  wg.globalAlpha = 1;
  wg.lineWidth = 1.5;
  for (const r of R.rings) { wg.globalAlpha = Math.max(0, 1 - r.t / 16) * 0.9; wg.strokeStyle = r.col; wg.beginPath(); wg.arc(Math.round(r.x - cam), Math.round(r.y), r.r, 0, 6.3); wg.stroke(); }
  wg.globalAlpha = 1;
  wg.restore();
  // the screen shake: the world (not the HUD) jitters, zoomed in a hair so the edges never show
  const shk = FX.shake, sox = shk ? (Math.random() * 2 - 1) * shk : 0, soy = shk ? (Math.random() * 2 - 1) * shk * 0.8 : 0, zm = 1 + shk * 0.0025 + (shk ? 0.004 : 0);
  g.save(); g.translate(UW / 2 + sox, UH / 2 + soy); g.scale(zm, zm); g.translate(-UW / 2, -UH / 2);
  blitWorld();
  if (th.pal.lightning) { const f = R.t % 330; if (f < 4 || (f > 10 && f < 13)) veil(calm() ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.28)'); }   // thunder peaks: a flash of lightning every few seconds
  drawAmb();

  // hi-res layer: number bubbles, popups
  const wx = x => (x - cam) * SC, wy = y => (y - CAMY) * SC;
  for (const b of R.bubbles) {
    if (b.taken) continue; const sx = wx(b.x); if (sx < -EX - 50 || sx > UW + EX + 50) continue;
    const by = wy(b.y) + Math.sin(R.t * 0.07 + b.id) * 4;
    g.fillStyle = `rgba(255,255,255,${0.1 + 0.05 * Math.sin(R.t * 0.08 + b.id)})`; g.beginPath(); g.arc(sx, by, 42 + Math.sin(R.t * 0.08 + b.id) * 3, 0, 6.3); g.fill();   // a soft halo
    numberBubble(sx, by, b.n, 28, b.wob);
  }
  for (const q of R.pops) {
    g.globalAlpha = Math.min(1, (70 - q.t) / 20);
    g.font = `800 26px ${FONT}`; const hw = Math.min(g.measureText(q.text).width / 2 + 12, UW / 2 - 4); // keep the whole popup on screen
    txt(q.text, clamp(wx(q.x), hw - EX, UW + EX - hw), wy(q.y) - q.t * 0.8, 26, q.color, 'center', INK);
  }
  g.globalAlpha = 1;
  g.restore();
  if (R.flash > 0) veil(`rgba(230,40,50,${R.flash / 16 * (calm() ? 0.12 : 0.32)})`);
  if (FX.vig > 0 && !calm()) {   // a red vignette closes in on a hit
    const vg = g.createRadialGradient(UW / 2, UH / 2, UH * 0.35, UW / 2, UH / 2, UW * 0.62);
    vg.addColorStop(0, 'rgba(200,20,40,0)'); vg.addColorStop(1, `rgba(200,20,40,${FX.vig * 0.5})`);
    g.fillStyle = vg; g.fillRect(-EX - 2, -EY - 2, UW + 2 * EX + 4, UH + 2 * EY + 4);
  }
  drawHud();
  if (R.finish) { veil('rgba(255,255,255,' + Math.min(0.5, R.finish.t / 60) + ')'); txt(tr('level_clear'), UW / 2, 210, 64, '#e63946', 'center', INK); }
}

function drawHud() { if (R.boss) drawBossHud(); else if (R.slide) drawSlideHud(); else drawFindHud(); drawHudCommon(); }
// the rainbow slide: its own banner on the left, the dot groups calmed so far on the right (the level clock is paused)
function drawSlideHud() {
  const sl = R.slide;
  g.save(); g.translate(HL, HT);
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(12, 10, 300, 60, 16); rrs(12, 10, 300, 60, 16, '#9775fa', 3);
  ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((c, i) => { g.fillStyle = c; rr(26 + i * 8, 24, 8, 32, 3); });
  txt(tr('slide_title'), 86, 40, 24, '#fff', 'left', null, 800);
  g.restore(); g.save(); g.translate(HR, HT);
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(630, 10, 132, 60, 16); rrs(630, 10, 132, 60, 16, '#9775fa', 3);
  g.save(); g.translate(660, 40); g.scale(2, 2); drawDotFace(g, 0, 0, 1, sl.calmed > 0, R.t); g.restore();
  txt(`${sl.calmed}/${sl.total}`, 752, 34, 30, '#fff', 'right');
  g.restore();
}
function heart(cx, cy, s, on) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.beginPath();
  g.moveTo(0, 0.9); g.bezierCurveTo(-1.6, -0.2, -1, -1.3, 0, -0.5); g.bezierCurveTo(1, -1.3, 1.6, -0.2, 0, 0.9); g.closePath();
  g.fillStyle = on ? '#ff4d6d' : '#59607a'; g.fill(); g.lineWidth = 0.18; g.strokeStyle = INK; g.stroke(); g.restore();
}
function drawBossHud() {
  const B = R.boss, nm = tr('boss_name_' + R.spec.boss);
  g.save(); g.translate(HL, HT); // left group: out to the left screen edge
  // lives
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(12, 10, 190, 60, 16); rrs(12, 10, 190, 60, 16, '#c1121f', 3);
  txt(tr('hearts'), 26, 26, 16, '#ffd0e0', 'left', null, 700);
  for (let i = 0; i < 3; i++) heart(46 + i * 50, 50, 16 + (i < R.hearts && R.invuln > 90 ? 2 : 0), i < R.hearts);
  // boss name + remaining strength
  const bx = 214, bw = 360, bcx = bx + bw / 2; // (the mute button floats at x=584, so stay left of it)
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(bx, 10, bw, 60, 16); rrs(bx, 10, bw, 60, 16, '#ff8a3d', 3);
  g.font = `800 20px ${FONT}`; let sz = 20; while (sz > 12 && g.measureText(nm).width > bw - 24) { sz--; g.font = `800 ${sz}px ${FONT}`; }
  txt(nm, bcx, 27, sz, '#ffd23f');
  const hpMax = B.maxHp || bossHp();
  // the life pills always fill exactly the inside of the panel, whatever the number of lives (3 easy / 4 normal / 5 hard)
  const pgap = 8, pw = (bw - 36 - pgap * (hpMax - 1)) / hpMax;
  for (let i = 0; i < hpMax; i++) {
    const alive = i < hpMax - B.dmg, x = bx + 18 + i * (pw + pgap);
    g.fillStyle = alive ? '#ff6b00' : 'rgba(255,255,255,.18)'; rr(x, 42, pw, 16, 8);
    if (alive) { g.fillStyle = '#ffb703'; rr(x + 5, 45, pw - 10, 5, 3); }
  }
  g.restore(); g.save(); g.translate(HR, HT); // right group: out to the right screen edge
  // eggs
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(630, 10, 132, 60, 16); rrs(630, 10, 132, 60, 16, R.eggs ? '#fffaf0' : '#59607a', 3);
  g.imageSmoothingEnabled = false;
  for (let i = 0; i < 3; i++) { g.globalAlpha = i < R.eggs ? 1 : 0.25; g.drawImage(art.proj.egg, 644 + i * 28, 20, 24, 30); }
  g.globalAlpha = 1;
  txt(R.eggs ? (isTouch ? '\u2726' : 'X') + ' ' + tr('throw_hint') : '', 696, 60, 12, '#ffd0e0', 'center', null, 700);
  g.restore();
  if (B.phase === 'intro') { // introduction banner
    const a = Math.min(1, B.t / 20, (130 - B.t) / 20); g.globalAlpha = Math.max(0, a);
    g.fillStyle = 'rgba(20,16,36,.86)'; rr(UW / 2 - 330, 110, 660, 130, 20); rrs(UW / 2 - 330, 110, 660, 130, 20, '#ff6b00', 4);
    txt(nm, UW / 2, 148, 40, '#ffd23f', 'center', INK);
    wrapLines(tr('boss_hint_' + R.spec.boss), 600, 22).forEach((l, i) => txt(l, UW / 2, 190 + i * 28, 22, '#fff'));
    g.globalAlpha = 1;
  }
}
function drawFindHud() {
  // the label can be any length ("Find:" / "Busca:"): measure it, then fit the number tiles in what is left
  const tg = R.spec.targets, gapw = 4, labelText = tr('find') + ':';
  g.font = `800 22px ${FONT}`; const labelW = g.measureText(labelText).width;
  const x0 = 12 + 14 + labelW + 12, avail = 572 - x0 - 10;
  const sw = clamp(Math.floor(avail / tg.length) - gapw, 24, 38), pw = x0 - 12 + tg.length * (sw + gapw) + 6;
  g.save(); g.translate(HL, HT); // left group: out to the left screen edge
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(12, 10, pw, 60, 16); rrs(12, 10, pw, 60, 16, '#c1121f', 3);
  txt(labelText, 26, 40, 22, '#fff', 'left');
  tg.forEach((n, i) => {
    const x = x0 + i * (sw + gapw), y = 20, done = i < R.next, cur = i === R.next;
    g.fillStyle = done ? '#ffd23f' : cur ? '#ffffff' : 'rgba(255,255,255,.18)'; rr(x, y, sw, 40, 10);
    if (cur) { g.strokeStyle = '#ffd23f'; g.lineWidth = 3 + Math.sin(R.t * 0.2) * 1.5; g.beginPath(); g.roundRect(x - 2, y - 2, sw + 4, 44, 12); g.stroke(); }
    txt(String(n), x + sw / 2, y + 21, n > 99 ? (sw < 34 ? 13 : 15) : n > 9 ? (sw < 34 ? 17 : 20) : 25, done ? INK : cur ? INK : 'rgba(255,255,255,.55)');
  });
  g.restore(); g.save(); g.translate(HR, HT); // right group: out to the right screen edge
  // the clock
  const secs = Math.ceil(R.timeLeft / 60), low = secs <= 30, crit = secs <= 10, hit = R.timeHit > 0 && Math.floor(R.timeHit / 5) % 2 === 0;
  const tcol = hit || (crit && Math.floor(R.t / 15) % 2 === 0) ? '#ff5a5a' : low ? '#ffb347' : '#fff';
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(630, 10, 132, 60, 16); rrs(630, 10, 132, 60, 16, crit ? '#ff5a5a' : '#c1121f', 3);
  g.strokeStyle = tcol; g.lineWidth = 3; g.beginPath(); g.arc(654, 36, 12, 0, 6.3); g.stroke();
  g.beginPath(); g.moveTo(654, 36); g.lineTo(654, 28); g.moveTo(654, 36); g.lineTo(660, 39); g.stroke();
  txt(fmtTime(R.timeLeft), 752, 34, 30, tcol, 'right');
  g.fillStyle = 'rgba(255,255,255,.18)'; rr(642, 55, 108, 8, 4);
  const timeMax = (R.spec.time + (save.difficulty === 'easy' ? 30 : 0)) * 60;
  g.fillStyle = tcol; if (R.timeLeft > 0) rr(642, 55, Math.max(8, 108 * R.timeLeft / timeMax), 8, 4);
  g.restore();
}
function drawPowerRow(kind, label, py, col, bar, barMax) {
  const blinkOff = bar != null && bar > 0 && bar <= POWER_WARN_TICKS && !powerFxVisible(bar);
  g.globalAlpha = blinkOff ? 0.45 : 1;
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(630, py, 132, 40, 14); rrs(630, py, 132, 40, 14, col, 3);
  const im = art.items[kind];   // fitted into a 28x28 box without squashing (the sprites are not all square)
  if (im && !blinkOff) { const k = Math.min(28 / im.width, 28 / im.height), w = Math.round(im.width * k), h = Math.round(im.height * k); g.drawImage(im, 640 + Math.round((28 - w) / 2), py + 4 + Math.round((28 - h) / 2), w, h); }
  txt(label, 755, py + 21, 12, '#ffd0e0', 'right', null, 700);
  if (bar != null && barMax) {
    g.fillStyle = 'rgba(255,255,255,.18)'; rr(682, py + 16, 68, 9, 4);
    g.fillStyle = col; if (!blinkOff) rr(682, py + 16, Math.max(6, 68 * bar / barMax), 9, 4);
  }
  g.globalAlpha = 1;
}
function drawHudCommon() {
  g.save(); g.translate(HR, HT); // power-ups, coins and pause: out to the right screen edge
  let py = 78;
  g.imageSmoothingEnabled = false;
  if (R.carT > 0) {
    drawPowerRow('car', tr('hud_car') + (R.carLights ? ' \u2600' : ' \u2022'), py, '#e03131', R.carT, 600);
    txt((isTouch ? '\u2726' : 'X') + ' ' + (R.carLights ? tr('car_lights_on') : tr('car_lights_off')), 688, py + 21, 11, INK);
    py += 46;
  }
  if (R.flower) {
    drawPowerRow('flower', tr('throw_hint'), py, '#ff8fb1');
    g.fillStyle = '#ffd23f'; rr(676, py + 8, 24, 24, 6); txt(isTouch ? '\u2726' : 'X', 688, py + 21, 18, INK);
    py += 46;
  }
  if (R.ninjaT > 0) { drawPowerRow('ninja', tr('hud_ninja'), py, '#ff8fb1', R.ninjaT, 780); py += 46; }
  if (R.star > 0) { drawPowerRow('star', '', py, '#ffd23f', R.star, 480); py += 46; }
  if (R.springT > 0) { drawPowerRow('spring', tr('hud_spring'), py, '#74c0fc', R.springT, 900); py += 46; }
  if (R.magnetT > 0) { drawPowerRow('magnet', tr('hud_magnet'), py, '#ffd43b', R.magnetT, 720); py += 46; }
  if (R.fartT > 0) { drawPowerRow('fart_box', tr('hud_fart'), py, '#82c91e', R.fartT, JET_TICKS); py += 46; }
  if (R.hammerT > 0) { drawPowerRow('hammer', tr('hud_hammer'), py, '#e8590c', R.hammerT, 600); py += 46; }
  if (R.shield) { drawPowerRow('shield', tr('hud_shield'), py, '#4dabf7'); }
  // coins + pause
  g.fillStyle = 'rgba(20,16,36,.84)'; rr(UW - 190, 10, 130, 44, 14);
  const pop = FX.coinPop > 0 ? 1 + Math.sin(FX.coinPop / 10 * Math.PI) * 0.35 : 1;   // the coin and the number pop on every pickup, and the number counts up
  g.save(); g.translate(UW - 164, 32); g.scale(pop, pop);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, 13, 0, 6.3); g.fill(); g.lineWidth = 3; g.strokeStyle = '#8a5a00'; g.stroke();
  g.restore();
  g.save(); g.translate(UW - 80, 33); g.scale(pop, pop); txt(String(Math.round(FX.coinDisp)), 0, 0, 28, FX.coinPop > 0 ? '#ffe066' : '#fff', 'right'); g.restore();
  if (scene === 'level') button('II', UW - 52, 10, 40, 44, () => { prevScene = 'level'; setScene('pause'); }, { color: '#ff8fb1', dark: '#c24d77', size: 22 });
  else { g.fillStyle = '#c24d77'; rr(UW - 52, 10, 40, 44, 16); txt('II', UW - 32, 33, 22, '#fff', 'center', INK); }
  g.restore();
  if (R.banner > 0) {
    const a = Math.min(1, R.banner / 30, (190 - R.banner) / 20); g.globalAlpha = a;
    g.fillStyle = 'rgba(20,16,36,.82)'; rr(UW / 2 - 300, 100, 600, 112, 20); rrs(UW / 2 - 300, 100, 600, 112, 20, '#c1121f', 4);
    txt(`${tr('level', { n: R.spec.id })} \u00b7 ${R.spec.name[lang]}`, UW / 2, 135, 34, '#ffd23f');
    txt(tr('collect_hint'), UW / 2, 182, 22, '#fff');
    g.globalAlpha = 1;
  }
  if (isTouch) drawTouchControls();
}
function drawTouchControls() {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const r = touchRects();
  for (const k of touchKeys()) {
    const b = r[k], on = touch[k], x = b.x * dpr, y = b.y * dpr, w = b.w * dpr, h = b.h * dpr;
    g.globalAlpha = on ? 0.95 : 0.7; g.fillStyle = k === 'jump' ? '#e63946' : k === 'throw' ? '#ff8fb1' : '#4dabf7'; g.beginPath(); g.arc(x + w / 2, y + h / 2, w / 2, 0, 6.3); g.fill();
    g.lineWidth = 5 * dpr; g.strokeStyle = INK; g.stroke(); g.globalAlpha = 1;
    g.font = `800 ${w * 0.42}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(b.label, x + w / 2, y + h / 2 + 2);
  }
  g.restore();
}

// ---------------- quiz / challenge drawing ----------------
const P = { x: 130, y: 60, w: 700, h: 424 };
function drawChoice(z) {
  const q = z.q;
  const prompt = tr('q_' + q.kind, { n: q.n, m: q.m, a: q.a, b: q.b, c: q.c }), fill = isFill(q), reveal = z.state === 'right' || z.state === 'miss';
  let psz = prompt.length > 28 ? 30 : 36; g.font = `800 ${psz}px ${FONT}`;
  while (psz > 18 && g.measureText(prompt).width > P.w - 60) { psz--; g.font = `800 ${psz}px ${FONT}`; }
  txt(prompt, UW / 2, P.y + 60, psz, INK);
  // feedback band
  let fb = '', fc = '#59639a';
  if (z.state === 'right') { fb = tr('great') + (fill ? '  ' + q.answers.join(' \u00b7 ') : q.kind === 'count' && q.n === 0 ? '  ' + tr('zero_hint') : `  ${q.answer} \u00b7 ${word(q.answer)}`); fc = '#2f9e44'; }
  else if (z.state === 'miss') { fb = tr(z.tag === 'dots' ? 'dots_oops' : 'boss_miss') + (fill ? '' : `  \u2192 ${q.answer}`); fc = '#e03131'; }
  else if (z.orderHint) { fb = tr('fill_not_yet'); fc = '#e8590c'; }
  else if (z.wrong.length) { fb = tr('try_again'); fc = '#e8590c'; }
  if (fb) txt(fb, UW / 2, P.y + 104, 26, fc);
  // visuals
  const cy = P.y + 190;
  if (q.kind === 'count') {
    const rows = Math.ceil(q.n / 5), sp = rows > 2 ? 38 : z.tag === 'dots' ? (rows > 1 ? 52 : 60) : 46, faces = z.tag === 'dots';
    for (let i = 0; i < q.n; i++) {
      const r = Math.floor(i / 5), c = i % 5, inRow = Math.min(5, q.n - r * 5);
      const x = UW / 2 + (c - (inRow - 1) / 2) * sp, y = cy + (r - (rows - 1) / 2) * sp;
      if (faces) {   // the evil dots of the rainbow slide: they smile once counted right
        g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sp / 11.5, sp / 11.5); drawDotFace(g, 0, 0, i, z.state === 'right', gt); g.restore();
        if (z.hint && z.state === 'ask') txt(String(i + 1), x, y + 1, 18, '#fff', 'center', '#7a1f28');
        continue;
      }
      g.fillStyle = '#b02a37'; g.beginPath(); g.arc(x, y + 2, 15, 0, 6.3); g.fill(); g.fillStyle = '#ff5a5f'; g.beginPath(); g.arc(x, y, 15, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x - 5, y - 5, 4, 0, 6.3); g.fill();
      if (z.hint && z.state === 'ask') txt(String(i + 1), x, y + 1, 18, '#fff', 'center', '#7a1f28');
    }
    if (q.n === 0) txt('\u2205', UW / 2, cy, 70, '#c3c9dd');
  } else if (q.kind === 'missing') {
    const bw = 92, gp = 12, tot = q.seq.length * bw + (q.seq.length - 1) * gp;
    q.seq.forEach((n, i) => {
      const x = UW / 2 - tot / 2 + i * (bw + gp), y = cy - bw / 2, blank = i === q.blank && z.state !== 'right';
      g.fillStyle = blank ? '#fff' : (i === q.blank ? '#d3f9d8' : '#d0ebff'); rr(x, y, bw, bw, 14); rrs(x, y, bw, bw, 14, blank ? '#e8590c' : INK, 4);
      if (blank) txt('?', x + bw / 2, y + bw / 2 + 2, 54, '#e8590c'); else txt(String(n), x + bw / 2, y + bw / 2 + 2, n > 99 ? 36 : n > 9 ? 44 : 52, INK);
    });
  } else if (q.kind === 'after' || q.kind === 'before' || q.kind === 'between') {
    const bw = 110, items = q.kind === 'after' ? [q.n, '\u2192', '?'] : q.kind === 'before' ? ['?', '\u2192', q.n] : [q.n, '?', q.m];
    items.forEach((v, i) => {
      const x = UW / 2 - 190 + i * 130;
      if (v === '\u2192') { txt('\u2192', x + bw / 2, cy, 60, '#59639a'); return; }
      const isQ = v === '?', shown = isQ && reveal; const show = shown ? q.answer : v;
      g.fillStyle = isQ ? (shown ? (z.state === 'miss' ? '#ffe3e3' : '#d3f9d8') : '#fff') : '#d0ebff'; rr(x, cy - 50, bw, 100, 14); rrs(x, cy - 50, bw, 100, 14, isQ && !shown ? '#e8590c' : INK, 4);
      txt(String(show), x + bw / 2, cy + 2, 56, isQ && !shown ? '#e8590c' : INK);
    });
  } else if (q.kind === 'multi' || q.kind === 'order') { // several blanks: filled in order, one tile at a time
    const len = q.kind === 'multi' ? q.seq.length : q.answers.length, bw = len > 5 ? 88 : 96, gp = 12, tot = len * bw + (len - 1) * gp;
    for (let i = 0; i < len; i++) {
      const x = UW / 2 - tot / 2 + i * (bw + gp), y = cy - bw / 2;
      const bi = q.kind === 'multi' ? q.blanks.indexOf(i) : i; // which answer this box takes (-1 = a given number)
      let val = q.kind === 'multi' ? q.seq[i] : q.answers[i], blank = false, done = true;
      if (bi >= 0) { done = bi < z.fill || reveal; blank = !done; }
      const cur = bi >= 0 && bi === z.fill && z.state === 'ask';
      const fillc = bi < 0 ? '#d0ebff' : blank ? '#fff' : (z.state === 'miss' && bi >= z.fill ? '#ffe3e3' : '#d3f9d8');
      g.fillStyle = fillc; rr(x, y, bw, bw, 14); rrs(x, y, bw, bw, 14, blank ? '#e8590c' : INK, cur ? 7 : 4);
      if (blank) txt('?', x + bw / 2, y + bw / 2 + 2, 52, '#e8590c'); else txt(String(val), x + bw / 2, y + bw / 2 + 2, val > 99 ? 36 : val > 9 ? 44 : 52, INK);
    }
  } else if (q.kind === 'bigger' || q.kind === 'smaller') {
    txt(q.kind === 'bigger' ? '\u25b2' : '\u25bc', UW / 2, cy, 80, '#ffd23f', 'center', INK);
  } else if (q.kind === 'add' || q.kind === 'sub' || q.kind === 'sum3') {
    const eq = q.kind === 'sum3' ? `${q.a} + ${q.b} + ${q.c} = ?` : q.kind === 'add' ? `${q.a} + ${q.b} = ?` : `${q.a} \u2212 ${q.b} = ?`;
    txt(eq, UW / 2, cy, 52, INK);
  }
  // choices
  const n = q.choices.length, gp = n > 3 ? 18 : 28, bw = n <= 2 ? 190 : n === 3 ? 170 : Math.min(150, Math.floor((P.w - 40 - (n - 1) * gp) / n)), bh = 112, tot = n * bw + (n - 1) * gp, y0 = P.y + 276;
  q.choices.forEach((v, i) => {
    let x = UW / 2 - tot / 2 + i * (bw + gp), y = y0;
    const used = z.used.has(i), wrong = z.wrong.includes(i) || (z.state === 'miss' && i === z.wrongPick);
    const placed = used && z.state === 'ask', right = (z.state === 'right' && i === z.picked) || (used && z.state !== 'ask');
    const show = z.state === 'miss' && !fill && v === q.answer; // after a miss, show the right one
    if (z.shake && z.shake.idx === i) x += Math.sin(z.shake.t * 1.2) * 7;
    const base = wrong ? '#adb5bd' : placed ? '#a5d8ff' : right || show ? '#51cf66' : BCOL[(i * 2 + 1) % 5];
    const dark = wrong ? '#868e96' : placed ? '#339af0' : right || show ? '#2b8a3e' : INK;
    g.fillStyle = dark; rr(x, y + 7, bw, bh, 18); g.fillStyle = base; rr(x, y, bw, bh, 18); rrs(x, y, bw, bh, 18, INK, 5);
    if (z.sel === i && z.state === 'ask' && !wrong && !used) rrs(x - 6, y - 6, bw + 12, bh + 12, 22, '#e63946', 5);
    txt(String(v), x + bw / 2, y + bh / 2 + 2, v > 9 && n > 3 ? 62 : 70, wrong ? '#dee2e6' : INK);
    txt(String(i + 1), x + 20, y + 20, 20, 'rgba(27,27,47,.6)');
    if (z.state === 'ask' && !wrong && !used) btns.push({ x, y, w: bw, h: bh, fn: () => { z.sel = i; answerChoice(i); } });
  });
  if (z.state === 'ask' && z.tag !== 'dots') button(tr('skip'), P.x + P.w - 164, P.y + P.h - 50, 140, 38, skipQuiz, { color: '#adb5bd', dark: '#495057', size: 20 });
}
function drawTrace(z) {
  { // prompt: fit to the panel width, below the round counter / stars
    let sz = 28; g.font = `800 ${sz}px ${FONT}`;
    while (sz > 16 && g.measureText(tr('q_trace')).width > P.w - 150) { sz--; g.font = `800 ${sz}px ${FONT}`; }
    txt(tr('q_trace'), UW / 2, P.y + 66, sz, INK);
  }
  const r = z.rect;
  g.fillStyle = '#fff'; rr(r.x - 10, r.y - 10, r.w + 20, r.h + 20, 18); rrs(r.x - 10, r.y - 10, r.w + 20, r.h + 20, 18, '#e63946', 4);
  g.drawImage(z.show, r.x, r.y);
  g.drawImage(z.ink, r.x, r.y);
  if (z.msg) txt(z.msg, UW / 2, P.y + 96, 22, '#e8590c');
  else if (z.state === 'right') txt(`${tr('great')}  ${z.n} \u00b7 ${word(z.n)}`, UW / 2, P.y + 96, 24, '#2f9e44');
  if (z.state === 'ask') {
    button(tr('clear'), P.x + 24, P.y + P.h - 50, 140, 38, () => clearTrace(z), { color: '#ffa94d', dark: '#d9480f', size: 20 });
    button(tr('skip'), P.x + P.w - 164, P.y + P.h - 50, 140, 38, skipQuiz, { color: '#adb5bd', dark: '#495057', size: 20 });
  }
}
function drawQuizPanel() {
  const z = QZ; if (!z) return;
  panel(P.x, P.y, P.w, P.h);
  if (z.tag === 'bonus') { g.fillStyle = '#ffd23f'; rr(P.x + 18, P.y - 16, 230, 36, 12); rrs(P.x + 18, P.y - 16, 230, 36, 12, INK, 4); txt('\u2605 ' + tr('bonus'), P.x + 133, P.y + 3, 20, INK); }
  else if (z.tag === 'boss') {
    g.fillStyle = '#ff6b00'; rr(P.x + 18, P.y - 16, 270, 36, 12); rrs(P.x + 18, P.y - 16, 270, 36, 12, INK, 4); txt(tr('boss_q'), P.x + 153, P.y + 3, 20, '#fff', 'center', INK);
    for (let i = 0; i < 3; i++) heart(P.x + P.w - 130 + i * 40, P.y + 32, 14, i < R.hearts);
  } else if (z.tag === 'dots') {   // the 20-second countdown
    g.fillStyle = '#9775fa'; rr(P.x + 18, P.y - 16, 270, 36, 12); rrs(P.x + 18, P.y - 16, 270, 36, 12, INK, 4); txt(tr('slide_title'), P.x + 153, P.y + 3, 20, '#fff', 'center', INK);
    const left = Math.max(0, z.limit - (z.state === 'ask' ? z.t : z.limit)), frac = left / z.limit, secs = Math.ceil(left / 60), low = secs <= 5;
    const bx = P.x + P.w - 330, bw = 220;
    g.fillStyle = 'rgba(27,27,47,.15)'; rr(bx, P.y + 24, bw, 18, 9);
    g.fillStyle = low ? '#e03131' : frac < 0.5 ? '#ffa94d' : '#51cf66'; if (z.state === 'ask') rr(bx, P.y + 24, Math.max(10, bw * frac), 18, 9);
    txt(z.state === 'ask' ? `${secs} ${tr('secs_left')}` : '', bx + bw + 40, P.y + 34, 26, low ? '#e03131' : INK, 'center');
  } else if (C) { txt(tr('round', { a: C.i + 1, b: C.rounds.length }), P.x + 26, P.y + 34, 20, '#7a86b8', 'left'); C.rounds.forEach((_, i) => star(P.x + P.w - 30 - (C.rounds.length - 1 - i) * 34, P.y + 34, 13, i < C.i)); }
  if (z.type === 'trace') drawTrace(z); else drawChoice(z);
  // "listen again" button (outside the panel, on the right)
  const bx = P.x + P.w + 22, by = P.y + 24, br = 36;
  g.fillStyle = '#0b0b18'; g.beginPath(); g.arc(bx + br, by + br + 6, br, 0, 6.3); g.fill();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(bx + br, by + br, br, 0, 6.3); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  const cx = bx + br - 6, cy = by + br;
  g.fillStyle = INK; g.beginPath(); g.moveTo(cx - 12, cy - 6); g.lineTo(cx - 4, cy - 6); g.lineTo(cx + 6, cy - 15); g.lineTo(cx + 6, cy + 15); g.lineTo(cx - 4, cy + 6); g.lineTo(cx - 12, cy + 6); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(cx + 8, cy, 7, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(cx + 8, cy, 15, -0.9, 0.9); g.stroke();
  btns.push({ x: bx, y: by, w: br * 2, h: br * 2, fn: () => readQuestion(z) });
}

// ---------------- map ----------------
const NODES1 = [{ x: 140, y: 366 }, { x: 310, y: 246 }, { x: 490, y: 354 }, { x: 670, y: 240 }, { x: 836, y: 340 }];
const NODES2 = [{ x: 130, y: 330 }, { x: 300, y: 372 }, { x: 480, y: 256 }, { x: 660, y: 362 }, { x: 830, y: 262 }];
const NODES3 = [{ x: 130, y: 372 }, { x: 310, y: 290 }, { x: 480, y: 360 }, { x: 650, y: 262 }, { x: 830, y: 330 }];   // the sky path climbs and dips between islands
// look of each world's map: [tab colour, tab shade, path edge, path fill, path dots, castle wall, castle roof, castle flag]
const MAPSTYLE = [
  { tab: '#e63946', dark: '#9a1a24', edge: '#5a3a2a', fill: '#e8c07a', dots: '#fff6d6', wall: '#f1ead8', roof: '#2f3a66', flag: '#ffd23f', veil: 'rgba(255,255,255,.10)' },
  { tab: '#ff6b00', dark: '#a83c00', edge: '#2a0f10', fill: '#6a3a2a', dots: '#ff9a3c', wall: '#3a2430', roof: '#7a1f14', flag: '#ff6b00', veil: 'rgba(0,0,0,.10)' },
  { tab: '#4dabf7', dark: '#1c6fb8', edge: '#7a9cc8', fill: '#ffffff', dots: '#9fd0ff', wall: '#ffffff', roof: '#6741d9', flag: '#ffe066', veil: 'rgba(255,255,255,.06)' },
];
function drawMap() {
  const ms = MAPSTYLE[curWorld - 1], NODES = [NODES1, NODES2, NODES3][curWorld - 1], lvls = worldLevels(curWorld);
  backdrop(mapTheme(), sceneT * 0.1);
  veil(ms.veil);
  drawAmb();
  g.save(); g.translate(HL, HT); // title block: out to the top-left screen corner
  txt(tr('title'), 34, 52, 50, '#e63946', 'left', '#fff', 900);
  txt(tr('map_title'), 36, 98, 24, '#fff', 'left', INK);
  g.restore();
  // world tabs (each world stays locked until the boss of the one before it is beaten)
  [1, 2, 3].forEach((w, i) => {
    const open = worldOpen(w), on = w === curWorld, lab = (open ? '' : '\ud83d\udd12 ') + w + ' \u00b7 ' + tr('world' + w), st = MAPSTYLE[w - 1];
    button(lab, 226 + i * 178, 16, 168, 40, () => switchWorld(w), { color: on ? st.tab : open ? '#fff' : '#9aa4bd', dark: on ? st.dark : '#adb5bd', size: 18 });
  });
  // language chips
  g.save(); g.translate(HR, HT); // top-right screen corner
  [['en', 'EN'], ['es', 'ES']].forEach(([l, label], i) => button(label, UW - 130 + i * 62, 16, 54, 40, () => setLang(l), { color: lang === l ? '#e63946' : '#fff', dark: lang === l ? '#9a1a24' : '#adb5bd', size: 20 }));
  g.restore();
  [['easy', 'diff_easy'], ['normal', 'diff_normal'], ['hard', 'diff_hard']].forEach(([d, k], i) => {
    button(tr(k), 412 + i * 96, 62, 88, 34, () => setDifficulty(d), { color: save.difficulty === d ? '#51cf66' : '#fff', dark: save.difficulty === d ? '#2b8a3e' : '#adb5bd', size: 16 });
  });
  // grown-ups corner (progress report behind a quick sum)
  if (scene === 'map') { g.save(); g.translate(HL, Math.max(0, EY - safe.b / (S / dpr))); button('\ud83d\udc6a ' + tr('grownups'), 8, 480, 136, 42, showParent, { color: '#adb5bd', dark: '#6c757d', size: 17 }); g.restore(); }
  // path
  g.lineCap = 'round'; g.lineJoin = 'round';
  const pathD = () => { g.beginPath(); NODES.forEach((n, i) => { if (!i) g.moveTo(n.x, n.y); else { const a = NODES[i - 1]; g.quadraticCurveTo((a.x + n.x) / 2, (a.y + n.y) / 2 + (i % 2 ? -50 : 50), n.x, n.y); } }); };
  for (const [w, col] of [[28, ms.edge], [20, ms.fill]]) { pathD(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
  g.setLineDash([2, 22]); pathD(); g.lineWidth = 5; g.strokeStyle = ms.dots; g.stroke(); g.setLineDash([]);
  lvls.forEach((lv, i) => {
    const n = NODES[i], unlocked = levelPlayable(lv), sel = i === mapSel, st = save.stars[lv.id] || 0, rec = i === recommendedLevel(), r = sel ? 40 : 34;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(n.x, n.y + r, r * 0.9, 9, 0, 0, 6.3); g.fill();
    g.fillStyle = INK; g.beginPath(); g.arc(n.x, n.y, r + 5, 0, 6.3); g.fill();
    g.fillStyle = !unlocked ? '#9aa4bd' : st ? '#51cf66' : '#ffd23f'; g.beginPath(); g.arc(n.x, n.y, r, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(n.x - r * 0.3, n.y - r * 0.4, r * 0.35, r * 0.18, -0.6, 0, 6.3); g.fill();
    if (unlocked) txt(String(lv.id), n.x, n.y + 2, 44, INK); else { g.fillStyle = '#4b5470'; rr(n.x - 14, n.y - 4, 28, 22, 5); g.strokeStyle = '#4b5470'; g.lineWidth = 5; g.beginPath(); g.arc(n.x, n.y - 5, 9, Math.PI, 0); g.stroke(); }
    for (let k = 0; k < 3; k++) star(n.x + (k - 1) * 26, n.y + r + 24, 10, k < st);
    if (rec && unlocked && !st) { g.fillStyle = '#4dabf7'; g.beginPath(); g.arc(n.x + r + 8, n.y - r, 10, 0, 6.3); g.fill(); txt('!', n.x + r + 8, n.y - r + 1, 14, '#fff'); }
    if (i === 4) { // the last level of a world: a castle (and a boss inside)
      g.fillStyle = ms.wall; g.fillRect(n.x - 24, n.y - r - 34, 48, 26); g.fillStyle = ms.roof; g.fillRect(n.x - 30, n.y - r - 42, 60, 10); g.fillRect(n.x - 16, n.y - r - 58, 32, 8); g.fillStyle = ms.flag; g.fillRect(n.x - 2, n.y - r - 68, 4, 10);
    }
    btns.push({ x: n.x - r, y: n.y - r, w: r * 2, h: r * 2 + 30, fn: () => { if (mapSel === i) tryStart(i); else { mapSel = i; SFX.click(); } } });
  });
  // Pip marker
  const cur = NODES[mapSel], bob = Math.sin(sceneT * 0.1) * 4;
  drawSpriteBig(art.pip[Math.floor(sceneT / 12) % 2 ? 'idle' : 'jump'], cur.x, cur.y - 44 + bob, 3, false);
  // info panel
  const lv = lvls[mapSel], unl = levelPlayable(lv);
  g.fillStyle = 'rgba(20,16,36,.88)'; rr(UW / 2 - 330, 452, 660, 76, 18); rrs(UW / 2 - 330, 452, 660, 76, 18, '#c1121f', 3);
  txt(`${tr('level', { n: lv.id })} \u00b7 ${lv.name[lang]}`, UW / 2 - 310, 477, 28, '#ffd23f', 'left');
  const tBonus = save.difficulty === 'easy' ? ' (+30s)' : '';
  const sub = !unl && lv.world > 1 ? tr('world_locked' + lv.world) : unl ? tr('nums', { a: lv.targets[0], b: lv.targets[lv.targets.length - 1] }) + `  \u00b7  ${fmtTime((lv.time + (save.difficulty === 'easy' ? 30 : 0)) * 60)}${tBonus}` + (mapSel === recommendedLevel() && !levelCleared(lv.id) ? `  \u00b7 ${tr('recommended')}` : '') : tr('locked');
  txt(sub, UW / 2 - 310, 508, 19, '#fff', 'left', null, 700);
  button(tr('play'), UW / 2 + 160, 460, 160, 60, () => tryStart(mapSel), { color: '#51cf66', dark: '#2b8a3e', size: 30, disabled: !unl });
}

// ---------------- other scenes ----------------
function drawPause() {
  veil('rgba(10,10,24,.62)');
  panel(UW / 2 - 220, 100, 440, 410);
  txt(tr('pause'), UW / 2, 160, 44, INK);
  button(tr(save.calm ? 'calm_on' : 'calm_off'), UW / 2 - 130, 466, 260, 34, () => { save.calm = !save.calm; persist(); SFX.click(); }, { color: save.calm ? '#51cf66' : '#fff', dark: save.calm ? '#2b8a3e' : '#adb5bd', size: 17 });
  button(tr('resume'), UW / 2 - 130, 205, 260, 62, resumeGame, { color: '#51cf66', dark: '#2b8a3e', size: 30 });
  button(tr('map'), UW / 2 - 130, 285, 260, 62, () => { enterMap(R ? R.spec.world : curWorld); }, { color: '#4dabf7', dark: '#1c7ed6', size: 28 });
  [['en', 'EN'], ['es', 'ES']].forEach(([l, label], i) => button(label, UW / 2 - 66 + i * 76, 362, 56, 44, () => setLang(l), { color: lang === l ? '#e63946' : '#fff', dark: lang === l ? '#9a1a24' : '#adb5bd', size: 20 }));
  [['easy', 'diff_easy'], ['normal', 'diff_normal'], ['hard', 'diff_hard']].forEach(([d, k], i) => button(tr(k), UW / 2 - 150 + i * 100, 422, 88, 36, () => setDifficulty(d), { color: save.difficulty === d ? '#51cf66' : '#fff', dark: save.difficulty === d ? '#2b8a3e' : '#adb5bd', size: 16 }));
}
function drawTimeUp() {
  veil('rgba(10,10,24,.66)');
  panel(UW / 2 - 290, 60, 580, 420);
  const cx = UW / 2, cy = 142, bl = R && R.bossLost;
  if (bl) { // lost the boss fight: three empty hearts
    for (let i = 0; i < 3; i++) heart(cx + (i - 1) * 62, cy, 34, false);
  } else {
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(cx - 26, cy - 40, 12, 0, 6.3); g.arc(cx + 26, cy - 40, 12, 0, 6.3); g.fill();
    g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, 44, 0, 6.3); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 37, 0, 6.3); g.fill();
    g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - 24); g.moveTo(cx, cy); g.lineTo(cx + 17, cy + 8); g.stroke();
  }
  txt(bl ? tr('boss_lost') : tr('timeup'), cx, 230, 46, '#e63946', 'center', INK);
  const lines = wrapLines(bl ? tr('boss_lost_sub') : tr('timeup_sub'), 500, 22);
  lines.forEach((l, i) => txt(l, cx, 282 + i * 30, 22, INK, 'center', null, 700));
  button(tr('retry'), cx - 150, 348, 300, 66, retryAfterFail, { color: '#51cf66', dark: '#2b8a3e', size: 32 });
  button(tr('map'), cx - 90, 424, 180, 40, () => enterMap(R ? R.spec.world : undefined), { color: '#4dabf7', dark: '#1c7ed6', size: 20 });
}
function drawResult() {
  backdrop(R ? R.spec.theme : 'map', sceneT * 0.2);
  panel(UW / 2 - 300, 40, 600, 466);
  const last = resultInfo.gameEnd, we = resultInfo.worldEnd;
  txt(last ? tr('finished') : we ? tr('world_clear') : tr('level_clear'), UW / 2, 102, last ? 36 : we ? 40 : 50, '#e63946', 'center', INK);
  if (last) txt(tr('finished_sub'), UW / 2, 146, 24, INK);
  else if (resultInfo.newWorld) txt(tr('world' + (resultInfo.world + 1) + '_unlocked'), UW / 2, 146, 22, '#d9480f');
  else if (resultInfo.boss) txt(tr('boss_win'), UW / 2, 146, 24, '#2f9e44');
  for (let i = 0; i < 3; i++) {
    const shown = sceneT > 25 + i * 22, on = i < resultInfo.stars;
    if (shown && on && sceneT === 26 + i * 22) { SFX.star(); burstUI(UW / 2 + (i - 1) * 110, 232, 16); }
    const sc = shown ? 1 + Math.max(0, 0.5 - (sceneT - 25 - i * 22) * 0.04) : 0.001;
    g.save(); g.translate(UW / 2 + (i - 1) * 110, 232 - (i === 1 ? 14 : 0)); g.scale(sc, sc); star(0, 0, 48, on); g.restore();
  }
  // the coins count up after the stars, with a tick for each step; then the time bonus slides in
  const cn = resultInfo.coins, ct = clamp((sceneT - 90) / 60, 0, 1), shownC = Math.round(cn * (1 - (1 - ct) ** 2));
  if (sceneT > 90 && ct < 1 && sceneT % 3 === 0 && shownC > 0) SFX.count(shownC);
  if (sceneT === 152) SFX.coin(4);
  const cp = sceneT > 150 && sceneT < 162 ? 1 + Math.sin((sceneT - 150) / 12 * Math.PI) * 0.25 : 1;
  g.save(); g.translate(UW / 2 - 90, 318); g.scale(cp, cp); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, 15, 0, 6.3); g.fill(); g.lineWidth = 3; g.strokeStyle = '#8a5a00'; g.stroke(); g.restore();
  txt(`${tr('coins')}: ${shownC}`, UW / 2 - 64, 320, 28 * cp, INK, 'left');
  g.globalAlpha = clamp((sceneT - 150) / 20, 0, 1);
  txt(`${tr('time_bonus')}: +${resultInfo.bonus}  (${fmtTime(resultInfo.secs * 60)})`, UW / 2, 358 + (1 - g.globalAlpha) * 10, 22, '#59639a');
  g.globalAlpha = 1;
  if (!last) button(resultInfo.newWorld ? tr('to_world' + (resultInfo.world + 1)) : we ? tr('map') : tr('next'), UW / 2 - 140, 384, 280, 58, resultNext, { color: '#51cf66', dark: '#2b8a3e', size: 28 });
  else button(tr('map'), UW / 2 - 140, 384, 280, 58, () => enterMap(resultInfo.world), { color: '#4dabf7', dark: '#1c7ed6', size: 28 });
  button(tr('replay'), UW / 2 - 170, 454, 160, 38, () => startLevel(resultInfo.idx), { color: '#ffa94d', dark: '#d9480f', size: 18 });
  if (!last) button(tr('map'), UW / 2 + 10, 454, 160, 38, () => enterMap(resultInfo.world), { color: '#4dabf7', dark: '#1c7ed6', size: 18 });
}

function draw() {
  btns = [];
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b0b18'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.setTransform(S, 0, 0, S, ox, oy); g.save(); g.beginPath(); g.rect(-EX, -EY, UW + 2 * EX, UH + 2 * EY); g.clip(); // the whole screen (the 960x544 design area is its centre)
  if (scene === 'title' || scene === 'map') drawMap();
  else if (scene === 'level' || scene === 'pause' || scene === 'quiz' || scene === 'timeup') {
    if (R) drawLevel();
    if (scene === 'quiz') { veil('rgba(10,10,24,.55)'); drawQuizPanel(); }
    if (scene === 'pause') { if (prevScene !== 'level') drawMap(); drawPause(); }
    if (scene === 'timeup') drawTimeUp();
  } else if (scene === 'challenge') { backdrop(R.spec.theme, sceneT * 0.2); veil('rgba(10,10,24,.28)'); drawQuizPanel(); }
  else if (scene === 'result') drawResult();
  for (const q of confetti) { g.globalAlpha = clamp(q.life / 30, 0, 1); g.fillStyle = q.col; g.fillRect(q.x, q.y, q.s, q.s); }
  g.globalAlpha = 1;
  g.restore();
  if (innerHeight > innerWidth * 1.1 && scene !== 'title') { // portrait phone: nudge to rotate
    g.setTransform(1, 0, 0, 1, 0, 0);
    const bw = Math.min(canvas.width * 0.92, 520 * dpr), bh = 46 * dpr, bx = (canvas.width - bw) / 2, by = 8 * dpr;
    g.fillStyle = 'rgba(20,16,36,.92)'; g.beginPath(); g.roundRect(bx, by, bw, bh, 14 * dpr); g.fill();
    g.font = `800 ${16 * dpr}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23f'; g.fillText('\u21bb ' + tr('rotate'), canvas.width / 2, by + bh / 2);
  }
  if (debug) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0f0'; g.font = `${12 * dpr}px monospace`; g.textAlign = 'left'; g.fillText(`fps ${fps} scene ${scene} tick ${gt}`, 8 * dpr, canvas.height - 8 * dpr); }
}

let acc = 0, last = performance.now(), frames = 0, fps = 0, fpsT = last;
function frame(now) {
  const dt = Math.min(100, now - last); last = now; frames++;
  if (now - fpsT > 1000) { fps = frames; frames = 0; fpsT = now; }
  acc += dt * SPEED;
  let guard = 0;
  while (acc >= STEP && guard++ < 40) { acc -= STEP; update(); }
  draw(); requestAnimationFrame(frame);
}

// ---------------- test hook ----------------
function ensureLevel(a) { card.hidden = true; if (!R) startLevel(clamp((a.level || 1) - 1, 0, LEVELS.length - 1)); }
function doAction(a) {
  if (!a) return false;
  if (a.type === 'start') { if (scene === 'title') enterMap(); return true; }
  if (a.type === 'level') { card.hidden = true; startLevel(clamp((a.level || 1) - 1, 0, LEVELS.length - 1)); return true; }
  // ---- boss / world / parent-page test helpers
  if (a.type === 'boss') { card.hidden = true; const i = clamp((a.level || 5) - 1, 0, LEVELS.length - 1); if (!R || R.idx !== i) startLevel(i); if (!R.spec.boss) return false; enterBoss(); if (a.skipIntro) R.boss.t = 130; return true; }
  if (a.type === 'eggs') { if (R) R.eggs = clamp(a.count ?? 1, 0, 3); return true; }
  if (a.type === 'difficulty') { setDifficulty(a.level || 'normal'); return true; }
  if (a.type === 'clear') { if (a.level) save.cleared[a.level] = true; else LEVELS.forEach(l => { save.cleared[l.id] = true; }); persist(); return true; }
  if (a.type === 'bosshit') { if (R && R.boss) { R.boss.phase = 'fight'; R.invuln = 0; bossHit(R.boss.x); } return true; }
  if (a.type === 'bossegg') { if (R && R.boss) { R.boss.phase = 'fight'; bossHurt('egg'); } return true; }
  if (a.type === 'world') {
    card.hidden = true;
    const w = clamp(a.world || 1, 1, WORLDS);
    for (let i = 1; i <= (w - 1) * LEVELS_PER_WORLD; i++) save.cleared[i] = true;   // opening world N = every level before it is cleared
    save.unlocked = Math.max(save.unlocked, (w - 1) * LEVELS_PER_WORLD + 1); persist();
    enterMap(w); return true;
  }
  if (a.type === 'pos') {   // test helper: put the pig on the first solid tile under column x (for screenshots)
    if (!R) return false; const p = R.player, tx = Math.floor((a.x ?? 0) / TS);
    let ty = 0; while (ty < ROWS && !(R.grid[ty] && R.grid[ty][tx])) ty++;
    p.x = tx * TS + 2; p.y = ty * TS - p.h; p.vx = p.vy = 0; p.onGround = true; R.invuln = 0; return true;
  }
  // ---- World 3 trap helpers: the rainbow slide, the secret target block, the bridges' clock
  if (a.type === 'slide') { ensureLevel(a); if (R.slide) return true; startSlide(); return !!R.slide; }
  if (a.type === 'leave') { if (R && R.slide) leaveSlide(); return true; }
  if (a.type === 'secret') { ensureLevel(a); const s = R.d.secret; if (!s) return false; hitTarget(s.tx, s.ty); return true; }
  if (a.type === 'bridgeclock') { if (!R) return false; R.t = a.t ?? R.t; return true; }
  if (a.type === 'parent') { card.hidden = true; showParent(a.skipGate === true); return true; }
  if (a.type === 'seedlog') { seedFakeLog(a.count || 160); return true; }
  if (a.type === 'trace') { ensureLevel(a); beginChallenge({ kinds: ['trace'], n: a.n || 14 }); return true; }
  if (a.type === 'bot') { bot = a.on !== false; if (scene === 'title') enterMap(); return true; }
  if (a.type === 'unlock') { save.unlocked = LEVELS.length; return true; }
  if (a.type === 'challenge') { ensureLevel(a); beginChallenge({ kinds: a.kinds, n: a.n }); return true; }
  if (a.type === 'bonus') { ensureLevel(a); openBlockQuiz(5, 10); return true; }
  if (a.type === 'result') { ensureLevel(a); stats.mistakes = 0; finishLevel(); return true; }
  if (a.type === 'timeup') { ensureLevel(a); timeUp(); return true; }
  if (a.type === 'time') { ensureLevel(a); R.timeLeft = Math.max(1, (a.seconds || 10) * 60); return true; }
  if (a.type === 'hit') { ensureLevel(a); R.invuln = 0; hurtPlayer(R.player.x + R.player.w / 2 + 1); return true; }
  if (a.type === 'power') { ensureLevel(a); givePower(a.kind || 'flower', R.player.x, R.player.y - 10); return true; }
  if (a.type === 'spawn') { ensureLevel(a); spawnItem(a.kind || 'flower', Math.floor(R.player.x / TS) + 2, 10); return true; }
  if (a.type === 'throw') { throwShuriken(); return true; }
  if (a.type === 'read') { readQuestion(QZ); return true; }
  if (a.type === 'solve') { if (QZ) { if (QZ.type === 'trace') solveTrace(QZ); else solveChoice(QZ); } return true; }
  if (a.type === 'wrong') { if (QZ && QZ.type === 'choice') { const q = QZ.q, w = q.choices.findIndex((v, i) => v !== (isFill(q) ? q.answers[QZ.fill] : q.answer) && !QZ.used.has(i)); if (w >= 0) answerChoice(w); } return true; }
  if (a.type === 'stroke') { // simulate a finger stroke on the trace area: a:{x0,y0,x1,y1} in glyph coordinates, up:true lifts the finger
    const z = QZ; if (!z || z.type !== 'trace' || z.state !== 'ask') return false;
    const r = z.rect, pe = { pointerId: 99 }, p0 = { x: r.x + a.x0, y: r.y + a.y0 }, p1 = { x: r.x + a.x1, y: r.y + a.y1 };
    traceStart(z, p0, pe); for (let k = 1; k <= 12; k++) traceMove(z, { x: p0.x + (p1.x - p0.x) * k / 12, y: p0.y + (p1.y - p0.y) * k / 12 }); if (a.up !== false) traceEnd(z);
    return true;
  }
  if (a.type === 'answer') { answerChoice(a.index | 0); return true; }
  if (a.type === 'lang') { setLang(a.lang === 'es' ? 'es' : 'en'); return true; }
  return false;
}
// test helper: fill the learning log with believable sample answers (in memory only, so the report page can be checked)
function seedFakeLog(n) {
  const rng = mulberry32(12345), kinds = ['trace', 'count', 'missing', 'after', 'before', 'bigger', 'smaller', 'between', 'multi', 'order'], log = [];
  for (let i = 0; i < n; i++) {
    const k = kinds[Math.floor(rng() * kinds.length)], w2 = ['between', 'multi', 'order'].includes(k) || rng() < 0.3;
    const num = w2 ? 16 + Math.floor(rng() * 35) : 1 + Math.floor(rng() * 15);
    const base = k === 'trace' ? 9000 : k === 'multi' || k === 'order' ? 12000 : k === 'count' ? 3500 : 5000;
    const good = rng() > (k === 'multi' ? 0.55 : k === 'before' ? 0.4 : num % 7 === 0 ? 0.6 : 0.15);
    log.push({ t: Date.now() - (n - i) * 1200000, k, n: num, lv: w2 ? 6 + Math.floor(rng() * 5) : 1 + Math.floor(rng() * 5), w: w2 ? 2 : 1, ms: Math.round(base * (0.5 + rng())), ok: good ? 1 : 0, tries: good ? 1 : 2 });
  }
  save.log = log;
}
function runSelfTests() {
  const fails = [];
  const ok = (c, m) => { if (!c) fails.push(m); };
  ok(LEVELS.length === WORLDS * LEVELS_PER_WORLD && [1, 2, 3].every(w => worldLevels(w).length === LEVELS_PER_WORLD), 'three worlds of five levels');
  ok(LEVELS.filter(l => l.boss).map(l => l.boss).join() === 'chicken,fried,storm', 'a boss at the end of each world');
  { const A = buildBossArena(); ok(A.cols * TS === LW && A.grid[GROUND].every(v => v), 'boss arena fits the screen and has solid ground'); }
  ok(art.boss.chicken.length === 3 && art.boss.fried.length === 3 && art.boss.storm.length === 3 && art.proj.egg.width > 0 && art.proj.feather.width > 0 && art.proj.orb.width > 0 && art.items.basket.width > 0, 'boss art');
  ok(worldLevels(3).every(l => l.sky && l.within === 100 && !(l.blockKinds || []).some(k => k === 'count' || k === 'sum3') && !l.challenge.some(k => k === 'count' || k === 'sum3')), 'world 3: sky levels, numbers up to 100, no dot counting');
  ok(PAL[mapTheme()] && !!PAL.skymap && getTheme('skymap').tile(T.GRASS), 'sky map theme');
  ok(worldOpen(1) && worldOpen(2) === worldCleared(1) && worldOpen(3) === worldCleared(2), 'each world opens when the one before is cleared');
  ok(['puff', 'hawk', 'zap'].every(f => art.foe[f] && art.foe[f].length === 2 && FLY.has(f) === (f === 'hawk') && NOSTOMP.has(f) === (f === 'zap')), 'sky foes');
  for (const e of validateChunks()) ok(false, e);
  for (const spec of LEVELS) {
    const d = buildLevel(spec);
    ok(d.bubbles.length === spec.targets.length * 2, `L${spec.id}: bubble count`);
    ok(d.qblocks.length >= 1, `L${spec.id}: has ? blocks`);
    ok(d.flagX < d.cols * TS, `L${spec.id}: gate inside level`);
    ok(d.enemies.length >= 2, `L${spec.id}: has enemies`);
    { // a new run keeps the layout but changes decoys / sides
      const A = buildLevel(spec, 111), B = buildLevel(spec, 222), sets = new Set();
      ok(A.grid.every((r, i) => r.join('') === B.grid[i].join('')) && JSON.stringify(A.enemies.map(e => [e.type, e.x])) === JSON.stringify(B.enemies.map(e => [e.type, e.x])), `L${spec.id}: layout stable across runs`);
      ok(JSON.stringify(A.bubbles.filter(b => !b.decoy).map(b => b.n)) === JSON.stringify(B.bubbles.filter(b => !b.decoy).map(b => b.n)), `L${spec.id}: right numbers unchanged`);
      for (let s = 1; s <= 8; s++) sets.add(JSON.stringify(buildLevel(spec, s * 7919).bubbles.map(b => [b.n, b.x])));
      ok(sets.size > 1, `L${spec.id}: decoys vary between runs`);
    }
    ok(d.enemies.every(e => art.foe[e.type] && art.foe[e.type].length), `L${spec.id}: enemy art`);
    ok(spec.time >= 180 && spec.time <= 260, `L${spec.id}: time budget`);
    ok(spec.powerPool && spec.powerPool.length >= 1, `L${spec.id}: power pool`);
    ok(d.bubbles.every(b => b.decoy || spec.targets.includes(b.n)), `L${spec.id}: right bubbles are targets`);
    ok(spec.targets.every(t => d.bubbles.filter(b => !b.decoy && b.n === t).length === 1), `L${spec.id}: each target once`);
    for (const b of d.bubbles.filter(b => !b.decoy)) {
      const tx = Math.floor(b.x / TS);
      let clash = false;
      for (let y = Math.floor((b.y - 10) / TS); y <= Math.floor((b.y + 10) / TS); y++) if (d.grid[y] && d.grid[y][tx] > 0) clash = true;   // the bubble's body must not overlap any solid tile
      ok(!clash, `L${spec.id}: bubble ${b.n} not inside brick stack`);
    }
    const th = getTheme(spec.theme);
    ok(th && th.tile(T.GRASS) && th.tile(T.PIPE, 'tl') && th.tile(T.QBLOCK, '', 1), `L${spec.id}: theme tiles`);
    let run = 0, maxRun = 0;
    for (let x = 0; x < d.cols; x++) { if (!d.grid[GROUND][x] && !d.grid[12][x]) { run++; maxRun = Math.max(maxRun, run); } else run = 0; }
    if (!spec.sky) ok(maxRun <= 4, `L${spec.id}: gap too wide (${maxRun})`);   // (sky levels are crossed cloud by cloud: their chunks are proven by validateChunks)
    else ok(d.chunks.filter(c => CHUNKS[c.kind][c.variant].sky).length >= 1, `L${spec.id}: has sky chunks`);
    // the pig jumps ~60px (3.75 tiles): no solid stack standing on the ground may be taller than 3 tiles, otherwise the level can't be finished
    for (let x = 0; x < d.cols; x++) { let h = 0; for (let y = GROUND - 1; y >= 0 && d.grid[y][x] !== 0; y--) h++; ok(h <= 3, `L${spec.id}: wall ${h} tiles tall at column ${x} (max 3)`); }
    const rng = mulberry32(spec.id);
    for (let i = 0; i < 120; i++) for (const k of (spec.blockKinds || BLOCK_KINDS)) {
      const q = genQuestion(k, spec.range, rng, { zero: spec.zero, step: spec.step, within: spec.within, difficulty: 'normal' });
      ok(q.choices.includes(q.answer) && new Set(q.choices).size === q.choices.length, `L${spec.id}: ${k} choices`);
      if (!['add', 'sub', 'sum3'].includes(k) && !q.choices.every(v => v >= 0 && v <= Math.max(15, spec.range[1] + 10))) ok(false, `L${spec.id}: ${k} range`);
      if (spec.step > 1 && !['add', 'sub', 'sum3'].includes(k) && !(q.choices.every(v => v % spec.step === 0) && (q.seq || [q.n ?? q.answer]).every(v => v % spec.step === 0))) ok(false, `L${spec.id}: ${k} stays on steps of ${spec.step}`);
      if (spec.within && (k === 'add' || k === 'sub')) {
        ok(q.answer === (k === 'add' ? q.a + q.b : q.a - q.b) && q.answer >= (k === 'add' ? 2 : 1) && q.answer <= spec.within && q.a <= spec.within && q.choices.every(v => v >= 0 && v <= spec.within), `L${spec.id}: ${k} inside ${spec.within}`);
      } else {
        if (k === 'add') ok(q.answer === q.a + q.b && q.a >= spec.range[0] && q.b >= spec.range[0], `L${spec.id}: add`);
        if (k === 'sub') ok(q.answer >= 0 && q.answer === q.a - q.b, `L${spec.id}: sub`);
      }
      if (q.answers) ok(q.answers.every(v => q.choices.includes(v)) && new Set(q.answers).size === q.answers.length, `L${spec.id}: ${k} answers`);
      if (k === 'order') ok(q.answers.every((v, j) => !j || q.answers[j - 1] < v) && !q.choices.every((v, j) => v === q.answers[j]), `L${spec.id}: order shuffled`);
      if (k === 'multi') ok(q.blanks.length === 2 && q.blanks.every((b, j) => q.seq[b] === q.answers[j]), `L${spec.id}: multi blanks`);
      if (k === 'between') ok(q.n < q.answer && q.answer < q.m, `L${spec.id}: between order`);
    }
  }
  { // a fill-type question is solved by tapping the tiles in order; a boss miss costs a heart (no real game state is touched)
    const saveR = R, saveQZ = QZ, saveScene = scene, saveBot = bot, saveW = curWorld, saveSel = mapSel, saveMis = stats.mistakes; bot = true; // bot: nothing is logged
    startLevel(9); const q = genQuestion('multi', [16, 50], mulberry32(3)); QZ = makeChoice(q, () => {}, 'boss'); scene = 'quiz';
    answerChoice(q.choices.indexOf(q.answers[1])); ok(QZ.state === 'miss' && R.hearts === 2, 'boss: wrong tile loses a heart');
    QZ = makeChoice(q, () => {}, 'round'); solveChoice(QZ); ok(QZ.state === 'ask' && QZ.fill === 1, 'fill: first tile accepted'); solveChoice(QZ); ok(QZ.state === 'right', 'fill: solved in order');
    const oq = genQuestion('order', [16, 50], mulberry32(77), { difficulty: 'normal' });
    if (oq.answers.length >= 2) {
      const last = oq.answers[oq.answers.length - 1], early = oq.choices.indexOf(last);
      if (early >= 0 && last !== oq.answers[0]) {
        QZ = makeChoice(oq, () => {}, 'round');
        answerChoice(early);
        ok(!QZ.wrong.includes(early), 'order: later answer not disabled when picked early');
        while (QZ.state === 'ask') solveChoice(QZ);
        ok(QZ.state === 'right', 'order: solvable after early wrong order pick');
      }
    }
    QZ = makeChoice(genQuestion('missing', [1, 10], mulberry32(2)), () => {}, 'round'); scene = 'quiz';
    const skKind = QZ.q.kind, prevLog = (save.log || []).length;
    bot = false; skipQuiz(); bot = true;
    ok(QZ && QZ.state === 'ask' && QZ.q.kind, 'skip: replacement question');
    ok((save.log || []).slice(prevLog).some(e => e.sk === 1 && e.k === skKind), 'skip: logged');
    R = saveR; QZ = saveQZ; scene = saveScene; bot = saveBot; curWorld = saveW; mapSel = saveSel; stats.mistakes = saveMis; stopBgm();
  }
  { // the Thunderbird: lightning warns first and only hits the column it marked; feathers are aimed at the pig; a hit asks a question
    const saveR = R, saveQZ = QZ, saveScene = scene, saveBot = bot, saveW = curWorld, saveSel = mapSel; bot = true;
    startLevel(LEVELS.findIndex(l => l.boss === 'storm')); enterBoss();
    const B = R.boss, p = R.player; B.phase = 'fight'; R.invuln = 0; R.hearts = 3;
    B.windKind = 0; stormShoot();
    ok(B.projs.length === 1 && B.projs[0].kind === 'bolt', 'storm: a lightning bolt is spawned');
    const bolt = B.projs[0]; p.x = clamp(bolt.x - 60, 8, R.cols * TS - 30); p.vx = 0;
    for (let i = 0; i < bolt.warn + bolt.strike + 4; i++) { p.x = clamp(bolt.x - 60, 8, R.cols * TS - 30); tickBoss(); }
    ok(scene === 'level' && !QZ && B.projs.every(q => q.kind !== 'bolt'), 'storm: standing clear of the bolt is safe');
    B.windKind = 0; stormShoot(); const b2 = B.projs.find(q => q.kind === 'bolt'); p.x = b2.x - p.w / 2; p.y = GROUND * TS - p.h;
    for (let i = 0; i < b2.warn - 2; i++) { p.x = b2.x - p.w / 2; tickBoss(); }
    ok(scene === 'level', 'storm: no damage while the warning is showing');
    for (let i = 0; i < 6; i++) { p.x = b2.x - p.w / 2; tickBoss(); }
    ok(scene === 'quiz' && QZ && B.lastHit === 'bolt', 'storm: the strike asks a boss question');
    B.windKind = 1; B.projs = []; stormShoot();
    ok(B.projs.some(q => q.kind === 'feather' && q.vx < 0), 'storm: feathers fly at the pig');
    B.returns = []; B.lastHit = 'feather'; sendBack(); B.lastHit = 'bolt'; sendBack();
    ok(B.returns.map(r => r.kind).join() === 'feather,orb', 'storm: a thrown-back bolt becomes a lightning orb');
    R = saveR; QZ = saveQZ; scene = saveScene; bot = saveBot; curWorld = saveW; mapSel = saveSel; stopBgm();
  }
  { // juice: shake / hit-stop / calm mode, the coin combo, squash and stretch
    const saveR = R, saveScene = scene, saveBot = bot, saveCalm = save.calm; bot = false;
    startLevel(0); FX.shake = FX.stop = 0; save.calm = false;
    addShake(6); hitStop(3); ok(FX.shake === 6 && FX.stop === 3, 'juice: shake and hit-stop are set');
    const x0 = R.t; update(); update(); update(); ok(R.t === x0, 'juice: a hit-stop freezes the level for its ticks'); update(); ok(R.t === x0 + 1, 'juice: ... and then the level runs again');
    for (let i = 0; i < 40; i++) update(); ok(FX.shake === 0, 'juice: the shake fades out');
    save.calm = true; addShake(9); hitStop(5); ok(FX.shake === 0 && FX.stop === 0, 'juice: calm mode switches shake and hit-stop off');
    save.calm = false; R.combo = 0; R.comboT = 0; const c0 = R.coins; for (let i = 0; i < 5; i++) coinFx(50, 50);
    ok(R.combo === 4 && R.coins === c0 + 1, 'juice: the fifth coin of a chain pays one extra');
    R.player.sqx = 1.3; R.player.sqy = 0.7; for (let i = 0; i < 60; i++) update(); ok(Math.abs(R.player.sqx - 1) < 0.05 && Math.abs(R.player.sqy - 1) < 0.05, 'juice: squash and stretch settle back');
    FX.shake = FX.stop = 0; save.calm = saveCalm; R = saveR; scene = saveScene; bot = saveBot; stopBgm();
  }
  { // World 3 traps: rainbow bridges, the secret target block + door, the rainbow slide with its counting question
    const saveR = R, saveQZ = QZ, saveScene = scene, saveBot = bot, saveW = curWorld, saveSel = mapSel, saveMis = stats.mistakes; bot = true;
    for (const spec of worldLevels(3)) {
      const d = buildLevel(spec, 5), sec = d.secret;
      ok(sec && d.grid[sec.ty][sec.tx] === T.TARGET && d.qblocks.some(q => q.tx === sec.flowerAt && q.ty === 10 && q.tx < sec.tx), `L${spec.id}: secret target block with a ? block before it`);
      if (spec.num >= 2) ok(d.bridges.length >= 1 && d.bridges.every(b => d.grid[b.row].slice(b.x0, b.x1 + 1).every(v => v === T.BRIDGE)), `L${spec.id}: has rainbow bridges`);
      const sd = buildSlide(spec, 5);
      ok(sd.enemies.length >= 3 && sd.enemies.every(e => e.type === 'dots' && e.n >= 1 && e.n <= 20 && e.w === Math.min(5, e.n) * 11), `L${spec.id}: slide dot groups`);
      ok(sd.enemies.every((e, i) => !i || e.x - sd.enemies[i - 1].x > 20 * TS), `L${spec.id}: slide groups are far apart`);
      { // a rolling rainbow: not flat, flat under every group, no coin over a group, coins on the rainbow
        let lo = 1e9, hi = -1e9, steep = 0; for (let x = 0; x < sd.cols * TS; x += 2) { const y = sd.surf(x); lo = Math.min(lo, y); hi = Math.max(hi, y); steep = Math.max(steep, Math.abs(sd.surf(x + 2) - y) / 2); }
        ok(hi - lo > 20 && steep < 0.6, `L${spec.id}: the slide rolls gently (range ${hi - lo}, slope ${steep.toFixed(2)})`);
        ok(sd.enemies.every(e => { const a = sd.surf(e.x), b = sd.surf(e.x + e.w); return Math.abs(a - b) < 0.5 && Math.abs(e.y + e.h - a) < 0.5; }), `L${spec.id}: the dots sit flat on the rainbow`);
        ok(sd.coins.every(c => sd.enemies.every(e => c.x > e.x + e.w + 20 || c.x < e.x - 20) && Math.abs(c.y - (sd.surf(c.x) - 14)) < 1), `L${spec.id}: coins ride the rainbow, none over the dots`);
      }
    }
    ok(worldLevels(1).concat(worldLevels(2)).every(l => !buildLevel(l, 5).secret && !buildLevel(l, 5).bridges.length), 'traps only in world 3');
    startLevel(LEVELS.findIndex(l => l.id === 12));
    const b = R.bridges[0], tm = bridgeTimes(R.spec), seen = new Set();
    ok(!!b, 'bridges exist in L12');
    for (let t = 0; t < tm.cycle; t++) { R.t = t; updateBridges(); seen.add(b.st); const open = b.st !== 'closed'; if (R.grid[b.row][b.x0] !== (open ? T.BRIDGE : T.EMPTY)) ok(false, `bridge tile follows its state (t=${t})`); }
    ok(seen.has('open') && seen.has('warn') && seen.has('closed'), 'a bridge opens, flickers, closes');
    { // standing on a bridge as it closes: the pig falls and loses 5 seconds
      let tw = 0; while (!(bridgeState(b, tm, tw) === 'warn' && bridgeState(b, tm, tw + 1) === 'closed')) tw++;
      R.t = tw; updateBridges(true);
      const p = R.player; p.x = (b.x0 + 1) * TS; p.y = b.row * TS - p.h; p.onGround = true; const t0 = R.timeLeft;
      R.t = tw + 1; updateBridges();
      ok(R.timeLeft === t0 - 300 && R.grid[b.row][b.x0 + 1] === T.EMPTY, 'a closing bridge costs 5 seconds');
    }
    startLevel(LEVELS.findIndex(l => l.id === 11));
    { const s = R.d.secret; ok(!R.door, 'no door yet'); hitTarget(s.tx, s.ty); ok(R.door && !R.door.used && R.grid[s.ty][s.tx] === T.USED, 'a star on the target block opens the door'); }
    { // the slide
      const parentCols = R.cols, coins0 = R.coins; startSlide();
      bot = false;   // (the bot would answer the questions by itself)
      ok(R.slide && R.cols === 170 && R.enemies.length >= 3 && R.bridges.length === 0 && R.door.used, 'slide starts');
      { const p = R.player, ys = new Set(); let off = 0; for (let i = 0; i < 200; i++) { update(); ys.add(Math.round(p.y)); if (!p.onGround || Math.abs(p.y + p.h - R.d.surf(p.x + p.w / 2)) > 1) off++; }
        ok(off === 0 && ys.size > 3 && p.x > 200, 'the pig rides the rolling slide'); }
      const e = R.enemies[0]; R.coins = coins0 + 5;
      touchDots(e);
      ok(scene === 'quiz' && QZ && QZ.tag === 'dots' && QZ.limit === 1200 && QZ.q.kind === 'count' && QZ.q.answer === e.n && QZ.q.n === e.n && QZ.q.choices.includes(e.n) && QZ.q.choices.every(v => v >= 1 && v <= 20), 'touching dots asks how many (20 seconds)');
      const wrong = QZ.q.choices.findIndex(v => v !== e.n), mis = stats.mistakes; answerChoice(wrong);
      ok(QZ.state === 'miss' && stats.mistakes === mis, 'a wrong count is one try and costs no stars');
      for (let i = 0; i < 135; i++) update();
      ok(scene === 'level' && !e.nice && R.slide.stun > 0 && R.player.vx < 0 && R.coins === coins0 + 2, 'wrong answer: the dots stay angry, the pig bounces back and drops coins');
      e.cd = 0; touchDots(e); QZ.t = QZ.limit - 1; update(); update();
      ok(QZ.state === 'miss', 'running out of time counts as a miss');
      for (let i = 0; i < 135; i++) update();
      e.cd = 0; touchDots(e); solveChoice(QZ); for (let i = 0; i < 85; i++) update();
      ok(scene === 'level' && e.nice && R.slide.calmed === 1, 'right answer: the dots turn nice');
      leaveSlide();
      ok(!R.slide && R.cols === parentCols && R.d.secret && R.door.used, 'leaving the slide restores the level');
    }
    R = saveR; QZ = saveQZ; scene = saveScene; bot = saveBot; curWorld = saveW; mapSel = saveSel; stats.mistakes = saveMis; stopBgm();
  }
  ok(!!getTheme('map'), 'map theme');
  ok(art.pip.idle.width > 0 && art.pip.jump.width > 0, 'pip art');
  ok(art.items.flower.width > 0 && art.items.star.width > 0 && art.items.shuriken.length === 2, 'item art');
  ok(art.items.spring.width > 0 && art.items.car_key.width > 0 && art.items.ninja.width > 0 && art.items.hammer.width > 0, 'new item art');
  try { testDrawPipPowers(); ok(true, 'pip power draw'); } catch (e) { ok(false, 'pip power draw: ' + (e && e.message)); }
  ok(w1Complete() === worldLevels(1).every(l => levelCleared(l.id)), 'w1 complete check');
  for (const l of ['en', 'es']) for (const k of ['count', 'missing', 'bigger', 'smaller', 'after', 'before', 'trace', 'between', 'multi', 'order', 'add', 'sub', 'sum3']) ok(!!STR[l]['q_' + k], `spoken prompt ${l}.${k}`);
  {
    const saveLang = lang;
    for (const l of ['en', 'es']) {
      lang = l;
      for (const kind of KINDS) {
        if (kind === 'trace') {
          for (const n of [4, 17]) { const t = questionText(makeTrace(n, () => {})); ok(!!t && t.trim().length > 0 && !t.includes('{'), `questionText ${l}.trace`); }
          continue;
        }
        const range = ['between', 'multi', 'order', 'sum3'].includes(kind) ? [1, 50] : [1, 15];
        const q = genQuestion(kind, range, mulberry32(900 + kind.length + (l === 'es' ? 100 : 0)), { difficulty: 'normal', zero: true });
        const t = questionText(makeChoice(q, () => {}, 'round'));
        ok(!!t && t.trim().length > 0 && !/\{[a-z]\}/.test(t), `questionText ${l}.${kind}`);
      }
    }
    lang = saveLang;
  }
  if (ttsOK()) {
    tts.ready = true;
    let speakCalls = 0;
    const ss = speechSynthesis, origSpeak = ss.speak.bind(ss), origCancel = ss.cancel.bind(ss);
    ss.speak = u => { speakCalls++; return origSpeak(u); };
    ss.cancel = () => origCancel();
    const saveMuted = audio.muted;
    audio.muted = false;
    readQuestion(makeChoice(genQuestion('add', [1, 10], mulberry32(42), { difficulty: 'normal' }), () => {}, 'round'));
    ok(speakCalls >= 1, 'readQuestion uses speechSynthesis.speak');
    ss.speak = origSpeak;
    ss.cancel = origCancel;
    audio.muted = saveMuted;
  } else ok(true, 'speechSynthesis unavailable (skip speak test)');
  { const q = genQuestion('add', [1, 10], mulberry32(9), { difficulty: 'hard' }); ok(q.choices.length === 4 && q.answer === q.a + q.b, 'hard add'); }
  for (const l of ['en', 'es']) for (const n of [1, 10, 14, 21, 30, 31, 47, 50, 55, 76, 99, 100]) ok(!!numWord(l, n), `number word ${l} ${n}`);
  ok(numWord('en', 100) === 'one hundred' && numWord('es', 100) === 'cien' && numWord('en', 76) === 'seventy-six' && numWord('es', 85) === 'ochenta y cinco', 'number words up to 100');
  for (const n of [1, 9, 10, 14, 15, 16, 20, 25, 30, 40, 50, 51, 67, 75, 99]) { const z = makeTrace(n, () => {}); let m = 0; for (let k = 3; k < z.mask.length; k += 4 * 9) if (z.mask[k] > 128) m++; ok(m > 30, `trace mask ${n}`); }
  for (const l of ['en', 'es']) for (const k of Object.keys(STR.en)) ok(STR[l][k] !== undefined, `string ${l}.${k}`);
  return fails.length ? { ok: false, failures: fails } : { ok: true };
}
const gameApi = {
  getState: () => ({
    selfId: 'player-1',
    players: { 'player-1': { connected: true, x: R ? R.player.x : 0, y: R ? R.player.y : 0, z: 0 } },
    phase: scene === 'result' ? 'win' : 'playing', scene, result: scene === 'result' ? 'win' : null,
    level: R ? R.spec.id : 0, want: R ? (R.spec.targets[R.next] ?? null) : null, found: R ? R.next : 0, coins: R ? R.coins : 0,
    time: R ? Math.ceil(R.timeLeft / 60) : 0, foes: R ? R.enemies.filter(e => e.alive).length : 0,
    runSeed: R ? R.runSeed : 0, question: QZ ? (QZ.q ? qSig(QZ.q) : 'trace:' + QZ.n) : null, flower: R ? R.flower : false, star: R ? Math.ceil(R.star / 60) : 0, items: R ? R.items.length : 0, shots: R ? R.shots.length : 0, spoken: lastSpoken,
    mistakes: stats.mistakes, unlocked: save.unlocked, cleared: save.cleared, difficulty: save.difficulty, lang, quiz: QZ ? QZ.type : null,
    world: curWorld, hearts: R ? R.hearts : 0, eggs: R ? R.eggs : 0, answered: (save.log || []).length, parentOpen,
    boss: R && R.boss ? { kind: R.boss.kind, phase: R.boss.phase, dmg: R.boss.dmg, projs: R.boss.projs.length, x: R.boss.x } : null, bossLost: R ? !!R.bossLost : false,
    bridges: R ? R.bridges.map(b => b.st) : [], door: R && R.door ? { used: R.door.used } : null, secret: R && R.d ? R.d.secret : null, slide: R && R.slide ? { calmed: R.slide.calmed, total: R.slide.total } : null, quizTag: QZ ? QZ.tag : null,
    quizKind: QZ && QZ.q ? QZ.q.kind : null, quizState: QZ ? QZ.state : null, tracePartial: QZ && QZ.type === 'trace' ? !!QZ.partial : false,
  }),
  getStats: () => ({ fps, drawCalls: 0, triangles: 0, entities: R ? R.enemies.length + R.bubbles.length + R.coinsList.length : 0, tick: gt }),
  sendAction: doAction,
  // test helper: what would the power-up picker give right here, and why? (samples a few question counts)
  powerProbe: (n = 60, x) => {
    if (!R) return null; const q0 = R.quizCount, x0 = R.player.x, tally = {}; if (x != null) R.player.x = x;
    for (let i = 0; i < n; i++) { R.quizCount = i; const k = pickPowerKind(); tally[k] = (tally[k] || 0) + 1; }
    const ctx = powerContext(); R.quizCount = q0; R.player.x = x0; return { ctx, tally };
  },
  runSelfTests,
};
window.__omGame = gameApi;
window.__numja = gameApi;

setLang(lang);
document.documentElement.dataset.orientation = 'landscape';
if (params.has('autostart') || params.has('level')) {
  card.hidden = true; setScene('map'); mapSel = 0;
  if (params.has('level')) { save.unlocked = Math.max(save.unlocked, +params.get('level') || 1); startLevel(clamp((+params.get('level') || 1) - 1, 0, LEVELS.length - 1)); }
  if (params.has('bot')) bot = true;
}
requestAnimationFrame(frame);
// installable + offline: the service worker keeps a copy of the game (only on http(s); skipped for ?debug test runs)
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !debug) {
  addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
