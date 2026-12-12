import { TILE, T } from './levels.js';

export const LW = 320, LH = 181;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const px = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`; };

export const PAL = {
  bamboo: { bg: 'bamboo', skyTop: '#6cc7e6', skyBot: '#eaf8e2', far: '#a9d2c4', mid: '#5aa67a', near: '#3f9460', ground: 'grass', grassTop: '#5cc24a', grassLight: '#9be26e', grassDark: '#2f8a3a', dirt: '#a86a3a', dirtDark: '#7a4824', brick: '#cf4630', mortar: '#6d1f14', pipeStyle: 'bamboo', pipe: '#6fc24f', pipeDark: '#2f7a2a', pipeLight: '#b8f08a', hard: '#a9a9a2', hardLight: '#d8d8d0', hardDark: '#62625c', cloud: '#ffffff', decor: ['bamboo', 'lantern', 'torii', 'bamboo'], amb: { kind: 'leaf', col: '#8be05a' } },
  village: { bg: 'village', skyTop: '#ff9f7a', skyBot: '#ffeccb', far: '#d29a96', mid: '#9a6076', near: '#6b4660', ground: 'roof', roofMain: '#3c4a72', roofLight: '#7686b8', roofDark: '#222c4a', stone: '#7a6e84', stoneDark: '#4c4358', stoneLight: '#a094ac', dirt: '#7a6e84', dirtDark: '#4c4358', brick: '#d2432c', mortar: '#6d1f14', pipeStyle: 'pillar', pipe: '#d6372a', pipeDark: '#7a1a18', pipeLight: '#ff7a68', hard: '#9c94a8', hardLight: '#cfc8da', hardDark: '#58506a', cloud: '#fff3e4', decor: ['lantern', 'pagoda', 'torii', 'lantern'], amb: { kind: 'none', col: '#fff' } },
  fuji: { bg: 'fuji', skyTop: '#ff5f6d', skyBot: '#ffd79a', far: '#7a5a9e', mid: '#c4666f', near: '#8c4558', ground: 'grass', grassTop: '#d6a63e', grassLight: '#ffd86a', grassDark: '#a8761c', dirt: '#b86a3e', dirtDark: '#84452a', brick: '#c9402b', mortar: '#6d1f14', pipeStyle: 'pillar', pipe: '#d6372a', pipeDark: '#7a1a18', pipeLight: '#ff7a68', hard: '#b39a8c', hardLight: '#e4d0c4', hardDark: '#6a5448', cloud: '#ffd2b8', decor: ['torii', 'lantern', 'bamboo', 'torii'], sun: true, amb: { kind: 'petal', col: '#ffd0a0' } },
  sakura: { bg: 'sakura', skyTop: '#0f1030', skyBot: '#533a8c', far: '#2c2c64', mid: '#7a3a8a', near: '#2d2a63', ground: 'grass', grassTop: '#3aa38f', grassLight: '#7fe8d0', grassDark: '#1f6f6a', dirt: '#3f3870', dirtDark: '#2a2450', brick: '#b8453a', mortar: '#4a1a2a', pipeStyle: 'pillar', pipe: '#d6372a', pipeDark: '#7a1a18', pipeLight: '#ff7a68', hard: '#8a82b8', hardLight: '#b9b2e6', hardDark: '#4e4879', cloud: '#5b4fa8', decor: ['sakura', 'lantern', 'torii', 'sakura'], stars: true, moon: true, amb: { kind: 'petal', col: '#ffb7d5' } },
  dojo: { bg: 'dojo', skyTop: '#1a0b2e', skyBot: '#8f2f52', far: '#3c1f50', mid: '#5a2848', near: '#3b1d3f', ground: 'roof', roofMain: '#a3202f', roofLight: '#e0586a', roofDark: '#5a0f1c', stone: '#6e6a86', stoneDark: '#44405e', stoneLight: '#9a96b4', dirt: '#6e6a86', dirtDark: '#44405e', brick: '#c9402b', mortar: '#3a1018', pipeStyle: 'pillar', pipe: '#d6372a', pipeDark: '#7a1a18', pipeLight: '#ff7a68', hard: '#8c8cae', hardLight: '#bdbde0', hardDark: '#505070', cloud: '#7a4a9a', decor: ['lantern', 'banner', 'torii', 'banner'], stars: true, amb: { kind: 'ember', col: '#ffb347' } },
  // ---- World 2: the Lava Realm ----
  ember: { bg: 'cave', skyTop: '#12060f', skyBot: '#8a2412', far: '#2a0f1c', mid: '#3d1424', near: '#1d0a12', ground: 'rock', lava: true, rockTop: '#3f2f44', rockLight: '#725678', rockDark: '#1a1020', crack: '#ff7a1a', dirt: '#2a1c30', dirtDark: '#170d1e', brick: '#8a2a22', mortar: '#2a0a0a', pipeStyle: 'pillar', pipe: '#8a3030', pipeDark: '#3a1010', pipeLight: '#c25a46', hard: '#5a4a66', hardLight: '#8c7a9a', hardDark: '#2e2438', cloud: '#4a1a22', decor: ['torch', 'crystal', 'bones', 'torch'], amb: { kind: 'ember', col: '#ff9a3c' } },
  magma: { bg: 'volcano', skyTop: '#2a0a1a', skyBot: '#ff6a2a', far: '#4a1424', mid: '#33101c', near: '#1f0a14', ground: 'rock', lava: true, rockTop: '#42303a', rockLight: '#7a5a66', rockDark: '#1c1018', crack: '#ff7a1a', dirt: '#2e1c26', dirtDark: '#1a0e16', brick: '#9a2c20', mortar: '#2a0a0a', pipeStyle: 'pillar', pipe: '#8a3030', pipeDark: '#3a1010', pipeLight: '#c25a46', hard: '#665560', hardLight: '#9a8892', hardDark: '#33262e', cloud: '#5a2024', decor: ['torch', 'bones', 'crystal', 'torch'], amb: { kind: 'ember', col: '#ffb347' } },
  obsidian: { bg: 'obsidian', skyTop: '#0a0618', skyBot: '#46205c', far: '#251048', mid: '#3a1a66', near: '#160a2a', ground: 'rock', lava: true, rockTop: '#302048', rockLight: '#6a4a98', rockDark: '#120a22', crack: '#ff7a1a', dirt: '#1f1436', dirtDark: '#120a22', brick: '#7a2a5a', mortar: '#22081a', pipeStyle: 'pillar', pipe: '#7a2a6a', pipeDark: '#2e0e2e', pipeLight: '#b052a0', hard: '#58467a', hardLight: '#8a78b0', hardDark: '#2a2042', cloud: '#3a1a5a', decor: ['crystal', 'torch', 'crystal', 'bones'], stars: true, amb: { kind: 'ember', col: '#c28aff' } },
  volcano: { bg: 'volcano', skyTop: '#1a0505', skyBot: '#ff9a2a', far: '#5a1a14', mid: '#3a1210', near: '#240a0a', ground: 'rock', lava: true, rockTop: '#4a3030', rockLight: '#80585a', rockDark: '#1e1010', crack: '#ffb703', dirt: '#331a1a', dirtDark: '#1c0e0e', brick: '#a83020', mortar: '#2a0a0a', pipeStyle: 'pillar', pipe: '#9a3a2a', pipeDark: '#401410', pipeLight: '#d46a50', hard: '#6a5654', hardLight: '#9c8886', hardDark: '#362828', cloud: '#7a2a20', decor: ['bones', 'torch', 'torch', 'crystal'], amb: { kind: 'ember', col: '#ffcf6a' } },
  inferno: { bg: 'inferno', skyTop: '#1a0008', skyBot: '#b0281a', far: '#3a0f1e', mid: '#2a0a18', near: '#1a0610', ground: 'rock', lava: true, rockTop: '#3a2430', rockLight: '#6e4a58', rockDark: '#180a12', crack: '#ff6a1a', dirt: '#2a1420', dirtDark: '#160a10', brick: '#9c2a22', mortar: '#2a0808', pipeStyle: 'pillar', pipe: '#a02a2a', pipeDark: '#401010', pipeLight: '#e06a5a', hard: '#5a4658', hardLight: '#8e7a8c', hardDark: '#2c2030', cloud: '#6a1a22', decor: ['torch', 'bones', 'banner', 'torch'], stars: true, amb: { kind: 'ember', col: '#ff8a3a' } },
  lavamap: { bg: 'lavamap', skyTop: '#2a0d2a', skyBot: '#ff8a3a', far: '#5a1a2a', mid: '#2a0e18', near: '#220c14', ground: 'rock', lava: true, rockTop: '#3f2f44', rockLight: '#725678', rockDark: '#1a1020', crack: '#ff7a1a', dirt: '#2a1c30', dirtDark: '#170d1e', brick: '#8a2a22', mortar: '#2a0a0a', pipeStyle: 'pillar', pipe: '#8a3030', pipeDark: '#3a1010', pipeLight: '#c25a46', hard: '#5a4a66', hardLight: '#8c7a9a', hardDark: '#2e2438', cloud: '#7a3030', decor: ['torch'], amb: { kind: 'ember', col: '#ffb347' } },
  map: { bg: 'map', skyTop: '#62beff', skyBot: '#fff0d8', far: '#8aa0d8', mid: '#f0a6c4', near: '#86d36e', ground: 'grass', grassTop: '#5cc24a', grassLight: '#9be26e', grassDark: '#2f8a3a', dirt: '#a86a3a', dirtDark: '#7a4824', brick: '#cf4630', mortar: '#6d1f14', pipeStyle: 'bamboo', pipe: '#6fc24f', pipeDark: '#2f7a2a', pipeLight: '#b8f08a', hard: '#a9a9a2', hardLight: '#d8d8d0', hardDark: '#62625c', cloud: '#ffffff', decor: ['sakura'], amb: { kind: 'petal', col: '#ffb7d5' } },
};
// ---- World 3: the Sky Kingdom (ground = clouds; the sky shows through every pit) ----
const SKY = {
  ground: 'cloud', pipeStyle: 'pillar', pipe: '#f1ead8', pipeDark: '#b8ae94', pipeLight: '#ffffff', brick: '#e0794a', mortar: '#7a3a22', near: '#ffffff',
};
Object.assign(PAL, {
  cloud: { ...SKY, bg: 'cloudy', skyTop: '#3fa9f5', skyBot: '#dff4ff', far: '#bfe0f7', mid: '#e9f6ff', grassTop: '#ffffff', grassLight: '#ffffff', grassDark: '#b4d0ee', dirt: '#e6f1fd', dirtDark: '#c5dbf2', hard: '#e4e6f2', hardLight: '#ffffff', hardDark: '#9aa2c4', cloud: '#ffffff', decor: ['windmill', 'balloon', 'cloudtree', 'windmill'], sun: true, amb: { kind: 'petal', col: '#ffffff' } },
  rainbow: { ...SKY, bg: 'rainbow', skyTop: '#6f8fff', skyBot: '#ffd9ee', far: '#d9b8f2', mid: '#fbe4f3', grassTop: '#ffffff', grassLight: '#fff0fa', grassDark: '#e0b8dc', dirt: '#fbe6f6', dirtDark: '#e7c4e2', brick: '#e8825a', hard: '#f0dff2', hardLight: '#ffffff', hardDark: '#b89cc0', cloud: '#fff8fd', decor: ['balloon', 'cloudtree', 'windmill', 'balloon'], sun: true, amb: { kind: 'petal', col: '#ffd0ec' } },
  windy: { ...SKY, bg: 'canyon', skyTop: '#2c86d6', skyBot: '#c4eef2', far: '#7fb6c0', mid: '#9fd0c4', grassTop: '#ffffff', grassLight: '#f2fffb', grassDark: '#a6cfd6', dirt: '#dff2f4', dirtDark: '#b6dbe0', hard: '#cfe4e8', hardLight: '#ffffff', hardDark: '#7fa3ad', cloud: '#ffffff', decor: ['windmill', 'windmill', 'balloon', 'cloudtree'], amb: { kind: 'leaf', col: '#d8ffc4' } },
  thunder: { ...SKY, bg: 'storm', skyTop: '#1a1d3f', skyBot: '#6d74b0', far: '#2b3063', mid: '#3d4486', near: '#1d2148', grassTop: '#dfe3f2', grassLight: '#f6f8ff', grassDark: '#8b94bd', dirt: '#aab2d2', dirtDark: '#838cb4', brick: '#8e4a6a', mortar: '#2a1226', hard: '#9aa2c6', hardLight: '#cdd3ee', hardDark: '#565e88', cloud: '#59629e', decor: ['rodtower', 'stormflag', 'rodtower', 'windmill'], lightning: true, amb: { kind: 'ember', col: '#ffe066' } },
  citadel: { ...SKY, bg: 'stormcastle', skyTop: '#120d2a', skyBot: '#5b3a82', far: '#2a1f55', mid: '#3a2a6e', near: '#1a1238', grassTop: '#cfc6e8', grassLight: '#ece6ff', grassDark: '#7d6fa8', dirt: '#9a8cc2', dirtDark: '#76689f', brick: '#7a3a6a', mortar: '#241028', hard: '#8a7cb4', hardLight: '#bcb0e0', hardDark: '#4a3f78', cloud: '#4a3a7e', decor: ['rodtower', 'stormflag', 'stormflag'], stars: true, lightning: true, amb: { kind: 'ember', col: '#ffe066' } },
  skymap: { ...SKY, bg: 'skymap', skyTop: '#4cb8ff', skyBot: '#fff4e0', far: '#c9e6fa', mid: '#f2fbff', grassTop: '#ffffff', grassLight: '#ffffff', grassDark: '#b4d0ee', dirt: '#e6f1fd', dirtDark: '#c5dbf2', hard: '#e4e6f2', hardLight: '#ffffff', hardDark: '#9aa2c4', cloud: '#ffffff', decor: ['balloon'], sun: true, amb: { kind: 'petal', col: '#ffffff' } },
});

function outlined(src, col = '#1d1022') {
  const w = src.width, h = src.height, out = mk(w + 2, h + 2), o = out.getContext('2d');
  const sd = src.getContext('2d').getImageData(0, 0, w, h).data;
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && sd[(y * w + x) * 4 + 3] > 0;
  o.fillStyle = col;
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    if (!op(x, y) && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) o.fillRect(x + 1, y + 1, 1, 1);
  }
  o.drawImage(src, 1, 1);
  return out;
}
function snapAlpha(cv) {
  const c = cv.getContext('2d'), d = c.getImageData(0, 0, cv.width, cv.height);
  for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 100 ? 255 : 0;
  c.putImageData(d, 0, 0); return cv;
}

// ---------- characters ----------
function makePip(frame) {
  const cv = mk(20, 22), c = cv.getContext('2d');
  const SK = '#ffb8cc', SK2 = '#f48aae', GI = '#2f3d9e', GI2 = '#1d2766', GI3 = '#5566cc', RED = '#e63946', RED2 = '#a8202f', STEEL = '#dfe6f2', DARK = '#241326', WHITE = '#ffffff', GOLD = '#ffd23f', WOOD = '#8a5a2a';
  const w = frame === 'idle' ? 0 : frame === 'run1' ? -1 : frame === 'run2' ? 1 : -2;
  // headband tails (behind)
  px(c, RED, 0, 5 + w, 5, 2); px(c, RED2, 0, 6 + w, 3, 1); px(c, RED, 1, 8 + w, 4, 2); px(c, RED2, 1, 9 + w, 2, 1);
  // sword on back
  px(c, STEEL, 5, 8, 1, 11); px(c, GOLD, 4, 9, 3, 1); px(c, WOOD, 4, 7, 2, 2);
  // torso
  px(c, GI, 6, 13, 9, 6); px(c, GI2, 6, 18, 9, 1); px(c, GI3, 7, 14, 1, 3); px(c, RED, 6, 16, 9, 1); px(c, RED2, 8, 17, 2, 2);
  // arm
  if (frame === 'jump') { px(c, GI, 14, 11, 3, 2); px(c, SK, 16, 10, 2, 2); } else { px(c, GI, 13, 14, 3, 2); px(c, SK, 15, 14, 2, 2); }
  // head
  px(c, SK2, 6, 0, 3, 2); px(c, SK2, 12, 0, 3, 2);
  px(c, GI, 5, 2, 11, 3); px(c, GI3, 7, 2, 4, 1);
  px(c, RED, 4, 5, 13, 2); px(c, RED2, 4, 6, 13, 1); px(c, STEEL, 9, 5, 4, 2); px(c, DARK, 10, 6, 2, 1);
  px(c, GI, 4, 7, 1, 6);
  px(c, SK, 5, 7, 12, 6);
  px(c, SK2, 15, 9, 5, 4); px(c, DARK, 16, 10, 1, 1); px(c, DARK, 18, 10, 1, 1);
  px(c, DARK, 11, 8, 2, 3); px(c, WHITE, 11, 8, 1, 1);
  px(c, '#ff7aa6', 7, 11, 2, 1);
  // legs
  if (frame === 'idle') { px(c, GI2, 6, 19, 3, 2); px(c, GI2, 11, 19, 3, 2); px(c, DARK, 5, 21, 5, 1); px(c, DARK, 11, 21, 5, 1); }
  else if (frame === 'run1') { px(c, GI2, 4, 19, 3, 1); px(c, DARK, 3, 20, 4, 1); px(c, GI2, 11, 19, 3, 2); px(c, DARK, 11, 21, 6, 1); }
  else if (frame === 'run2') { px(c, GI2, 7, 19, 3, 2); px(c, DARK, 6, 21, 5, 1); px(c, GI2, 11, 19, 2, 1); px(c, DARK, 11, 20, 4, 1); }
  else { px(c, GI2, 5, 19, 3, 1); px(c, DARK, 4, 20, 4, 1); px(c, GI2, 11, 19, 3, 2); px(c, DARK, 12, 21, 5, 1); }
  return outlined(cv);
}

function makeOni(frame) {
  const cv = mk(16, 16), c = cv.getContext('2d');
  const RED = '#e5483a', RED2 = '#a82a22', HORN = '#fff3c4', DARK = '#241326', WHITE = '#fff', YEL = '#ffd23f';
  px(c, HORN, 3, 0, 2, 3); px(c, HORN, 11, 0, 2, 3);
  for (const [y, x, w] of [[2, 4, 8], [3, 3, 10], [4, 2, 12], [5, 2, 12], [6, 2, 12], [7, 2, 12], [8, 2, 12], [9, 2, 12], [10, 3, 10], [11, 3, 10], [12, 4, 8]]) px(c, RED, x, y, w, 1);
  px(c, RED2, 4, 12, 8, 1); px(c, RED2, 2, 8, 1, 2); px(c, RED2, 13, 8, 1, 2);
  px(c, WHITE, 4, 5, 3, 3); px(c, WHITE, 9, 5, 3, 3); px(c, DARK, 6, 6, 1, 2); px(c, DARK, 9, 6, 1, 2);
  px(c, DARK, 4, 4, 3, 1); px(c, DARK, 9, 4, 3, 1); px(c, DARK, 6, 5, 1, 1); px(c, DARK, 9, 5, 1, 1);
  px(c, DARK, 5, 9, 6, 2); px(c, WHITE, 5, 9, 1, 1); px(c, WHITE, 10, 9, 1, 1);
  px(c, YEL, 3, 11, 10, 2); px(c, DARK, 5, 11, 1, 2); px(c, DARK, 8, 11, 1, 2); px(c, DARK, 11, 11, 1, 2);
  if (frame === 0) { px(c, RED2, 3, 13, 3, 2); px(c, RED2, 10, 13, 3, 2); } else { px(c, RED2, 5, 13, 3, 2); px(c, RED2, 8, 13, 3, 2); }
  return outlined(cv);
}

function makeKappa(frame) {
  const cv = mk(16, 16), c = cv.getContext('2d');
  const G = '#4fbf6b', G2 = '#2f8f4a', SHELL = '#8a5a2a', SHELL2 = '#5a3a1a', DARK = '#241326', WHITE = '#fff';
  px(c, '#ffe08a', 5, 0, 6, 1); px(c, '#7fd7ff', 6, 1, 4, 1);
  for (const [y, x, w] of [[2, 4, 8], [3, 3, 10], [4, 2, 12], [5, 2, 12], [6, 2, 12], [7, 3, 10], [8, 3, 10]]) px(c, G, x, y, w, 1);
  px(c, WHITE, 3, 4, 3, 3); px(c, WHITE, 9, 4, 3, 3); px(c, DARK, 5, 5, 1, 2); px(c, DARK, 11, 5, 1, 2);
  px(c, '#ffb347', 5, 7, 6, 2); px(c, '#d9822b', 5, 8, 6, 1);
  px(c, SHELL, 2, 9, 12, 4); px(c, SHELL2, 2, 12, 12, 1); px(c, SHELL2, 5, 9, 1, 3); px(c, SHELL2, 10, 9, 1, 3);
  if (frame === 1) { px(c, G2, 3, 13, 2, 3); px(c, G2, 11, 13, 2, 3); } else { px(c, G2, 3, 13, 3, 2); px(c, G2, 10, 13, 3, 2); }
  return outlined(cv);
}

function makeBat(frame) {
  const cv = mk(16, 12), c = cv.getContext('2d');
  const B = '#5a3a99', W = '#7a52c7', E = '#ff4d6d';
  if (frame === 0) { px(c, W, 0, 1, 2, 2); px(c, W, 1, 3, 3, 2); px(c, W, 3, 4, 2, 2); px(c, W, 14, 1, 2, 2); px(c, W, 12, 3, 3, 2); px(c, W, 11, 4, 2, 2); }
  else { px(c, W, 0, 7, 2, 2); px(c, W, 1, 5, 3, 2); px(c, W, 3, 4, 2, 2); px(c, W, 14, 7, 2, 2); px(c, W, 12, 5, 3, 2); px(c, W, 11, 4, 2, 2); }
  px(c, B, 5, 3, 6, 6); px(c, B, 5, 1, 2, 2); px(c, B, 9, 1, 2, 2);
  px(c, E, 6, 5, 1, 2); px(c, E, 9, 5, 1, 2); px(c, '#fff', 7, 8, 1, 1); px(c, '#fff', 8, 8, 1, 1);
  return outlined(cv);
}

function makeSpike(rot) {
  const cv = mk(14, 14), c = cv.getContext('2d');
  c.save(); c.translate(7, 7); c.rotate(rot);
  c.fillStyle = '#dfe6f2'; c.beginPath();
  c.moveTo(0, -7); c.lineTo(2, -2); c.lineTo(7, 0); c.lineTo(2, 2); c.lineTo(0, 7); c.lineTo(-2, 2); c.lineTo(-7, 0); c.lineTo(-2, -2); c.closePath(); c.fill();
  c.restore();
  snapAlpha(cv);
  px(c, '#8a93a8', 6, 6, 2, 2); px(c, '#e63946', 5, 5, 4, 4); px(c, '#241326', 6, 6, 2, 2);
  return outlined(cv);
}

// ---------- tiles ----------
function paintDirt(c, p) {
  px(c, p.dirt, 0, 0, 16, 16);
  for (const [x, y] of [[2, 3], [9, 2], [12, 7], [5, 9], [1, 13], [10, 12], [14, 14], [7, 5]]) px(c, p.dirtDark, x, y, 2, 1);
}
function paintStone(c, p) {
  px(c, p.stone, 0, 0, 16, 16);
  px(c, p.stoneDark, 0, 7, 16, 1); px(c, p.stoneDark, 0, 15, 16, 1); px(c, p.stoneDark, 7, 0, 1, 7); px(c, p.stoneDark, 3, 8, 1, 7); px(c, p.stoneDark, 11, 8, 1, 7);
  px(c, p.stoneLight, 0, 0, 7, 1); px(c, p.stoneLight, 8, 8, 3, 1);
}
function paintGrass(c, p) {
  paintDirt(c, p);
  px(c, p.grassTop, 0, 0, 16, 5); px(c, p.grassLight, 0, 0, 16, 1); px(c, p.grassDark, 0, 5, 16, 1);
  for (const x of [1, 5, 9, 13]) { px(c, p.grassTop, x, 6, 2, 2); px(c, p.grassDark, x, 8, 2, 1); }
  for (const x of [3, 8, 12]) px(c, p.grassLight, x, 1, 1, 2);
}
function paintRockDeep(c, p) {
  px(c, p.dirt, 0, 0, 16, 16);
  for (const [x, y] of [[2, 3], [9, 2], [12, 7], [5, 9], [1, 13], [10, 12], [14, 14], [7, 5]]) px(c, p.dirtDark, x, y, 3, 1);
  px(c, p.crack, 4, 11, 1, 3); px(c, p.crack, 5, 13, 2, 1); px(c, p.crack, 12, 4, 1, 3);
}
function paintRockTop(c, p) {
  paintRockDeep(c, p);
  px(c, p.rockTop, 0, 0, 16, 5); px(c, p.rockLight, 0, 0, 16, 1); px(c, p.rockDark, 0, 5, 16, 1);
  px(c, p.crack, 3, 2, 1, 3); px(c, '#ffb703', 3, 2, 1, 1); px(c, p.crack, 10, 1, 1, 4); px(c, '#ffb703', 10, 1, 1, 1); px(c, p.crack, 11, 4, 3, 1);
  for (const x of [1, 6, 13]) px(c, p.rockLight, x, 3, 2, 1);
}
function paintRoof(c, p) {
  paintStone(c, p);
  px(c, p.roofMain, 0, 0, 16, 7); px(c, p.roofLight, 0, 0, 16, 1); px(c, p.roofDark, 0, 6, 16, 1);
  for (const x of [3, 7, 11, 15]) px(c, p.roofDark, x, 1, 1, 3);
  for (const x of [1, 5, 9, 13]) px(c, p.roofDark, x, 4, 1, 2);
  px(c, p.roofLight, 4, 2, 2, 1); px(c, p.roofLight, 12, 2, 2, 1); px(c, p.roofLight, 0, 5, 1, 1); px(c, p.roofLight, 8, 5, 2, 1);
}
function paintBrick(c, p) {
  px(c, p.brick, 0, 0, 16, 16);
  px(c, p.mortar, 0, 0, 16, 1); px(c, p.mortar, 0, 15, 16, 1); px(c, p.mortar, 0, 0, 1, 16); px(c, p.mortar, 15, 0, 1, 16);
  px(c, p.mortar, 7, 1, 2, 14); px(c, p.mortar, 1, 7, 14, 2);
  px(c, 'rgba(255,255,255,.25)', 1, 1, 6, 1); px(c, 'rgba(255,255,255,.25)', 9, 9, 5, 1);
  px(c, '#ffd23f', 7, 7, 2, 2);
}
const QPAT = ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'];
function paintQ(c, frame) {
  px(c, '#6e1f0e', 0, 0, 16, 16); px(c, frame ? '#ffe066' : '#ffcc33', 1, 1, 14, 14);
  px(c, '#fff1b0', 1, 1, 14, 1); px(c, '#e0a010', 1, 14, 14, 1);
  for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) px(c, '#c9402b', x, y, 1, 1);
  QPAT.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') px(c, '#8a2a08', 5 + x + 1, 4 + y + 1, 1, 1); }));
  QPAT.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') px(c, '#fff', 5 + x, 4 + y, 1, 1); }));
}
function paintUsed(c) {
  px(c, '#3a2410', 0, 0, 16, 16); px(c, '#7a5128', 1, 1, 14, 14); px(c, '#5a3a1e', 3, 3, 10, 10); px(c, '#7a5128', 4, 4, 8, 8);
}
function paintHard(c, p) {
  px(c, p.hardDark, 0, 0, 16, 16); px(c, p.hard, 1, 1, 14, 14);
  px(c, p.hardLight, 1, 1, 14, 2); px(c, p.hardLight, 1, 1, 2, 14); px(c, p.hardDark, 13, 3, 2, 12); px(c, p.hardDark, 3, 13, 12, 2);
  px(c, p.hardDark, 6, 6, 4, 1); px(c, p.hardDark, 5, 9, 5, 1);
}
function paintPipe(c, p, v) {
  const top = v[0] === 't', left = v[1] === 'l';
  if (p.pipeStyle === 'bamboo') {
    px(c, p.pipe, 0, 0, 16, 16); px(c, p.pipeLight, left ? 3 : 2, 0, 3, 16); px(c, p.pipeDark, left ? 11 : 12, 0, 4, 16); px(c, p.pipeDark, left ? 0 : 15, 0, 1, 16);
    if (top) { px(c, p.pipeDark, 0, 0, 16, 2); px(c, p.pipeLight, 1, 2, 14, 1); px(c, p.pipeDark, 0, 15, 16, 1); } else { px(c, p.pipeDark, 0, 5, 16, 2); px(c, p.pipeLight, 0, 4, 16, 1); }
  } else {
    px(c, p.pipe, 0, 0, 16, 16); px(c, p.pipeLight, left ? 3 : 2, 0, 2, 16); px(c, p.pipeDark, left ? 12 : 13, 0, 3, 16);
    if (top) { px(c, '#1b1b2f', 0, 0, 16, 4); px(c, '#ffd23f', 0, 4, 16, 1); px(c, p.pipeDark, 0, 5, 16, 1); } else px(c, '#ffd23f', 0, 8, 16, 1);
  }
}
function paintPlat(c, p) {
  px(c, '#6a3f1c', 0, 0, 16, 16); px(c, '#b5763a', 0, 2, 16, 10); px(c, '#d99a58', 0, 2, 16, 2); px(c, '#8a5424', 0, 12, 16, 2);
  px(c, '#c9402b', 0, 0, 16, 2); px(c, '#6a3f1c', 5, 4, 1, 8); px(c, '#6a3f1c', 11, 4, 1, 8); px(c, '#ffd23f', 2, 7, 1, 1); px(c, '#ffd23f', 8, 7, 1, 1); px(c, '#ffd23f', 14, 7, 1, 1);
}
// World 3: ground made of clouds
function paintCloudBody(c, p) {
  px(c, p.dirt, 0, 0, 16, 16);
  for (const [x, y, w] of [[1, 3, 5], [9, 2, 4], [11, 8, 4], [3, 10, 6], [8, 13, 5], [13, 5, 2]]) px(c, p.dirtDark, x, y, w, 1);
  for (const [x, y] of [[4, 6], [12, 11], [7, 4]]) px(c, p.grassTop, x, y, 3, 1);
}
function paintCloudTop(c, p) {
  paintCloudBody(c, p);
  px(c, p.grassTop, 0, 2, 16, 4);
  px(c, p.grassTop, 1, 1, 4, 1); px(c, p.grassTop, 7, 0, 6, 2); px(c, p.grassTop, 14, 1, 2, 1);   // the scalloped top edge
  px(c, p.grassLight, 8, 0, 3, 1); px(c, p.grassLight, 2, 1, 2, 1);
  px(c, p.grassDark, 0, 6, 16, 1); px(c, p.grassDark, 3, 7, 3, 1); px(c, p.grassDark, 10, 7, 4, 1);
}
function paintCloudPlat(c, p) {   // a small floating cloud: a solid tile with a puffy top and a shaded belly
  px(c, p.grassDark, 0, 5, 16, 9);
  px(c, p.grassTop, 0, 1, 16, 9);
  px(c, p.grassTop, 3, 0, 5, 1); px(c, p.grassTop, 9, 0, 5, 1);
  px(c, p.grassLight, 4, 0, 2, 1); px(c, p.grassLight, 10, 0, 2, 1);
  px(c, p.grassDark, 0, 10, 16, 1); px(c, p.grassDark, 2, 13, 5, 1); px(c, p.grassDark, 9, 13, 5, 1);
  c.clearRect(0, 1, 1, 1); c.clearRect(15, 1, 1, 1); c.clearRect(0, 12, 2, 2); c.clearRect(14, 12, 2, 2); c.clearRect(0, 14, 16, 2);
}

// World 3: a rainbow bridge tile (six bands, a pale top edge) and the target block that opens the secret door
const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'];
function paintBridge(c) {
  RAINBOW.forEach((col, i) => px(c, col, 0, 2 + i * 2, 16, 2));
  px(c, '#ffffff', 0, 1, 16, 1); px(c, 'rgba(255,255,255,.55)', 2, 2, 5, 1); px(c, 'rgba(255,255,255,.55)', 10, 6, 4, 1);
  px(c, '#7a5fd0', 0, 14, 16, 1);
}
// the secret slide's rainbow: a ribbon that follows surf(worldX) (the top of the rainbow); sx0..sx1 are screen columns, camX is the world x of column 0
export function drawRainbowRibbon(g, sx0, sx1, camX, surf, t) {
  for (let sx = sx0; sx <= sx1; sx++) {
    const y = Math.round(surf(sx + camX));
    for (let i = 0; i < 6; i++) { g.fillStyle = RAINBOW[i]; g.fillRect(sx, y + 2 + i * 2, 1, 2); }
    g.fillStyle = '#ffffff'; g.fillRect(sx, y + 1, 1, 1);
    g.fillStyle = '#7a5fd0'; g.fillRect(sx, y + 14, 1, 1);
    if (((sx + camX + Math.floor(t * 0.6)) & 31) < 3) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(sx, y + 2, 1, 1); }   // a glint that travels along it
  }
}
function paintTarget(c) {   // a bullseye block
  px(c, '#241326', 0, 0, 16, 16); px(c, '#fff6d6', 1, 1, 14, 14); px(c, '#e63946', 2, 2, 12, 12); px(c, '#fff6d6', 4, 4, 8, 8); px(c, '#e63946', 5, 5, 6, 6); px(c, '#ffd23f', 7, 7, 2, 2);
  px(c, '#ffffff', 2, 2, 2, 1); px(c, '#b02a37', 2, 13, 12, 1);
}
// the secret door that appears when the target is hit: a swirling rainbow portal (dim once it has been used)
export function drawSecretDoor(g, x, gy, t, used) {
  const cx = x + 8, cy = gy - 14, k = Math.floor(t / 5);
  g.globalAlpha = used ? 0.35 : 1;
  ell(g, '#241326', cx, cy, 9, 14);
  for (let i = 0; i < 6; i++) ell(g, RAINBOW[(i + k) % 6], cx, cy, 8 - i * 1.2, 13 - i * 2.1);
  if (!used) { px(g, '#ffffff', cx - 1, cy - 2 + Math.round(Math.sin(t * 0.15) * 2), 2, 2); px(g, '#ffffff', cx - 5 + (k % 3), cy - 9, 1, 1); px(g, '#ffffff', cx + 4 - (k % 3), cy + 6, 1, 1); }
  g.globalAlpha = 1;
}
// a group of Kumon-style dots with faces: angry and evil until the pig counts them right, then they turn nice and smile
const EVIL = ['#e63946', '#b5179e', '#e8590c', '#7b2cbf', '#c1121f'], NICE = ['#ffd23f', '#ff8fb1', '#7be0ff', '#a6f07a', '#ffb347'], DK = '#241326';
export function drawDotFace(g, cx, cy, i, nice, t) {
  const col = nice ? NICE[i % 5] : EVIL[i % 5];
  ell(g, DK, cx, cy, 5, 5); ell(g, col, cx, cy, 4, 4);
  if (nice) {
    px(g, '#ffffff', cx - 3, cy - 2, 2, 2); px(g, '#ffffff', cx + 1, cy - 2, 2, 2); px(g, DK, cx - 2, cy - 2, 1, 2); px(g, DK, cx + 2, cy - 2, 1, 2);
    px(g, DK, cx - 2, cy + 1, 1, 1); px(g, DK, cx - 1, cy + 2, 3, 1); px(g, DK, cx + 2, cy + 1, 1, 1);
    px(g, 'rgba(255,90,120,.7)', cx - 4, cy + 1, 2, 1); px(g, 'rgba(255,90,120,.7)', cx + 3, cy + 1, 2, 1);
    return;
  }
  const v = i % 5;
  if (v === 2) { px(g, '#ffffff', cx - 2, cy - 3, 4, 4); px(g, DK, cx - 1 + (Math.floor(t / 20) % 2), cy - 2, 2, 2); px(g, DK, cx - 3, cy - 4, 6, 1); }   // a cyclops
  else {
    px(g, '#ffffff', cx - 3, cy - 2, 2, 2); px(g, '#ffffff', cx + 1, cy - 2, 2, 2); px(g, DK, cx - 2, cy - 1, 1, 1); px(g, DK, cx + 2, cy - 1, 1, 1);
    px(g, DK, cx - 3, cy - 4, 1, 1); px(g, DK, cx - 2, cy - 3, 2, 1); px(g, DK, cx + 3, cy - 4, 1, 1); px(g, DK, cx + 1, cy - 3, 2, 1);   // angry brows
  }
  if (v === 0) { px(g, DK, cx - 2, cy + 2, 4, 1); px(g, DK, cx - 3, cy + 3, 1, 1); px(g, DK, cx + 2, cy + 3, 1, 1); }                    // a frown
  else if (v === 1) { px(g, DK, cx - 2, cy + 2, 5, 1); px(g, '#ffffff', cx - 2, cy + 3, 1, 1); px(g, '#ffffff', cx + 2, cy + 3, 1, 1); }  // fangs
  else if (v === 2) { for (let k = 0; k < 6; k++) px(g, DK, cx - 3 + k, cy + 2 + (k % 2), 1, 1); }                                      // zigzag teeth
  else if (v === 3) px(g, DK, cx - 1, cy + 2, 3, 2);                                                                                      // shouting
  else { px(g, DK, cx - 2, cy + 2, 5, 1); px(g, '#ff4d6d', cx, cy + 3, 2, 2); }                                                          // sticking its tongue out
}
export function drawDotGroup(g, e, cam, t) {
  const x0 = Math.round(e.x - cam), y0 = Math.round(e.y), per = Math.min(5, e.n);
  for (let i = 0; i < e.n; i++) {
    const col = i % 5, row = Math.floor(i / 5), n = e.nice;
    const hop = n ? -Math.round(Math.abs(Math.sin(t * 0.1 + i * 0.7)) * 4) : 0, shake = n ? 0 : Math.round(Math.sin(t * 0.7 + i * 1.9));
    drawDotFace(g, x0 + col * 11 + 5 + shake, y0 + e.h - row * 11 - 6 + hop, i, n, t);
  }
  if (e.nice) for (let k = 0; k < 3; k++) { const a = t * 0.08 + k * 2.1; px(g, '#fff6b0', x0 + e.w / 2 + Math.cos(a) * (e.w / 2 + 2), y0 - 4 + Math.sin(a) * 4, 2, 2); }
}

// ---------- backgrounds ----------
function puff(g, col, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); px(g, col, cx - w, cy + y, w * 2 + 1, 1); } }
function cloudMass(g, col, cx, base, w, h, seed = 1) {   // a flat-bottomed heap of puffs
  const n = Math.max(3, Math.round(w / 14));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = cx - w / 2 + t * w, r = Math.round(h * (0.3 + 0.34 * Math.sin(t * Math.PI) + 0.08 * (((i * 7 + seed) | 0) % 3)));
    puff(g, col, Math.round(x), base - r, r);
  }
  px(g, col, cx - w / 2, base - Math.round(h * 0.3), w, Math.round(h * 0.3));
}
function isle(g, x, y, w, top, body, deep) {   // a DISTANT floating island: only a faint, hazy silhouette so it can't be mistaken for a platform
  g.globalAlpha = 0.3;
  for (let i = 0; i < 11; i++) { const ww = Math.max(2, Math.round(w * (1 - i / 12))); px(g, i % 3 === 0 ? deep : body, x + (w - ww) / 2, y + 3 + i, ww, 1); }
  px(g, top, x, y, w, 3);
  g.globalAlpha = 1;
}
function rainbowArc(g, cx, cy, R, alpha) {
  g.globalAlpha = alpha;
  ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((col, k) => { const r = R - k * 3; for (let x = -r; x <= r; x++) px(g, col, cx + x, Math.round(cy - Math.sqrt(r * r - x * x)), 1, 3); });
  g.globalAlpha = 1;
}
function boltShape(g, x, y0, y1, col, w = 1) {   // a jagged lightning bolt from (x, y0) down to y1
  let cx = x; for (let y = y0; y < y1; y++) { if (y % 5 === 0) cx += ((y * 7 + x) % 3) - 1 + (y % 10 === 0 ? 2 : -2); px(g, col, cx, y, w, 1); }
}
function hills(col, base, a1, a2, ph) {
  const c = mk(LW, LH), g = c.getContext('2d');
  g.fillStyle = col;
  for (let x = 0; x < LW; x++) {
    const h = Math.round(base + a1 * Math.sin((x / LW) * Math.PI * 4 + ph) + a2 * Math.sin((x / LW) * Math.PI * 10 + ph * 2));
    g.fillRect(x, h, 1, LH - h);
  }
  return c;
}
function mountains(g, col, peaks, base, snow) {
  for (let X = 0; X < LW; X++) {
    let h = 0, h0 = 0;
    peaks.forEach(([cx, w, ph], i) => {
      let d = Math.abs(X - cx); d = Math.min(d, LW - d);
      const t = d / (w / 2);
      if (t < 1) { const hh = ph * (1 - Math.pow(t, snow ? 0.85 : 1)); if (hh > h) h = hh; if (i === 0) h0 = hh; }
    });
    if (h > 0) {
      const y = Math.round(base - h); px(g, col, X, y, 1, LH - y);
      if (snow && h0 >= h && h0 > peaks[0][2] * 0.7) px(g, '#ffffff', X, y, 1, Math.round((h0 - peaks[0][2] * 0.7) * 1.5 + (X % 3 === 0 ? 1 : 0)));
    }
  }
}
function wrapped(fn, x, w) { fn(x); if (x + w > LW) fn(x - LW); if (x < 0) fn(x + LW); }
function pagoda(g, cx, base, s, col) {
  let y = base;
  for (let i = 0; i < 4; i++) {
    const w = Math.round((22 - i * 4) * s), h = Math.round(6 * s);
    px(g, col, cx - Math.round(w * 0.35), y - h, Math.round(w * 0.7), h); y -= h;
    px(g, col, cx - Math.round(w / 2) - 1, y - Math.round(2 * s), w + 2, Math.round(2 * s));
    px(g, col, cx - Math.round(w / 2) - 3, y - Math.round(3 * s), 3, Math.max(1, Math.round(1.5 * s)));
    px(g, col, cx + Math.round(w / 2), y - Math.round(3 * s), 3, Math.max(1, Math.round(1.5 * s)));
    y -= Math.round(2 * s);
  }
  px(g, col, cx - 1, y - Math.round(8 * s), 2, Math.round(8 * s));
}
function castleSil(g, cx, base, s, col) {
  let y = base;
  px(g, col, cx - Math.round(30 * s), y - Math.round(10 * s), Math.round(60 * s), Math.round(10 * s)); y -= Math.round(10 * s);
  for (let i = 0; i < 3; i++) {
    const w = Math.round((44 - i * 12) * s), h = Math.round(10 * s);
    px(g, col, cx - Math.round(w / 2), y - h, w, h); y -= h;
    px(g, col, cx - Math.round(w / 2) - Math.round(5 * s), y - Math.round(3 * s), w + Math.round(10 * s), Math.round(3 * s));
    px(g, col, cx - Math.round(w / 2) - Math.round(7 * s), y - Math.round(5 * s), Math.round(4 * s), Math.round(2 * s));
    px(g, col, cx + Math.round(w / 2) + Math.round(3 * s), y - Math.round(5 * s), Math.round(4 * s), Math.round(2 * s));
    y -= Math.round(3 * s);
  }
  px(g, col, cx - 1, y - Math.round(6 * s), 2, Math.round(6 * s));
}
function sakuraTree(g, x, base, s, trunk, pink, pink2) {
  px(g, trunk, x - Math.round(2 * s), base - Math.round(22 * s), Math.round(4 * s), Math.round(22 * s));
  px(g, trunk, x + Math.round(2 * s), base - Math.round(18 * s), Math.round(8 * s), Math.round(2 * s));
  for (const [dx, dy, w, h, col] of [[-16, -42, 32, 16, pink], [-22, -34, 22, 12, pink2], [2, -36, 24, 12, pink2], [-10, -50, 22, 10, pink], [-6, -30, 16, 8, pink]]) px(g, col, x + Math.round(dx * s), base + Math.round(dy * s), Math.round(w * s), Math.round(h * s));
}
function stalk(g, x, top, w, col, dark, light) {
  px(g, col, x, top, w, LH - top); px(g, light, x, top, 1, LH - top); px(g, dark, x + w - 1, top, 1, LH - top);
  for (let y = top + 9; y < LH; y += 15) { px(g, dark, x - 1, y, w + 2, 1); px(g, light, x - 3, y - 2, 3, 1); px(g, light, x + w, y - 5, 3, 1); }
}
function spire(g, cx, base, h, w, col, light) {
  for (let y = 0; y < h; y++) { const ww = Math.max(1, Math.round(w * (1 - y / h))); px(g, col, cx - ww / 2, base - y, ww, 1); if (y % 5 === 0) px(g, light, cx - ww / 2, base - y, 1, 1); }
}
function moon(g, cx, cy, r) {
  for (let y = -r - 8; y <= r + 8; y++) for (let x = -r - 8; x <= r + 8; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d <= r) px(g, '#fff6d6', cx + x, cy + y, 1, 1); else if (d <= r + 8 && (x + y) % 2 === 0) px(g, 'rgba(255,246,214,.12)', cx + x, cy + y, 1, 1);
  }
  px(g, '#e8dcb0', cx - 5, cy - 3, 4, 3); px(g, '#e8dcb0', cx + 3, cy + 4, 3, 3);
}

function buildTheme(name) {
  const p = PAL[name];
  let seed = 777 + name.length * 31;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const sky = mk(LW, LH), sg = sky.getContext('2d');
  for (let y = 0; y < LH; y += 3) px(sg, mix(p.skyTop, p.skyBot, y / LH), 0, y, LW, 3);
  // a 1px-wide copy of the plain gradient: fills the extra sky above / below on tall screens (iPad) without any stars
  const skyCol = mk(1, LH), scg = skyCol.getContext('2d');
  for (let y = 0; y < LH; y += 3) px(scg, mix(p.skyTop, p.skyBot, y / LH), 0, y, 1, 3);
  if (p.stars) for (let i = 0; i < 60; i++) px(sg, rnd() < 0.3 ? '#fff6b0' : '#ffffff', Math.floor(rnd() * LW), Math.floor(rnd() * 90), 1, 1);
  if (p.moon) moon(sg, 236, 40, 15);
  if (p.sun) {
    for (let y = -30; y <= 30; y++) for (let x = -30; x <= 30; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d <= 20) px(sg, d <= 14 ? '#fff3a8' : '#ffd23f', 252 + x, 62 + y, 1, 1);
      else if (d <= 30 && (x + y) % 2 === 0) px(sg, 'rgba(255,230,160,.18)', 252 + x, 62 + y, 1, 1);
    }
  }
  const far = mk(LW, LH), fg = far.getContext('2d');
  const mid = mk(LW, LH), mg = mid.getContext('2d');
  let near = hills(p.near, 120, 7, 3, 2.1);
  const clouds = mk(LW, LH), cg = clouds.getContext('2d');
  const cloudBand = (x, y, w, col) => { px(cg, col, x, y, w, 3); px(cg, col, x + 6, y - 2, w - 18, 2); px(cg, col, x + w - 10, y + 3, 14, 2); };
  if (p.bg === 'bamboo') {
    mountains(fg, p.far, [[60, 150, 72], [230, 130, 56]], 150, false);
    px(fg, 'rgba(255,255,255,.22)', 0, 100, LW, 30);
    for (let i = 0; i < 18; i++) stalk(mg, Math.floor(rnd() * LW), Math.floor(rnd() * 40), 3, p.mid, '#3f8a5c', '#8fd29a');
    for (const [x, y, w] of [[20, 24, 48], [150, 40, 56], [250, 18, 44]]) cloudBand(x, y, w, p.cloud);
  } else if (p.bg === 'village') {
    mountains(fg, p.far, [[90, 160, 54], [260, 120, 40]], 150, false);
    wrapped(x => pagoda(fg, x, 124, 1.5, '#a8606e'), 70, 40); wrapped(x => pagoda(fg, x, 126, 1.1, '#a8606e'), 210, 30);
    for (let x = 0; x < LW; x += 28) { const h = 12 + Math.floor(rnd() * 8); px(mg, p.mid, x, 132 - h, 22, h); px(mg, p.mid, x - 3, 132 - h - 3, 28, 3); px(mg, '#caa0a8', x + 4, 132 - h + 4, 4, 4); px(mg, '#ffd27a', x + 13, 132 - h + 4, 3, 4); }
    for (const [x, y, w] of [[30, 26, 50], [170, 44, 50], [260, 20, 42]]) cloudBand(x, y, w, p.cloud);
  } else if (p.bg === 'fuji') {
    mountains(fg, p.far, [[150, 260, 112], [10, 110, 40], [300, 110, 34]], 150, true);
    px(fg, 'rgba(255,214,170,.25)', 0, 112, LW, 28);
    for (const [x, y] of [[20, 118], [90, 124], [200, 120], [280, 126]]) { px(mg, p.mid, x, y, 26, 12); px(mg, p.mid, x + 5, y - 4, 16, 4); }
    for (const [x, y, w] of [[10, 30, 70], [140, 56, 60], [230, 24, 60]]) cloudBand(x, y, w, p.cloud);
  } else if (p.bg === 'sakura') {
    mountains(fg, p.far, [[70, 140, 60], [240, 150, 50]], 150, false);
    for (const x of [30, 105, 180, 255]) wrapped(xx => sakuraTree(mg, xx, 134, 1.2, '#2b1b3f', '#b45a9a', '#8a3f84'), x, 40);
  } else if (p.bg === 'dojo') {
    mountains(fg, p.far, [[50, 120, 40], [270, 110, 36]], 150, false);
    wrapped(x => castleSil(fg, x, 134, 1.1, '#2a143a'), 100, 70); wrapped(x => castleSil(fg, x, 138, 0.6, '#2a143a'), 250, 40);
    for (const x of [24, 94, 164, 234, 300]) { px(mg, '#2a143a', x, 0, 1, 40); px(mg, '#e63946', x - 4, 40, 9, 12); px(mg, '#ffd27a', x - 2, 43, 5, 6); px(mg, '#2a143a', x - 4, 52, 9, 1); }
    px(sg, 'rgba(255,120,120,.1)', 0, 80, LW, 80);
  } else if (p.bg === 'cave') { // stalactites from the ceiling, stalagmites, and a glowing lava river far away
    for (let x = 0; x < LW; x += 11) { const h = 14 + Math.floor(rnd() * 34); for (let y = 0; y < h; y++) { const w = Math.max(1, Math.round(9 * (1 - y / h))); px(fg, p.far, x + (9 - w) / 2, y, w, 1); } }
    px(fg, 'rgba(255,120,40,.22)', 0, 112, LW, 22); px(fg, '#ff6a1a', 0, 132, LW, 3); px(fg, '#ffb703', 0, 132, LW, 1);
    for (let i = 0; i < 10; i++) { const x = Math.floor(rnd() * LW), h = 20 + Math.floor(rnd() * 36); for (let y = 0; y < h; y++) { const w = Math.max(1, Math.round(10 * (1 - y / h))); px(mg, p.mid, x + (10 - w) / 2, 150 - y, w, 1); } }
  } else if (p.bg === 'volcano') { // an erupting volcano with lava streams and smoke
    mountains(fg, p.far, [[170, 230, 96], [30, 110, 40]], 150, false);
    px(fg, '#ffb34a', 158, 54, 24, 3); px(fg, '#ff6a1a', 160, 57, 20, 2);
    for (const [x0, len] of [[163, 44], [171, 56], [178, 34]]) for (let y = 0; y < len; y++) px(fg, y % 3 ? '#ff6a1a' : '#ffb34a', x0 + (y >> 3), 58 + y, 2, 1);
    for (const [x, y, w] of [[130, 30, 60], [160, 8, 70], [190, 36, 54]]) cloudBand(x, y, w, p.cloud);
    for (let x = 0; x < LW; x += 40) { const h = 10 + Math.floor(rnd() * 14); px(mg, p.mid, x, 140 - h, 34, h); }
    px(sg, 'rgba(255,90,30,.16)', 0, 70, LW, 80);
  } else if (p.bg === 'obsidian') { // glowing crystal spires
    for (const [x, h, w] of [[30, 90, 22], [85, 120, 26], [140, 80, 20], [200, 110, 28], [260, 95, 22], [305, 70, 18]]) spire(fg, x, 150, h, w, p.far, '#9a6ad0');
    for (const [x, h, w] of [[10, 50, 14], [58, 64, 16], [110, 48, 12], [170, 60, 16], [230, 52, 14], [285, 66, 16]]) spire(mg, x, 150, h, w, p.mid, '#c28aff');
    px(fg, 'rgba(255,100,30,.18)', 0, 120, LW, 30);
  } else if (p.bg === 'inferno') { // a demon castle against a blood-red sky
    mountains(fg, p.far, [[60, 120, 44], [270, 110, 40]], 150, false);
    wrapped(x => castleSil(fg, x, 136, 1.3, '#1a0a1a'), 160, 90); wrapped(x => castleSil(fg, x, 140, 0.7, '#1a0a1a'), 40, 50);
    for (const x of [22, 88, 150, 214, 280]) { px(mg, '#2a0a18', x, 50, 6, 100); px(mg, '#ff6a1a', x - 3, 44, 12, 8); px(mg, '#ffb703', x, 40, 6, 6); px(mg, '#fff3a8', x + 2, 38, 2, 4); }
    px(sg, 'rgba(255,60,30,.12)', 0, 70, LW, 90);
  } else if (p.bg === 'cloudy' || p.bg === 'rainbow' || p.bg === 'canyon' || p.bg === 'storm' || p.bg === 'stormcastle' || p.bg === 'skymap') { // World 3
    const ng = (near = mk(LW, LH)).getContext('2d'), dark = p.bg === 'storm' || p.bg === 'stormcastle';
    if (p.bg === 'cloudy') {
      for (const [x, w, h] of [[40, 90, 60], [150, 110, 80], [270, 90, 64]]) cloudMass(fg, p.far, x, 150, w, h, x);
      for (const [x, y, w] of [[26, 84, 40], [118, 64, 34], [206, 92, 44], [282, 70, 30]]) isle(mg, x, y, w, '#6fd36e', '#a98b6a', '#7a6248');
      for (const [x, y, w] of [[10, 30, 60], [140, 18, 70], [240, 44, 56]]) cloudBand(x, y, w, p.cloud);
    } else if (p.bg === 'rainbow') {
      rainbowArc(fg, 120, 170, 120, 0.8); rainbowArc(fg, 250, 176, 70, 0.55);
      cloudMass(fg, '#ffffff', 8, 172, 70, 40, 3); cloudMass(fg, '#ffffff', 240, 176, 90, 44, 5);
      for (const [x, y, w] of [[60, 70, 36], [190, 56, 30], [284, 90, 28]]) isle(mg, x, y, w, '#8fe08a', '#c9a07a', '#9a7a5a');
      for (const [x, y, w] of [[20, 24, 56], [150, 38, 60], [250, 16, 44]]) cloudBand(x, y, w, p.cloud);
    } else if (p.bg === 'canyon') {
      for (const [x, top, w] of [[24, 62, 34], [92, 90, 26], [160, 54, 38], [230, 80, 30], [290, 66, 28]]) {
        px(fg, p.far, x, top, w, LH - top); px(fg, '#5a98a4', x + w - 5, top, 5, LH - top); px(fg, '#9ad8a0', x - 1, top - 2, w + 2, 3); px(fg, 'rgba(255,255,255,.18)', x, top + 4, 3, LH - top);
      }
      for (const [x, y, w] of [[50, 96, 24], [200, 104, 28]]) isle(mg, x, y, w, '#7fd88a', '#9aa8a0', '#6a7a78');
      for (const [x, y, w] of [[10, 22, 70], [130, 50, 56], [236, 30, 70]]) { cloudBand(x, y, w, p.cloud); px(cg, 'rgba(255,255,255,.55)', x + w, y + 1, 30, 1); px(cg, 'rgba(255,255,255,.4)', x + w + 6, y + 4, 22, 1); }
    } else if (p.bg === 'storm') {
      for (const [x, w, h] of [[30, 100, 70], [130, 120, 90], [250, 110, 76]]) cloudMass(fg, p.far, x, 112, w, h, x);
      boltShape(fg, 60, 44, 112, '#ffe066'); boltShape(fg, 196, 30, 108, '#fff6b0'); boltShape(fg, 290, 56, 112, '#ffe066');
      for (const [x, w, h] of [[10, 80, 40], [100, 90, 46], [210, 100, 44], [300, 70, 36]]) cloudMass(mg, p.mid, x, 150, w, h, x + 2);
      for (const [x, y, w] of [[30, 20, 60], [180, 30, 60]]) cloudBand(x, y, w, p.cloud);
    } else if (p.bg === 'stormcastle') {
      cloudMass(fg, p.far, 160, 152, 190, 60, 4);
      wrapped(x => castleSil(fg, x, 124, 1.5, '#150f33'), 190, 90); wrapped(x => castleSil(fg, x, 130, 0.8, '#150f33'), 50, 50);
      boltShape(fg, 120, 20, 100, '#ffe066'); boltShape(fg, 270, 30, 110, '#fff6b0');
      for (const [x, w, h] of [[20, 80, 40], [130, 90, 44], [250, 90, 42]]) cloudMass(mg, p.mid, x, 152, w, h, x + 1);
    } else { // skymap
      for (const [x, w, h] of [[40, 100, 64], [160, 120, 84], [280, 100, 66]]) cloudMass(fg, p.far, x, 152, w, h, x);
      rainbowArc(fg, 200, 160, 100, 0.55);
      for (const [x, y, w] of [[30, 90, 36], [120, 70, 30], [220, 96, 40], [290, 66, 26]]) isle(mg, x, y, w, '#7fe08a', '#b5946a', '#86694a');
      for (const [x, y, w] of [[20, 24, 56], [150, 40, 60], [250, 18, 44]]) cloudBand(x, y, w, p.cloud);
    }
    // a low sea of mist far below (it only shows through the pits)
    for (const [x, w, h] of [[20, 90, 22], [130, 110, 26], [250, 100, 22]]) cloudMass(ng, dark ? '#2a2f66' : '#cfe7f8', x, LH + 6, w, h, x + 5);
  } else if (p.bg === 'lavamap') { // world-2 map backdrop
    mountains(fg, p.far, [[170, 250, 100], [20, 100, 40]], 150, false);
    px(fg, '#ff9a3a', 160, 50, 20, 3);
    for (const [x0, len] of [[165, 60], [175, 70]]) for (let y = 0; y < len; y++) px(fg, y % 3 ? '#ff6a1a' : '#ffb34a', x0 + (y >> 3), 54 + y, 2, 1);
    for (const x of [30, 120, 220, 290]) { px(mg, '#1a0a12', x, 100, 3, 40); px(mg, '#1a0a12', x - 6, 112, 7, 2); px(mg, '#1a0a12', x + 3, 108, 8, 2); px(mg, '#ff6a1a', x - 6, 111, 2, 1); }
    for (const [x, y, w] of [[20, 26, 50], [150, 22, 60], [250, 30, 44]]) cloudBand(x, y, w, p.cloud);
    near = hills(p.near, 130, 6, 3, 1.2);
  } else { // map
    mountains(fg, p.far, [[170, 250, 104], [20, 100, 36]], 150, true);
    for (const x of [30, 120, 220, 290]) wrapped(xx => sakuraTree(mg, xx, 140, 1.0, '#7a4a3a', '#ffb7d5', '#ff8fb8'), x, 40);
    for (const [x, y, w] of [[20, 26, 50], [150, 40, 56], [250, 18, 44]]) cloudBand(x, y, w, p.cloud);
    near = hills(p.near, 128, 6, 3, 1.2);
  }
  const cache = new Map();
  const tile = (type, variant = '', frame = 0) => {
    const key = type + variant + frame;
    if (cache.has(key)) return cache.get(key);
    const cv = mk(16, 16), c = cv.getContext('2d');
    if (type === T.GRASS) (p.ground === 'roof' ? paintRoof : p.ground === 'rock' ? paintRockTop : p.ground === 'cloud' ? paintCloudTop : paintGrass)(c, p);
    else if (type === T.DIRT) (p.ground === 'roof' ? paintStone : p.ground === 'rock' ? paintRockDeep : p.ground === 'cloud' ? paintCloudBody : paintDirt)(c, p);
    else if (type === T.BRICK) paintBrick(c, p); else if (type === T.QBLOCK) paintQ(c, frame); else if (type === T.USED) paintUsed(c);
    else if (type === T.PIPE) paintPipe(c, p, variant); else if (type === T.HARD) paintHard(c, p); else if (type === T.PLAT) (p.ground === 'cloud' ? paintCloudPlat : paintPlat)(c, p);
    else if (type === T.BRIDGE) paintBridge(c); else if (type === T.TARGET) paintTarget(c);
    cache.set(key, cv); return cv;
  };
  return { name, pal: p, sky, skyCol, far, mid, near, clouds, tile };
}

const themes = {};
export function getTheme(name) { return (themes[name] ??= buildTheme(name)); }

export function makeArt() {
  return {
    pip: { idle: makePip('idle'), run1: makePip('run1'), run2: makePip('run2'), jump: makePip('jump') },
    foe: {
      oni: [makeOni(0), makeOni(1)], kappa: [makeKappa(0), makeKappa(1)], bat: [makeBat(0), makeBat(1)],
      spike: [makeSpike(0), makeSpike(0.5), makeSpike(1.0)],
      ember: [makeEmber(0), makeEmber(1)], slime: [makeSlime(0), makeSlime(1)], skull: [makeSkull(0), makeSkull(1)], podo: [makePodo(0), makePodo(1)],
      puff: [makePuff(0), makePuff(1)], hawk: [makeHawk(0), makeHawk(1)], zap: [makeZap(0), makeZap(1)],
    },
    boss: { chicken: [makeChicken(0), makeChicken(1), makeChicken(2)], fried: [makeFried(0), makeFried(1), makeFried(2)], storm: [makeStorm(0), makeStorm(1), makeStorm(2)] },
    proj: { fire: [makeFireball(0), makeFireball(1)], potato: [makePotato(0), makePotato(1)], egg: makeEgg(), feather: makeFeather(), orb: makeOrb() },
    items: makeItems(),
  };
}

// ---------- world decoration (world pixel coordinates; y = ground line) ----------
export function drawDecor(g, th, x, y, h, t) {
  const list = th.pal.decor, kind = list[Math.floor(h / 9) % list.length];
  if (kind === 'bamboo') {
    for (const [dx, hh] of [[0, 30], [5, 40], [10, 26]]) {
      px(g, '#5fbf4a', x + dx, y - hh, 3, hh); px(g, '#9be26e', x + dx, y - hh, 1, hh); px(g, '#2f7a2a', x + dx + 2, y - hh, 1, hh);
      for (let k = y - 8; k > y - hh; k -= 9) px(g, '#2f7a2a', x + dx, k, 3, 1);
      px(g, '#9be26e', x + dx - 3, y - hh + 4, 3, 1); px(g, '#9be26e', x + dx + 3, y - hh + 9, 4, 1);
    }
  } else if (kind === 'torii') {
    const R = '#d6372a', D = '#8a1c14', B = '#1b1b2f';
    px(g, R, x + 3, y - 30, 3, 30); px(g, D, x + 5, y - 30, 1, 30); px(g, R, x + 24, y - 30, 3, 30); px(g, D, x + 26, y - 30, 1, 30);
    px(g, B, x - 1, y - 36, 32, 3); px(g, R, x + 1, y - 33, 28, 2); px(g, B, x - 3, y - 38, 3, 2); px(g, B, x + 30, y - 38, 3, 2);
    px(g, R, x + 3, y - 25, 24, 2); px(g, D, x + 3, y - 23, 24, 1);
  } else if (kind === 'lantern') {
    const f = Math.floor(t / 14) % 2;
    px(g, '#9a9aa8', x + 3, y - 3, 8, 3); px(g, '#b8b8c6', x + 5, y - 12, 4, 9); px(g, '#8a8a98', x + 8, y - 12, 1, 9);
    px(g, '#9a9aa8', x + 2, y - 18, 10, 6); px(g, f ? '#ffe9a0' : '#ffd27a', x + 4, y - 17, 6, 4);
    px(g, '#7a7a8c', x, y - 21, 14, 3); px(g, '#7a7a8c', x + 5, y - 23, 4, 2);
  } else if (kind === 'sakura') {
    px(g, '#4a2a3a', x + 7, y - 20, 4, 20); px(g, '#4a2a3a', x + 11, y - 16, 6, 2);
    px(g, '#ff8fb8', x - 6, y - 40, 30, 16); px(g, '#ffb7d5', x - 3, y - 44, 24, 12); px(g, '#ff8fb8', x + 2, y - 46, 14, 4); px(g, '#ffd6e8', x + 2, y - 40, 3, 2); px(g, '#ffd6e8', x + 14, y - 34, 3, 2);
  } else if (kind === 'pagoda') {
    const W = '#efe2c4', R = '#8a1c14', D = '#5a1210';
    px(g, W, x + 2, y - 8, 12, 8); px(g, '#6a4a2a', x + 6, y - 6, 4, 6); px(g, R, x - 3, y - 11, 22, 3); px(g, D, x - 3, y - 9, 22, 1);
    px(g, W, x + 4, y - 17, 8, 6); px(g, R, x - 1, y - 20, 18, 3); px(g, D, x - 1, y - 18, 18, 1);
    px(g, W, x + 5, y - 25, 6, 5); px(g, R, x, y - 28, 16, 3); px(g, D, x, y - 26, 16, 1); px(g, '#ffd23f', x + 7, y - 33, 2, 5);
  } else if (kind === 'torch') {
    const f = Math.floor(t / 8) % 2;
    px(g, '#4a4256', x + 3, y - 3, 8, 3); px(g, '#6a6078', x + 5, y - 16, 4, 13); px(g, '#4a4256', x + 4, y - 18, 6, 3);
    px(g, '#ff6a1a', x + 4, y - 25 - f, 6, 7); px(g, '#ffb703', x + 5, y - 24 - f, 4, 5); px(g, '#fff3a8', x + 6, y - 22, 2, 3);
  } else if (kind === 'crystal') {
    for (const [dx, hh, col, hi] of [[0, 20, '#7a3fc6', '#c28aff'], [5, 32, '#a068f0', '#e6d0ff'], [10, 16, '#7a3fc6', '#c28aff']]) {
      for (let k = 0; k < hh; k++) { const w = Math.max(1, 5 - Math.floor(k / (hh / 5))); px(g, col, x + dx + Math.floor((5 - w) / 2), y - k, w, 1); }
      px(g, hi, x + dx + 1, y - hh + 6, 1, 5);
    }
  } else if (kind === 'bones') {
    px(g, '#e8e4d6', x, y - 3, 16, 3); px(g, '#cfc9b6', x, y - 1, 16, 1); px(g, '#e8e4d6', x - 1, y - 5, 3, 3); px(g, '#e8e4d6', x + 14, y - 5, 3, 3);
    px(g, '#efe9d8', x + 4, y - 14, 9, 9); px(g, '#241326', x + 6, y - 11, 2, 2); px(g, '#241326', x + 10, y - 11, 2, 2); px(g, '#241326', x + 8, y - 8, 2, 2);
    px(g, '#ff4d2e', x + 7, y - 11, 1, 1); px(g, '#ff4d2e', x + 11, y - 11, 1, 1);
  } else if (kind === 'windmill') {
    const a = t * 0.05, cx = x + 8, cy = y - 30;
    px(g, '#f4eee0', x + 4, y - 24, 8, 24); px(g, '#d9cfb6', x + 10, y - 24, 2, 24); px(g, '#6a4a2a', x + 6, y - 9, 4, 9);
    px(g, '#c9402b', x + 2, y - 28, 12, 4); px(g, '#8a2a1c', x + 2, y - 25, 12, 1);
    for (let k = 0; k < 4; k++) {
      const an = a + k * Math.PI / 2, ca = Math.cos(an), sa = Math.sin(an);
      for (let r = 2; r < 17; r++) { px(g, r > 8 ? '#ffffff' : '#cdbf9a', cx + ca * r, cy + sa * r, 2, 2); if (r > 8) px(g, '#e8e0cc', cx + ca * r - sa * 2, cy + sa * r + ca * 2, 2, 2); }
    }
    px(g, '#8a2a1c', cx - 1, cy - 1, 3, 3);
  } else if (kind === 'balloon') {
    const by = y - 46 + Math.round(Math.sin(t * 0.04 + h) * 2);   // (the phase comes from the tile, NOT the screen x: x changes as the camera scrolls and made it shake)
    for (let r = 0; r < 20; r++) { const w = Math.round(18 * Math.sqrt(Math.max(0, 1 - ((r - 10) / 11) ** 2))); px(g, Math.floor(r / 3) % 2 ? '#ffd23f' : '#e63946', x + 9 - w / 2, by + r, w, 1); }
    px(g, 'rgba(255,255,255,.5)', x + 4, by + 3, 2, 5);
    px(g, '#6a4a2a', x + 5, by + 20, 1, 7); px(g, '#6a4a2a', x + 12, by + 20, 1, 7); px(g, '#8a5a2a', x + 4, by + 27, 10, 5); px(g, '#6a4a2a', x + 4, by + 27, 10, 1);
  } else if (kind === 'cloudtree') {
    px(g, '#8a5a3a', x + 7, y - 16, 3, 16); px(g, '#6a4128', x + 9, y - 16, 1, 16);
    px(g, '#ffffff', x, y - 28, 18, 10); px(g, '#ffd6ec', x + 2, y - 32, 14, 6); px(g, '#ffb7d5', x + 4, y - 24, 4, 2); px(g, '#ffb7d5', x + 11, y - 27, 3, 2); px(g, '#e8f4ff', x, y - 20, 18, 2);
  } else if (kind === 'rodtower') {
    const f = Math.floor(t / 6) % 3;
    px(g, '#3a3f58', x + 4, y - 8, 8, 8); px(g, '#59607a', x + 7, y - 36, 2, 28); px(g, '#8a92b0', x + 7, y - 36, 1, 28); px(g, '#59607a', x + 3, y - 24, 10, 2);
    px(g, f ? '#fff6b0' : '#ffe066', x + 5, y - 42, 6, 6); px(g, '#ffffff', x + 7, y - 40, 2, 2);
    if (f === 0) { px(g, '#ffe066', x + 1, y - 40, 3, 1); px(g, '#ffe066', x + 12, y - 43, 3, 1); px(g, '#ffe066', x + 8, y - 47, 1, 3); }
  } else if (kind === 'stormflag') {
    const w = Math.round(Math.sin(t * 0.12 + h) * 1.5);
    px(g, '#59607a', x + 6, y - 34, 2, 34); px(g, '#3a3f58', x + 4, y - 3, 6, 3);
    px(g, '#4a2f7a', x + 8, y - 33, 12 + w, 14); px(g, '#2a1a4a', x + 8, y - 20, 12 + w, 1); px(g, '#ffe066', x + 13 + w, y - 31, 2, 4); px(g, '#ffe066', x + 12 + w, y - 27, 2, 3); px(g, '#ffe066', x + 14 + w, y - 25, 1, 3);
  } else { // banner
    px(g, '#5a4a4a', x + 6, y - 34, 2, 34); px(g, '#5a4a4a', x + 2, y - 34, 12, 2);
    px(g, '#d6372a', x + 3, y - 32, 10, 20); px(g, '#8a1c14', x + 3, y - 12, 10, 1); px(g, '#fff', x + 6, y - 28, 4, 1); px(g, '#fff', x + 7, y - 28, 2, 8); px(g, '#fff', x + 5, y - 22, 6, 1);
  }
}

export function drawGoal(g, x, gy, t) {
  const R = '#e0382b', D = '#8a1c14', B = '#1b1b2f', G = '#ffd23f';
  const w = Math.round(Math.sin(t * 0.12) * 1.5);
  px(g, '#fff', x - 6 + w, gy - 36, 12, 16); px(g, R, x - 3 + w, gy - 33, 6, 6); px(g, B, x - 6 + w, gy - 20, 12, 1);
  px(g, R, x - 14, gy - 52, 4, 52); px(g, D, x - 11, gy - 52, 1, 52); px(g, R, x + 14, gy - 52, 4, 52); px(g, D, x + 17, gy - 52, 1, 52);
  px(g, B, x - 19, gy - 58, 42, 4); px(g, R, x - 17, gy - 54, 38, 3); px(g, B, x - 21, gy - 60, 3, 3); px(g, B, x + 21, gy - 60, 3, 3);
  px(g, R, x - 14, gy - 44, 32, 3); px(g, D, x - 14, gy - 41, 32, 1); px(g, G, x + 1, gy - 40, 3, 4);
}
export function drawCheckpoint(g, x, gy, on) {
  px(g, '#e8e8f4', x, gy - 30, 2, 30); px(g, '#8a8aa8', x + 1, gy - 30, 1, 30);
  px(g, on ? '#ffd23f' : '#e63946', x + 2, gy - 30, 9, 10); px(g, on ? '#fff6b0' : '#ff8a8a', x + 3, gy - 29, 3, 2); px(g, '#1b1b2f', x + 2, gy - 31, 9, 1); px(g, '#1b1b2f', x + 2, gy - 20, 9, 1);
}
export function drawCastle(g, x, gy) {
  const wall = '#f1ead8', wall2 = '#cfc4a8', roof = '#2f3a66', roof2 = '#6c7bb8', stone = '#8d86a8', gold = '#ffd23f';
  px(g, stone, x - 6, gy - 14, 68, 14); px(g, '#a8a2c0', x - 6, gy - 14, 68, 2); px(g, '#6a6488', x - 2, gy - 6, 60, 1);
  px(g, wall, x + 2, gy - 28, 52, 14); px(g, wall2, x + 2, gy - 15, 52, 1);
  for (const dx of [10, 24, 38]) { px(g, '#3a3050', x + dx, gy - 24, 6, 6); }
  px(g, roof, x - 4, gy - 32, 64, 4); px(g, roof2, x - 4, gy - 32, 64, 1); px(g, roof, x - 7, gy - 34, 5, 2); px(g, roof, x + 58, gy - 34, 5, 2);
  px(g, wall, x + 10, gy - 44, 36, 12); px(g, wall2, x + 10, gy - 33, 36, 1);
  for (const dx of [16, 28, 38]) px(g, '#3a3050', x + dx, gy - 41, 4, 5);
  px(g, roof, x + 5, gy - 48, 46, 4); px(g, roof2, x + 5, gy - 48, 46, 1); px(g, roof, x + 2, gy - 50, 5, 2); px(g, roof, x + 49, gy - 50, 5, 2);
  px(g, wall, x + 18, gy - 58, 20, 10); px(g, '#3a3050', x + 25, gy - 55, 6, 5);
  px(g, roof, x + 13, gy - 62, 30, 4); px(g, roof2, x + 13, gy - 62, 30, 1); px(g, roof, x + 10, gy - 64, 5, 2); px(g, roof, x + 41, gy - 64, 5, 2);
  px(g, gold, x + 26, gy - 68, 4, 6); px(g, gold, x + 24, gy - 70, 2, 3); px(g, gold, x + 30, gy - 70, 2, 3);
  px(g, '#2a1a3a', x + 24, gy - 14, 8, 14);
}
function ell(g, col, cx, cy, hw, hh) {
  if (hw < 0 || hh < 0) return;
  for (let dy = -hh; dy <= hh; dy++) {
    const f = Math.sqrt(Math.max(0, 1 - (dy / (hh + 0.5)) ** 2)), w = Math.round(hw * f);
    px(g, col, cx - w, cy + dy, 2 * w + 1, 1);
  }
}
// a round gold coin that spins on its edge, with a rim, an embossed centre and an occasional sparkle
export function drawCoin(g, x, y, t) {
  const wv = Math.abs(Math.cos(t * 0.07 + x * 0.05)), hw = Math.round(wv * 6), hh = 7;
  ell(g, '#6b3f00', x, y, hw + 1, hh + 1);
  ell(g, '#d99a00', x, y, hw, hh);
  ell(g, '#ffcf2e', x, y, hw - 1, hh - 1);
  if (hw >= 3) { ell(g, '#e3a400', x, y, hw - 2, hh - 3); ell(g, '#ffe27a', x, y, hw - 3, hh - 4); px(g, '#d99a00', x, y - 2, 1, 5); }
  if (hw >= 2) px(g, '#fff9c4', x - hw + 1, y - hh + 2, 1, 3);
  const s = (t + Math.floor(x * 3)) % 110;
  if (s < 10) { const k = s < 5 ? 1 : 0; px(g, '#ffffff', x + 6, y - 9, 1, 3 + 2 * k); px(g, '#ffffff', x + 5 - k, y - 8, 3 + 2 * k, 1); }
}

// ---------- power-ups ----------
function dot(c, col, cx, cy, r) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) px(c, col, x, y, 1, 1);
}
const poly = (c, col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
function makeFlower() {
  const cv = mk(16, 18), c = cv.getContext('2d');
  px(c, '#2f9e44', 7, 10, 2, 8); px(c, '#69db7c', 7, 10, 1, 7);
  poly(c, '#2f9e44', [[7, 14], [2, 11], [3, 15]]); poly(c, '#51cf66', [[7, 13], [3, 12], [4, 14]]);
  poly(c, '#2f9e44', [[9, 15], [14, 12], [13, 16]]); poly(c, '#51cf66', [[9, 14], [13, 13], [12, 15]]);
  const P = [[8, 3], [3.5, 6], [12.5, 6], [5, 10], [11, 10]];
  for (const [x, y] of P) dot(c, '#c9184a', x, y, 3.1);
  for (const [x, y] of P) { dot(c, '#ff4d6d', x, y - 0.3, 2.5); dot(c, '#ff8fa3', x - 0.8, y - 1, 1.1); }
  dot(c, '#e67700', 8, 7, 3.2); dot(c, '#ffd23f', 8, 7, 2.6); dot(c, '#fff3bf', 7, 6, 1);
  px(c, '#e67700', 9, 8, 1, 1); px(c, '#e67700', 7, 8, 1, 1);
  return outlined(cv);
}
function makeFlowerWorn() {   // the flower Pip carries in front of him: compact, so his face stays visible
  const cv = mk(11, 15), c = cv.getContext('2d');
  px(c, '#2f9e44', 5, 8, 1, 7); px(c, '#69db7c', 5, 8, 1, 5);
  poly(c, '#2f9e44', [[5, 12], [1, 10], [2, 13]]); poly(c, '#2f9e44', [[6, 13], [10, 11], [9, 14]]);
  const P = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [5.5 + Math.cos(a) * 3, 5 + Math.sin(a) * 3]; });
  for (const [x, y] of P) dot(c, '#c9184a', x, y, 2.4);
  for (const [x, y] of P) { dot(c, '#ff4d6d', x, y - 0.2, 1.8); }
  dot(c, '#e67700', 5.5, 5, 2.3); dot(c, '#ffd23f', 5.5, 5, 1.8); px(c, '#fff3bf', 4, 4, 1, 1);
  return outlined(cv);
}
function makeStar() {
  const cv = mk(18, 18), c = cv.getContext('2d');
  const pts = r => Array.from({ length: 10 }, (_, i) => { const rr = i % 2 ? r * 0.46 : r, a = -Math.PI / 2 + i * Math.PI / 5; return [9 + Math.cos(a) * rr, 9.8 + Math.sin(a) * rr]; });
  poly(c, '#f08c00', pts(8.6)); poly(c, '#ffc107', pts(7.4)); poly(c, '#ffe066', pts(5.6));
  snapAlpha(cv);
  poly(c, 'rgba(255,255,255,.9)', [[9, 3.2], [10, 6], [8, 6]]);
  px(c, '#fff', 6, 4, 1, 2); px(c, '#fff3bf', 5, 8, 2, 1);
  px(c, '#2b1a02', 7, 9, 1, 3); px(c, '#2b1a02', 11, 9, 1, 3); px(c, '#fff', 7, 9, 1, 1); px(c, '#fff', 11, 9, 1, 1);
  px(c, '#ff7a8a', 5, 12, 2, 1); px(c, '#ff7a8a', 12, 12, 2, 1); px(c, '#b45309', 8, 13, 3, 1);
  return outlined(cv);
}
function makeShuriken(f) {
  const cv = mk(11, 11), c = cv.getContext('2d');
  c.save(); c.translate(5.5, 5.5); c.rotate(f * Math.PI / 4);
  c.fillStyle = '#e8eefc'; c.beginPath();
  c.moveTo(0, -5); c.lineTo(1.3, -1.3); c.lineTo(5, 0); c.lineTo(1.3, 1.3); c.lineTo(0, 5); c.lineTo(-1.3, 1.3); c.lineTo(-5, 0); c.lineTo(-1.3, -1.3); c.closePath(); c.fill();
  c.restore(); snapAlpha(cv);
  px(c, '#e63946', 4, 4, 3, 3); px(c, '#241326', 5, 5, 1, 1);
  return outlined(cv);
}
function makeSpring() {
  const cv = mk(14, 18), c = cv.getContext('2d');
  px(c, '#c92a2a', 2, 14, 10, 3); px(c, '#ff6b6b', 3, 14, 8, 1); px(c, '#862e2e', 2, 16, 10, 1);
  for (let i = 0; i < 4; i++) { const y = 4 + i * 3; px(c, '#495057', 2, y, 10, 2); px(c, '#ced4da', 3, y, 7, 1); px(c, '#f1f3f5', 3, y, 2, 1); px(c, '#868e96', 10, y, 2, 2); }
  px(c, '#c92a2a', 1, 1, 12, 3); px(c, '#ff6b6b', 2, 1, 10, 1); px(c, '#ffa8a8', 3, 1, 3, 1); px(c, '#862e2e', 1, 3, 12, 1);
  return outlined(cv);
}
function makeMagnet() {
  const cv = mk(16, 17), c = cv.getContext('2d');
  c.lineCap = 'butt';
  const u = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(3.5, 3); c.lineTo(3.5, 9); c.arc(8, 9, 4.5, Math.PI, 0, true); c.lineTo(12.5, 3); c.stroke(); };
  u(5, '#a61e1e'); u(3.6, '#e03131'); u(1.2, '#ff8787'); snapAlpha(cv);
  px(c, '#868e96', 1, 1, 5, 4); px(c, '#dee2e6', 1, 1, 5, 2); px(c, '#495057', 1, 4, 5, 1);
  px(c, '#868e96', 10, 1, 5, 4); px(c, '#dee2e6', 10, 1, 5, 2); px(c, '#495057', 10, 4, 5, 1);
  px(c, '#fff', 2, 1, 2, 1); px(c, '#fff', 11, 1, 2, 1);
  return outlined(cv);
}
function makeHourglass() {
  const cv = mk(14, 18), c = cv.getContext('2d');
  poly(c, 'rgba(165,216,255,.55)', [[3, 3], [11, 3], [11, 5], [8, 8.5], [8, 9.5], [11, 13], [11, 15], [3, 15], [3, 13], [6, 9.5], [6, 8.5], [3, 5]]);
  snapAlpha(cv);
  poly(c, '#ffd43b', [[4, 5], [10, 5], [8, 7.6], [6, 7.6]]);
  px(c, '#f59f00', 6.5, 8, 1, 3);
  poly(c, '#ffd43b', [[4, 14], [10, 14], [8.6, 11.4], [5.4, 11.4]]); px(c, '#f59f00', 4, 14, 6, 1);
  px(c, '#e8590c', 2, 1, 10, 2); px(c, '#ffa94d', 2, 1, 10, 1); px(c, '#e8590c', 2, 15, 10, 2); px(c, '#ffa94d', 2, 15, 10, 1);
  px(c, '#fff', 4, 4, 1, 2); px(c, '#fff', 4, 12, 1, 1);
  return outlined(cv);
}
function makeShield() {
  const cv = mk(16, 18), c = cv.getContext('2d');
  const body = (inset, col) => poly(c, col, [[2 + inset, 2 + inset], [14 - inset, 2 + inset], [14 - inset, 9], [11 - inset * 0.4, 13.5 - inset * 0.6], [8, 16.4 - inset], [5 + inset * 0.4, 13.5 - inset * 0.6], [2 + inset, 9]]);
  body(0, '#e67700'); body(0.9, '#ffd43b'); body(1.8, '#1864ab');
  poly(c, '#4dabf7', [[8, 3.8], [12.2, 3.8], [12.2, 9], [9.8, 12.6], [8, 14.2]]);
  snapAlpha(cv);
  poly(c, '#fff', Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 1.6 : 3.8, a = -Math.PI / 2 + i * Math.PI / 5; return [8 + Math.cos(a) * r, 8.6 + Math.sin(a) * r]; }));
  px(c, '#a5d8ff', 4, 4, 2, 1); px(c, '#fff', 4, 5, 1, 3);
  return outlined(cv);
}
function makeCarKey() {
  const cv = mk(18, 14), c = cv.getContext('2d');
  dot(c, '#e67700', 4.5, 6, 4.4); dot(c, '#ffd43b', 4.5, 6, 3.6); dot(c, '#1d1022', 4.5, 6, 1.6); dot(c, '#ffec99', 3, 4.5, 0.9);
  px(c, '#e67700', 8, 5, 8, 3); px(c, '#ffd43b', 8, 5, 8, 2); px(c, '#fff3bf', 9, 5, 4, 1);
  px(c, '#e67700', 12, 8, 2, 3); px(c, '#ffd43b', 12, 8, 1, 3); px(c, '#e67700', 15, 8, 2, 2); px(c, '#ffd43b', 15, 8, 1, 2);
  px(c, '#e03131', 1, 10, 6, 3); px(c, '#ff8787', 2, 10, 4, 1); px(c, '#fff', 3, 11, 2, 1);
  return outlined(cv);
}
function makeFartBox() {
  const cv = mk(18, 17), c = cv.getContext('2d');
  px(c, '#2b8a3e', 2, 6, 11, 9); px(c, '#51cf66', 2, 6, 11, 2); px(c, '#37b24d', 3, 8, 9, 6); px(c, '#8ce99a', 3, 6, 3, 1);
  px(c, '#ffd43b', 6, 6, 3, 9); px(c, '#fff3bf', 6, 6, 1, 9); px(c, '#f59f00', 8, 6, 1, 9);
  poly(c, '#ffd43b', [[7.5, 6], [3, 2], [3, 6]]); poly(c, '#ffd43b', [[7.5, 6], [12, 2], [12, 6]]); dot(c, '#f59f00', 7.5, 5.5, 1.4);
  dot(c, '#d8f5a2', 14, 6, 2.2); dot(c, '#b2f2bb', 16, 3.6, 1.6); dot(c, '#d8f5a2', 12.8, 2.8, 1.3);
  snapAlpha(cv);
  return outlined(cv);
}
function makeNinjaBuddy() {   // the pickup: a ninja piglet's face
  const cv = mk(16, 16), c = cv.getContext('2d');
  dot(c, '#2b2d42', 8, 8.5, 6.3); dot(c, '#ff9bb0', 8, 9, 5);
  px(c, '#2b2d42', 2, 4, 12, 3); px(c, '#e63946', 2, 6, 12, 2); px(c, '#ff6b6b', 3, 6, 6, 1);
  px(c, '#e63946', 13, 5, 3, 1); px(c, '#e63946', 14, 7, 2, 2); px(c, '#c92a2a', 14, 8, 2, 1);
  px(c, '#fff', 5, 9, 2, 2); px(c, '#fff', 9, 9, 2, 2); px(c, '#1d1022', 6, 10, 1, 1); px(c, '#1d1022', 10, 10, 1, 1);
  px(c, '#ff6b81', 6, 12, 4, 2); px(c, '#1d1022', 7, 12, 1, 1); px(c, '#1d1022', 9, 12, 1, 1);
  px(c, '#ffc9d6', 3, 9, 1, 2);
  return outlined(cv);
}
function makeBuddyWorn() {    // the little helper that floats beside Pip: smaller than the pickup so it stays a sidekick
  const cv = mk(12, 12), c = cv.getContext('2d');
  dot(c, '#2b2d42', 6, 6.5, 5); dot(c, '#ff9bb0', 6, 7, 3.7);
  px(c, '#2b2d42', 1, 3, 10, 2); px(c, '#e63946', 1, 4, 10, 2); px(c, '#ff6b6b', 2, 4, 4, 1);
  px(c, '#e63946', 10, 3, 2, 1); px(c, '#e63946', 11, 5, 1, 2);
  px(c, '#fff', 3, 7, 2, 2); px(c, '#fff', 7, 7, 2, 2); px(c, '#1d1022', 4, 8, 1, 1); px(c, '#1d1022', 8, 8, 1, 1);
  px(c, '#ff6b81', 5, 9, 2, 2);
  return outlined(cv);
}
function makeHammer() {       // the pickup: tilted so it reads as a hammer at a glance
  const cv = mk(18, 18), c = cv.getContext('2d');
  c.save(); c.translate(9, 9); c.rotate(-0.7);
  px(c, '#7f4f24', -1, -2, 3, 12); px(c, '#b07d4a', -1, -2, 1, 12); px(c, '#5c3a18', 1, 0, 1, 10); px(c, '#3b2410', -1, 8, 3, 2);
  px(c, '#495057', -6, -7, 13, 6); px(c, '#868e96', -6, -7, 13, 3); px(c, '#dee2e6', -5, -7, 8, 1); px(c, '#343a40', -6, -2, 13, 1);
  px(c, '#e8590c', -7, -7, 2, 6); px(c, '#e8590c', 6, -7, 2, 6); px(c, '#ff922b', -7, -7, 2, 2);
  c.restore(); snapAlpha(cv);
  return outlined(cv);
}
function makeHammerHeld() {   // what Pip holds: upright (the swing rotates it), same grip position as before
  const cv = mk(14, 16), c = cv.getContext('2d');
  px(c, '#7f4f24', 6, 5, 2, 9); px(c, '#b07d4a', 6, 5, 1, 9); px(c, '#5c3a18', 7, 6, 1, 8); px(c, '#e8590c', 6, 11, 2, 2);
  px(c, '#495057', 2, 1, 10, 5); px(c, '#868e96', 2, 1, 10, 3); px(c, '#dee2e6', 3, 1, 6, 1); px(c, '#343a40', 2, 5, 10, 1);
  px(c, '#e8590c', 1, 1, 2, 5); px(c, '#e8590c', 11, 1, 2, 5); px(c, '#ff922b', 1, 1, 2, 2);
  return outlined(cv);
}
// the piggy roadster (front = right). The body and the wheels are separate sprites so the wheels can spin.
function makeCarBody() {
  const cv = mk(30, 13), c = cv.getContext('2d');
  px(c, '#a61e1e', 1, 8, 28, 4); px(c, '#862e2e', 1, 11, 28, 1);                         // lower body + sill
  px(c, '#e03131', 1, 5, 28, 4); px(c, '#ff6b6b', 2, 5, 26, 1); px(c, '#c92a2a', 1, 8, 28, 1);   // side panel
  poly(c, '#e03131', [[19, 5], [20, 3], [27, 3], [29, 5], [29, 8], [19, 8]]); px(c, '#ff8787', 21, 3, 6, 1); px(c, '#ff6b6b', 20, 4, 8, 1);   // hood
  poly(c, '#e03131', [[1, 5], [2, 3], [7, 3], [8, 5], [8, 8], [1, 8]]); px(c, '#ff8787', 3, 3, 4, 1);                                        // trunk
  px(c, '#fff3bf', 3, 7, 24, 1); px(c, '#862e2e', 13, 5, 1, 5); px(c, '#862e2e', 8, 5, 1, 5); px(c, '#ced4da', 11, 6, 2, 1);                   // stripe, doors, handle
  poly(c, '#495057', [[17, 5], [19, 0], [21, 0], [21, 5]]); poly(c, '#a5d8ff', [[18, 4.6], [19.2, 1], [20.4, 1], [20.4, 4.6]]); px(c, '#e7f5ff', 19, 1, 1, 2);   // windshield
  px(c, '#dee2e6', 28, 8, 2, 4); px(c, '#868e96', 28, 11, 2, 1); px(c, '#fff', 28, 8, 1, 1);   // chrome bumpers
  px(c, '#dee2e6', 0, 8, 2, 4); px(c, '#868e96', 0, 11, 2, 1);
  dot(c, '#fff3bf', 27.5, 5.5, 1.5); px(c, '#ffe066', 27, 5, 2, 2); px(c, '#fff', 27, 5, 1, 1);   // headlight
  px(c, '#ff4d4d', 1, 5, 1, 2); px(c, '#ffa8a8', 1, 5, 1, 1);                                    // taillight
  px(c, '#343a40', 26, 8, 2, 2); px(c, '#868e96', 26, 8, 2, 1);                                  // grille
  px(c, '#868e96', 0, 10, 1, 1); px(c, '#fff', 4, 9, 4, 2); px(c, '#1c7ed6', 5, 10, 2, 1);       // exhaust, number plate
  dot(c, '#3b0b0b', 7.5, 11, 4.2); dot(c, '#3b0b0b', 21.5, 11, 4.2);                             // wheel arches
  return outlined(cv);
}
function makeCarWheel(f) {
  const cv = mk(8, 8), c = cv.getContext('2d');
  dot(c, '#1d1022', 4, 4, 3.9); dot(c, '#343a40', 4, 4, 3.3); dot(c, '#ced4da', 4, 4, 2); dot(c, '#868e96', 4, 4, 1);
  if (f) { px(c, '#495057', 3, 1, 2, 6); px(c, '#495057', 1, 3, 6, 2); }
  else { px(c, '#495057', 1, 1, 6, 1); px(c, '#495057', 1, 6, 6, 1); px(c, '#495057', 1, 1, 1, 6); px(c, '#495057', 6, 1, 1, 6); px(c, '#f1f3f5', 4, 3, 1, 2); }
  px(c, '#f1f3f5', 4, 4, 1, 1);
  return cv;
}
function makeCarIcon(body, wheel) {   // body + wheels in one picture (HUD icon)
  const cv = mk(body.width, body.height + 1), c = cv.getContext('2d');
  c.drawImage(body, 0, 0); c.drawImage(wheel, 4, 8); c.drawImage(wheel, 19, 8);
  return cv;
}

export function makeItems() {
  const carBody = makeCarBody(), carWheels = [makeCarWheel(0), makeCarWheel(1)];
  return {
    carBody, carWheels, car: makeCarIcon(carBody, carWheels[0]),
    flower: makeFlower(), flowerWorn: makeFlowerWorn(), star: makeStar(), shuriken: [makeShuriken(0), makeShuriken(1)], basket: makeBasket(),
    spring: makeSpring(), magnet: makeMagnet(), hourglass: makeHourglass(), shield: makeShield(),
    car_key: makeCarKey(), fart_box: makeFartBox(), ninja: makeNinjaBuddy(), buddy: makeBuddyWorn(), hammer: makeHammer(), hammerHeld: makeHammerHeld(),
  };
}

// glow colour per power-up
const GLOW = { flower: '#ff4d6d', star: '#ffd23f', magnet: '#ff6b6b', shield: '#4dabf7', hourglass: '#ffa94d', spring: '#ff8787', car_key: '#ffd43b', fart_box: '#69db7c', ninja: '#ff9bb0', hammer: '#ff922b' };
/** A power-up lying on the course: soft shadow (when it rests on something), pulsing halo, two orbiting sparks. x,y = sprite top-left. */
export function drawItemFx(g, im, x, y, kind, t, grounded = true) {
  const cx = x + im.width / 2, cy = y + im.height / 2, col = GLOW[kind] || '#ffffff';
  g.save();
  if (grounded) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx, y + im.height + 1, im.width * 0.42, 1.6, 0, 0, 6.3); g.fill(); }
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.09), r = im.width * 0.78 + pulse * 2.5;
  const gr = g.createRadialGradient(cx, cy, 1, cx, cy, r); gr.addColorStop(0, col + 'aa'); gr.addColorStop(0.6, col + '44'); gr.addColorStop(1, col + '00');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 6.3); g.fill();
  g.restore();
  g.drawImage(im, Math.round(x), Math.round(y));
  for (let i = 0; i < 2; i++) {
    const a = t * 0.07 + i * Math.PI, sx = Math.round(cx + Math.cos(a) * im.width * 0.62), sy = Math.round(cy + Math.sin(a) * im.height * 0.42);
    g.fillStyle = col; g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3); g.fillStyle = '#fff'; g.fillRect(sx, sy, 1, 1);
  }
}

// ---------- Pip on-screen power-up look (cached bits + layered compositing) ----------
export const POWER_WARN_TICKS = 120; // ~2 s at 60 Hz — blink cosmetic FX before timed powers end
export function powerFxVisible(ticks) {
  if (ticks == null || ticks <= 0) return true;
  if (ticks > POWER_WARN_TICKS) return true;
  return Math.floor(ticks / 6) % 2 === 1;
}

const _tintCv = mk(24, 26);
let _tintG = _tintCv.getContext('2d');
export function tintSprite(src, hue) {
  if (_tintCv.width !== src.width || _tintCv.height !== src.height) { _tintCv.width = src.width; _tintCv.height = src.height; _tintG = _tintCv.getContext('2d'); }
  _tintG.clearRect(0, 0, src.width, src.height); _tintG.globalCompositeOperation = 'source-over'; _tintG.drawImage(src, 0, 0);
  _tintG.globalCompositeOperation = 'source-atop'; _tintG.fillStyle = `hsla(${hue},100%,58%,.52)`; _tintG.fillRect(0, 0, src.width, src.height);
  _tintG.globalCompositeOperation = 'source-over';
  return _tintCv;
}

const springShoe = [null, null];
function getSpringShoe(stretch) {
  const k = stretch ? 1 : 0;
  if (springShoe[k]) return springShoe[k];
  const cv = mk(8, 10), c = cv.getContext('2d');
  // same look as the pickup: dark steel coils with a bright edge and a red pad (the coils stretch while Pip jumps)
  px(c, '#495057', 1, stretch ? 2 : 4, 6, 1); px(c, '#ced4da', 2, stretch ? 3 : 5, 4, 1);
  px(c, '#495057', 1, stretch ? 4 : 6, 6, 1); px(c, '#f1f3f5', 2, stretch ? 4 : 6, 2, 1);
  px(c, '#c92a2a', 1, stretch ? 6 : 7, 6, 2); px(c, '#ff6b6b', 2, stretch ? 6 : 7, 4, 1);
  if (stretch) { px(c, '#495057', 2, 1, 4, 1); px(c, '#ced4da', 3, 0, 2, 1); }
  springShoe[k] = outlined(cv);
  return springShoe[k];
}

function flipImg(ctx, img, x, y, flip) {
  if (!flip) { ctx.drawImage(img, x, y); return; }
  ctx.save(); ctx.translate(x + img.width, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore();
}

function drawStarTrail(g, cx, y, t) {
  for (let i = 0; i < 4; i++) {
    const ph = t * 0.22 + i * 1.6, bx = cx - 6 - i * 5 + Math.sin(ph) * 2, by = y - 8 - i * 3 + Math.cos(ph * 1.1) * 2;
    g.fillStyle = i % 2 ? '#fff6b0' : '#ffd23f';
    g.fillRect(Math.round(bx), Math.round(by), 2, 2);
    if (i === 0) { g.fillStyle = '#fff'; g.fillRect(Math.round(bx + 1), Math.round(by), 1, 1); }
  }
}

// the jetpack's gas: it streams out opposite to the thrust (down when climbing, up when diving, a little puff behind when hovering)
function drawFartTrail(g, cx, y, t, face, dir = 0) {
  const bx = cx - face * 4, by = dir > 0 ? y - 20 : y - 2, s = dir > 0 ? -1 : 1, n = dir === 0 ? 2 : 4;
  for (let i = 0; i < n; i++) {
    const k = ((t * 0.09 + i / n) % 1), ph = t * 0.18 + i;
    const ox = -face * (dir === 0 ? 3 + k * 7 : 2 + k * 3) + Math.sin(ph) * 1.5, oy = s * (dir === 0 ? 1 + k * 3 : 1 + k * 11) + Math.cos(ph * 0.9);
    ell(g, k < 0.5 ? 'rgba(130,201,30,.6)' : 'rgba(105,219,124,.35)', Math.round(bx + ox), Math.round(by + oy), Math.max(0, Math.round(3 - k * 2)), Math.max(0, Math.round(2 - k)));
  }
}

// the piggy roadster: Pip sits inside (the body is drawn over his legs), the wheels sit on the floor line (y + 1) and spin while driving
function drawCar(g, art, pig, cx, y, face, t, moving, lights, grounded) {
  const it = art.items, flip = face < 0;
  const bounce = grounded && moving ? Math.round(Math.sin(t * 0.6) * 0.6 + 0.2) : 0;   // tiny suspension jiggle
  g.save(); if (flip) { g.translate(cx, 0); g.scale(-1, 1); g.translate(-cx, 0); }
  if (moving) for (let i = 0; i < 3; i++) {   // exhaust puffs trailing behind
    const k = (t * 0.07 + i / 3) % 1;
    g.fillStyle = 'rgba(206,212,218,' + (0.5 * (1 - k)).toFixed(2) + ')'; g.beginPath(); g.arc(cx - 16 - k * 9, y - 3 - k * 3, 1 + k * 2.2, 0, 6.3); g.fill();
  }
  if (lights) {   // headlight beam from the nose
    const lx = cx + 16, ly = y - 9 + bounce, gr = g.createLinearGradient(lx, 0, lx + 38, 0);
    gr.addColorStop(0, 'rgba(255,246,176,.7)'); gr.addColorStop(1, 'rgba(255,246,176,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 38, ly - 11); g.lineTo(lx + 38, ly + 9); g.closePath(); g.fill();
  }
  if (grounded) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 2, 15, 1.6, 0, 0, 6.3); g.fill(); }
  const sc = 0.78, pw = pig.width * sc, ph = pig.height * sc;
  g.drawImage(pig, Math.round(cx - pw / 2 - 2), Math.round(y - 6 + bounce - ph), pw, ph);   // Pip, sitting low in the cockpit
  g.drawImage(it.carBody, Math.round(cx - 16), Math.round(y - 15 + bounce));
  const wh = it.carWheels[moving ? Math.floor(t / 2) % 2 : 0];
  g.drawImage(wh, cx - 12, y - 7); g.drawImage(wh, cx + 3, y - 7);
  g.restore();
}

function drawMagnetAura(g, cx, y, t, face) {
  // a horseshoe magnet floating at Pip's side (red body, steel poles) and field rings that contract toward him: it is pulling coins in
  const hx = cx - face * 8, hy = y - 14 + Math.round(Math.sin(t * 0.12));
  g.fillStyle = '#1d1022'; g.fillRect(hx - 4, hy - 1, 8, 9);
  g.fillStyle = '#e03131'; g.fillRect(hx - 3, hy + 2, 2, 5); g.fillRect(hx + 1, hy + 2, 2, 5); g.fillRect(hx - 2, hy + 5, 4, 2);
  g.fillStyle = '#ff8787'; g.fillRect(hx - 3, hy + 2, 1, 4);
  g.fillStyle = '#dee2e6'; g.fillRect(hx - 3, hy, 2, 2); g.fillRect(hx + 1, hy, 2, 2); g.fillStyle = '#868e96'; g.fillRect(hx - 3, hy + 1, 2, 1); g.fillRect(hx + 1, hy + 1, 2, 1);
  g.save(); g.lineWidth = 1; g.setLineDash([3, 3]);
  for (let i = 0; i < 2; i++) {
    const k = (t * 0.035 + i * 0.5) % 1, r = 26 - k * 16;
    g.strokeStyle = 'rgba(255,107,107,' + (0.1 + 0.4 * k).toFixed(2) + ')';
    g.beginPath(); g.ellipse(cx, y - 10, r, r * 0.8, 0, 0, 6.3); g.stroke();
  }
  g.restore();
  for (let i = 0; i < 3; i++) {
    const a = t * 0.15 + i * 2.1, r = 10 + i * 3;
    const sx = cx + Math.cos(a) * r * 0.35, sy = y - 10 + Math.sin(a) * r * 0.25;
    g.fillStyle = i % 2 ? '#ffd43b' : '#fff3bf'; g.fillRect(Math.round(sx), Math.round(sy), 1, 1);
  }
}

function drawShieldBubble(g, cx, y, t) {
  const wob = Math.sin(t * 0.11) * 0.5;
  g.save(); g.strokeStyle = 'rgba(77,171,247,.7)'; g.fillStyle = 'rgba(116,192,252,.14)'; g.lineWidth = 1;
  g.beginPath(); g.ellipse(cx, y - 10 + wob, 13, 15, 0, 0, 6.3); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(cx - 4, y - 14, 3, 5, -0.4, 0, 6.3); g.stroke();
  const a = t * 0.06, gx = Math.round(cx + Math.cos(a) * 13), gy = Math.round(y - 10 + wob + Math.sin(a) * 15);   // a glint running around the rim
  g.fillStyle = '#fff'; g.fillRect(gx, gy, 1, 1); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(gx - 1, gy, 3, 1); g.fillRect(gx, gy - 1, 1, 3);
  g.restore();
}

function drawFlowerWear(g, art, cx, y, face) {
  const im = art.items.flowerWorn;
  flipImg(g, im, Math.round(cx + face * 3 - im.width / 2), y - im.height + 3, face < 0);
}

function drawHardHat(g, cx, y, face) {
  const hx = cx + face;
  g.fillStyle = '#fab005'; g.fillRect(hx - 5, y - 21, 10, 2); g.fillRect(hx - 4, y - 23, 8, 2);
  g.fillStyle = '#ffe066'; g.fillRect(hx - 3, y - 22, 3, 1);
  g.fillStyle = '#241326'; g.fillRect(hx - 6, y - 19, 12, 1);
}

function drawCheekPuffs(g, cx, y, face) {
  const cy = y - 10;
  g.fillStyle = '#ff7aa6'; g.fillRect(cx - face * 7 - 2, cy, 3, 2); g.fillRect(cx + face * 5 - 1, cy, 3, 2);
  g.fillStyle = '#ffb8cc'; g.fillRect(cx - face * 7 - 1, cy + 1, 2, 1); g.fillRect(cx + face * 5, cy + 1, 2, 1);
}

function drawHourglassFlash(g, cx, y, flash) {
  if (flash <= 0) return;
  const a = Math.min(1, flash / 30) * 0.45;
  g.save(); g.globalAlpha = a; g.fillStyle = '#ffe066';
  g.fillRect(cx - 14, y - 24, 28, 26); g.globalAlpha = a * 0.65; g.fillStyle = '#fab005';
  g.fillRect(cx - 6, y - 18, 12, 14); g.restore();
}

/** Draw Pip with active power-up cosmetics. World coords, y = sprite foot line. */
export function drawPipComposite(g, art, frame, o) {
  const { cx, y, face, t, onGround, vy, star, flower, springT, magnetT, shield, ninjaT, carT, carLights,
    fartT, hammerT, hammerSwing, hourglassFlash } = o;
  const jetDir = o.jetDir || 0;
  const flip = face < 0;
  const starOn = star > 0 && powerFxVisible(star);
  const springOn = springT > 0 && powerFxVisible(springT);
  const magOn = magnetT > 0 && powerFxVisible(magnetT);
  const fartOn = fartT > 0 && powerFxVisible(fartT);
  const hammerOn = hammerT > 0 && powerFxVisible(hammerT);
  const carOn = carT > 0 && powerFxVisible(carT);
  const ninjaOn = ninjaT > 0 && powerFxVisible(ninjaT);

  if (starOn) drawStarTrail(g, cx, y, t);
  if (fartOn) drawFartTrail(g, cx, y, t, face, jetDir);
  drawHourglassFlash(g, cx, y, hourglassFlash || 0);
  if (magOn) drawMagnetAura(g, cx, y, t, face);
  if (shield && powerFxVisible(null)) drawShieldBubble(g, cx, y, t);

  const buddyDx = Math.round(Math.sin(t * 0.09) * 2) - face * (9 + Math.round(Math.cos(t * 0.07) * 2));
  const buddyY = y - 16 + Math.round(Math.sin(t * 0.13 + 1) * 1.5);
  if (ninjaOn && buddyDx * face > 0) {
    const nb = art.items.buddy;
    flipImg(g, nb, Math.round(cx + buddyDx - nb.width / 2), buddyY, flip);
  }

  let body = frame;
  if (starOn) {
    const hue = (40 + (t * 9) % 280);
    body = tintSprite(frame, hue);
  }

  if (carOn) {
    drawCar(g, art, body, cx, y, face, t, Math.abs(o.vx || 0) > 0.3 && onGround, carLights, onGround);
  } else {
    g.save();
    const fartTilt = fartOn ? face * (jetDir < 0 ? -0.13 : jetDir > 0 ? 0.1 : -0.04) : 0;   // leans into the climb / dive
    if (fartTilt) { g.translate(cx, y); g.rotate(fartTilt); g.translate(-cx, -y); }
    flipImg(g, body, Math.round(cx - frame.width / 2), y - frame.height + 1, flip);
    if (fartOn && jetDir !== 0) drawCheekPuffs(g, cx, y, face);
    g.restore();
  }

  if (springOn) {
    const stretch = !onGround && vy < -0.5;
    const sh = getSpringShoe(stretch);
    const lx = cx - 4, rx = cx + 2, fy = y;
    flipImg(g, sh, Math.round(flip ? rx : lx), fy - 3, flip);
    flipImg(g, sh, Math.round(flip ? lx : rx), fy - 3, flip);
  }

  if (flower) {
    drawFlowerWear(g, art, cx, y, face);
    const sh = art.items.shuriken[Math.floor(t / 3) % 2];
    const sx = cx + face * 13, sy = y - 19 + Math.round(Math.sin(t * 0.1));   // hovers out in front, ready to throw
    g.save(); if (flip) { g.translate(sx + sh.width, sy); g.scale(-1, 1); g.drawImage(sh, 0, 0); } else g.drawImage(sh, Math.round(sx - sh.width / 2), sy);
    g.restore();
  }

  if (hammerOn) {
    drawHardHat(g, cx, y, face);
    const hm = art.items.hammerHeld;
    const swing = hammerSwing > 0 ? Math.sin((18 - hammerSwing) / 18 * Math.PI) * 0.85 : 0;
    const hx = cx + face * 6, hy = y - 12;
    g.save(); g.translate(hx, hy); if (flip) g.scale(-1, 1); g.rotate(face * (0.5 + swing));
    g.drawImage(hm, -hm.width + 2, -hm.height + 4); g.restore();
  }

  if (ninjaOn && buddyDx * face <= 0) {
    const nb = art.items.buddy;
    flipImg(g, nb, Math.round(cx + buddyDx - nb.width / 2), buddyY, flip);
  }
}

// ---------- lava ----------
// a strip of animated lava (world pixel coordinates)
export function drawLava(g, x, y, w, h, t) {
  g.fillStyle = '#b8280a'; g.fillRect(x, y, w, h);
  g.fillStyle = '#ff6a1a'; g.fillRect(x, y + 3, w, Math.max(0, h - 3));
  for (let i = 0; i < w; i += 4) { const k = Math.sin((x + i) * 0.35 + t * 0.08); px(g, '#ffb703', x + i, y + 2 + Math.round(k * 1.5), 3, 1); }
  px(g, '#fff3a8', x + (((t >> 3) * 5 + x) % Math.max(1, w)), y + 6, 2, 1);
}

// ---------- Lava Realm enemies ----------
const rows = (c, col, list) => { for (const [y, x, w] of list) px(c, col, x, y, w, 1); };
function makeEmber(frame) { // a walking fire imp
  const cv = mk(16, 16), c = cv.getContext('2d'), t = frame;
  const F1 = '#ff6b00', F2 = '#ffb703', RED = '#c1121f', DARK = '#241326';
  px(c, F1, 3, 2 + t, 2, 4); px(c, F1, 7, 0, 2, 5 - t); px(c, F1, 11, 2 + t, 2, 4);
  px(c, F2, 3, 4 + t, 1, 2); px(c, F2, 7, 2, 1, 3); px(c, F2, 11, 4 + t, 1, 2);
  rows(c, RED, [[5, 3, 10], [6, 2, 12], [7, 2, 12], [8, 2, 12], [9, 2, 12], [10, 2, 12], [11, 3, 10], [12, 3, 10]]);
  rows(c, F1, [[6, 3, 10], [7, 3, 10], [8, 3, 10], [9, 3, 10], [10, 3, 10], [11, 4, 8]]);
  rows(c, F2, [[8, 4, 8], [9, 4, 8], [10, 5, 6]]);
  px(c, '#fff', 4, 6, 3, 3); px(c, '#fff', 9, 6, 3, 3); px(c, DARK, 6, 7, 1, 2); px(c, DARK, 9, 7, 1, 2);
  px(c, DARK, 4, 5, 3, 1); px(c, DARK, 9, 5, 3, 1);
  px(c, DARK, 5, 10, 6, 1); px(c, '#fff', 6, 10, 1, 1); px(c, '#fff', 9, 10, 1, 1);
  if (frame === 0) { px(c, RED, 3, 13, 3, 2); px(c, RED, 10, 13, 3, 2); } else { px(c, RED, 5, 13, 3, 2); px(c, RED, 8, 13, 3, 2); }
  return outlined(cv);
}
function makeSlime(frame) { // a magma blob that hops
  const cv = mk(16, 14), c = cv.getContext('2d'), h = frame ? 8 : 10, y0 = 14 - h;
  const B = '#e8452a', L = '#ff9a3c', D = '#6a1810', DARK = '#241326';
  for (let r = 0; r < h; r++) { const w = r < 3 ? 6 + r * 3 : 14, x = Math.round((16 - w) / 2); px(c, B, x, y0 + r, w, 1); }
  px(c, L, 4, y0 + 1, 3, 1); px(c, L, 3, y0 + 2, 2, 1); px(c, L, 9, y0 + 3, 2, 1);
  for (const [x, y] of [[6, 0], [11, 1], [2, 4], [13, 5], [8, 6]]) if (y < h - 1) px(c, D, x, y0 + y, 2, 1);
  px(c, '#fff', 4, y0 + 3, 3, 3); px(c, '#fff', 9, y0 + 3, 3, 3); px(c, DARK, 4, y0 + 4, 2, 2); px(c, DARK, 9, y0 + 4, 2, 2);
  px(c, DARK, 4, y0 + 2, 3, 1); px(c, DARK, 9, y0 + 2, 3, 1);
  px(c, DARK, 6, y0 + h - 2, 4, 1);
  return outlined(cv);
}
function makeSkull(frame) { // a floating flaming skull
  const cv = mk(16, 15), c = cv.getContext('2d'), t = frame;
  const BONE = '#eef2ff', BONE2 = '#b8c0dc', DARK = '#241326', FL = '#6fe3ff', FL2 = '#b8f4ff';
  px(c, FL, 3, 1 + t, 2, 3); px(c, FL, 7, 0, 2, 3 + t); px(c, FL, 11, 1 + t, 2, 3); px(c, FL2, 7, 1, 1, 2);
  rows(c, BONE, [[3, 4, 8], [4, 3, 10], [5, 2, 12], [6, 2, 12], [7, 2, 12], [8, 3, 10], [9, 4, 8]]);
  px(c, BONE2, 4, 9, 8, 1);
  px(c, DARK, 4, 6, 3, 3); px(c, DARK, 9, 6, 3, 3); px(c, '#ff4d2e', 5, 7, 1, 1); px(c, '#ff4d2e', 10, 7, 1, 1);
  px(c, DARK, 7, 8, 2, 1);
  rows(c, BONE, [[10, 5, 6], [11, 5, 6]]); px(c, DARK, 6, 10, 1, 2); px(c, DARK, 8, 10, 1, 2); px(c, DARK, 10, 10, 1, 2);
  return outlined(cv);
}
function makePodo(frame) { // a fire bubble that leaps out of the lava
  const cv = mk(11, 14), c = cv.getContext('2d'), t = frame;
  px(c, '#ff6b00', 4, 0 + t, 3, 3); px(c, '#ffb703', 5, 1 + t, 1, 2);
  rows(c, '#ff6b00', [[3, 3, 5], [4, 2, 7], [5, 1, 9], [6, 1, 9], [7, 1, 9], [8, 1, 9], [9, 2, 7], [10, 3, 5], [11, 4, 3]]);
  rows(c, '#ffb703', [[5, 3, 5], [6, 3, 5], [7, 3, 5], [8, 3, 5], [9, 4, 3]]);
  px(c, '#fff3a8', 4, 6, 3, 2);
  px(c, '#241326', 3, 6, 1, 2); px(c, '#241326', 7, 6, 1, 2); px(c, '#241326', 3, 5, 2, 1); px(c, '#241326', 6, 5, 2, 1);
  return outlined(cv);
}

// ---------- bosses (32x32, facing left) ----------
export function makeChicken(frame) { // the Fire Chicken. frame 2 = beak open, breathing fire
  const cv = mk(32, 32), c = cv.getContext('2d');
  const W = '#f7f3ea', W2 = '#d8d0bc', RED = '#e63946', RED2 = '#9a1a24', OR = '#ffb703', OR2 = '#e07a00', DARK = '#241326';
  const b = frame === 1 ? 1 : 0;
  px(c, RED, 26, 8 + b, 5, 3); px(c, '#ff6b00', 27, 11 + b, 5, 3); px(c, '#ffd23f', 26, 14 + b, 5, 3);
  ell(c, W2, 17, 21 + b, 11, 9); ell(c, W, 16, 19 + b, 10, 8);
  ell(c, W2, 21, 20 + b, 5, 4); px(c, '#bdb49c', 18, 23 + b, 7, 1);
  ell(c, W, 9, 11 + b, 7, 7);
  px(c, RED, 6, 2 + b, 3, 3); px(c, RED, 9, 1 + b, 3, 4); px(c, RED, 12, 3 + b, 2, 2); px(c, RED2, 6, 5 + b, 8, 1);
  px(c, RED, 5, 16 + b, 3, 4); px(c, RED2, 5, 19 + b, 3, 1);
  if (frame === 2) {
    px(c, OR, 0, 9, 5, 2); px(c, OR2, 0, 10, 5, 1); px(c, OR, 0, 13, 5, 2); px(c, OR2, 0, 14, 5, 1);
    px(c, '#ff6b00', 1, 11, 4, 2); px(c, '#ffd23f', 2, 11, 2, 1);
  } else { px(c, OR, 0, 11 + b, 5, 3); px(c, OR2, 0, 13 + b, 5, 1); px(c, DARK, 0, 11 + b, 5, 1); }
  px(c, '#fff', 8, 8 + b, 3, 3); px(c, DARK, 8, 9 + b, 2, 2);
  px(c, DARK, 11, 6 + b, 2, 1); px(c, DARK, 9, 7 + b, 2, 1); px(c, DARK, 7, 8 + b, 2, 1);
  px(c, OR, 13, 28, 2, 3); px(c, OR, 20, 28, 2, 3); px(c, OR, 11, 31, 5, 1); px(c, OR, 18, 31, 5, 1);
  return outlined(cv);
}
export function makeFried(frame) { // the Crispy Fried Chicken. frame 2 = arm up, mouth open (throwing)
  const cv = mk(32, 32), c = cv.getContext('2d');
  const G1 = '#d98324', G2 = '#a85a12', G3 = '#f2b84b', DARK = '#241326', BONE = '#f7f3ea', BONE2 = '#d8d0bc';
  const b = frame === 1 ? 1 : 0;
  px(c, BONE, 24, 24 + b, 5, 3); px(c, BONE2, 24, 26 + b, 5, 1); px(c, BONE, 28, 22 + b, 3, 3); px(c, BONE, 28, 27 + b, 3, 3);
  ell(c, G2, 15, 17 + b, 14, 12); ell(c, G1, 15, 16 + b, 13, 11); ell(c, G3, 12, 11 + b, 7, 4);
  for (const [x, y, col] of [[5, 14, G3], [9, 22, G2], [14, 24, G3], [20, 12, G2], [23, 17, G3], [19, 22, G2], [4, 19, G2], [22, 9, G3], [16, 6, G2], [26, 14, G2]]) px(c, col, x, y + b, 2, 2);
  px(c, '#fff', 6, 10 + b, 4, 4); px(c, '#fff', 13, 10 + b, 4, 4); px(c, DARK, 6, 11 + b, 2, 2); px(c, DARK, 13, 11 + b, 2, 2);
  px(c, DARK, 5, 8 + b, 5, 1); px(c, DARK, 4, 9 + b, 2, 1); px(c, DARK, 12, 8 + b, 5, 1); px(c, DARK, 11, 9 + b, 2, 1);
  if (frame === 2) { px(c, DARK, 6, 17 + b, 12, 5); px(c, '#fff', 7, 17 + b, 2, 2); px(c, '#fff', 11, 17 + b, 2, 2); px(c, '#fff', 15, 17 + b, 2, 2); px(c, '#ff6a6a', 9, 20 + b, 6, 2); }
  else { px(c, DARK, 6, 18 + b, 12, 2); px(c, '#fff', 8, 18 + b, 2, 1); px(c, '#fff', 12, 19 + b, 2, 1); px(c, '#fff', 15, 18 + b, 2, 1); }
  if (frame === 2) { px(c, G2, 0, 4, 5, 4); px(c, G1, 1, 5, 3, 2); } else { px(c, G2, 0, 15, 4, 4); px(c, G1, 1, 16, 2, 2); }
  px(c, 'rgba(255,255,255,.7)', 8 + b, 1, 1, 3); px(c, 'rgba(255,255,255,.7)', 17, 0 + b, 1, 3);
  return outlined(cv);
}

// ---------- boss projectiles + eggs ----------
function makeFireball(frame) { // moves to the left, tail on the right
  const cv = mk(14, 12), c = cv.getContext('2d'), f = frame;
  px(c, '#ff6b00', 7, 4 + f, 6, 2); px(c, '#ffb703', 7, 5 + f, 4, 1); px(c, '#ff6b00', 9, 7 - f, 5, 2);
  ell(c, '#ff6b00', 5, 6, 5, 5); ell(c, '#ffb703', 5, 6, 3, 3); px(c, '#fff3a8', 3, 5, 2, 2);
  return outlined(cv);
}
function makePotato(frame) { // a hot potato, glowing cracks and steam
  const cv = mk(14, 14), c = cv.getContext('2d'), f = frame;
  ell(c, '#6b4423', 7, 8, 6, 5); ell(c, '#b97a3c', 7, 8, 5, 4); px(c, '#d99a58', 4, 6, 2, 1);
  px(c, '#8a5524', 9, 9, 2, 1); px(c, '#8a5524', 4, 10, 2, 1);
  px(c, '#ff4d2e', 5 + f, 7, 1, 3); px(c, '#ffb703', 5 + f, 7, 1, 1); px(c, '#ff4d2e', 8 - f, 8, 1, 2);
  px(c, '#ffffff', 4, 1 + f, 1, 2); px(c, '#ffffff', 8, 0 + f, 1, 2); px(c, '#d0d0d0', 6, 2 - f, 1, 2);
  return outlined(cv);
}
function makeEgg() {
  const cv = mk(8, 10), c = cv.getContext('2d');
  ell(c, '#fffaf0', 4, 5, 3, 4); px(c, '#ffe9c4', 3, 7, 3, 1); px(c, '#e0c8a0', 2, 4, 1, 1); px(c, '#e0c8a0', 5, 6, 1, 1);
  return outlined(cv);
}
function makeBasket() { // a nest of eggs to pick up
  const cv = mk(16, 14), c = cv.getContext('2d');
  ell(c, '#7a5014', 8, 10, 7, 3); ell(c, '#c8963e', 8, 9, 7, 3);
  for (const [x, y] of [[3, 9], [7, 9], [11, 9], [5, 11], [9, 11]]) px(c, '#8a5a14', x, y, 3, 1);
  for (const [x, y] of [[4, 4], [8, 3], [11, 5]]) { ell(c, '#fffaf0', x, y + 1, 2, 3); px(c, '#e0c8a0', x - 1, y + 1, 1, 1); }
  return outlined(cv);
}

// ---------- World 3: Sky Kingdom enemies (facing left) ----------
function makePuff(frame) { // a grumpy storm cloud on little feet
  const cv = mk(15, 14), c = cv.getContext('2d'), t = frame;
  const B = '#9aa3c4', L = '#d3d9ee', D = '#5d668c', DARK = '#241326';
  rows(c, B, [[2, 4, 7], [3, 2, 11], [4, 1, 13], [5, 1, 13], [6, 1, 13], [7, 1, 13], [8, 2, 11], [9, 3, 9]]);
  px(c, B, 3, 1 + t, 3, 2); px(c, B, 8, 0, 4, 3);
  rows(c, L, [[3, 4, 4], [4, 3, 4], [5, 2, 3]]); px(c, L, 9, 1, 2, 1);
  rows(c, D, [[8, 2, 11], [9, 3, 9]]);
  px(c, '#fff', 3, 5, 3, 3); px(c, '#fff', 8, 5, 3, 3); px(c, DARK, 4, 6, 2, 2); px(c, DARK, 8, 6, 2, 2);
  px(c, DARK, 3, 4, 2, 1); px(c, DARK, 5, 5, 1, 1); px(c, DARK, 9, 4, 2, 1); px(c, DARK, 8, 5, 1, 1);   // angry brows
  px(c, DARK, 5, 9, 4, 1);
  px(c, '#ffe066', 6, 10, 2, 1); px(c, '#ffe066', 7, 11, 1, 1);   // a little bolt dripping from the belly
  if (t === 0) { px(c, D, 3, 11, 3, 2); px(c, D, 9, 11, 3, 2); } else { px(c, D, 5, 11, 3, 2); px(c, D, 8, 11, 3, 2); }
  return outlined(cv);
}
function makeHawk(frame) { // a storm hawk, wings flapping
  const cv = mk(17, 13), c = cv.getContext('2d');
  const B = '#4f6bb0', L = '#7f98d8', D = '#2b3a70', BEAK = '#ffb703', DARK = '#241326';
  if (frame === 0) rows(c, L, [[4, 8, 5], [3, 9, 5], [2, 10, 5], [1, 11, 4], [0, 12, 3]]);
  else rows(c, L, [[8, 8, 6], [9, 9, 6], [10, 10, 5], [11, 11, 4], [12, 12, 3]]);
  rows(c, B, [[5, 4, 9], [6, 3, 11], [7, 3, 10], [8, 4, 8]]);
  rows(c, '#e6ecff', [[7, 5, 6], [8, 5, 5]]);
  rows(c, D, [[5, 13, 4], [6, 13, 4]]);   // tail
  rows(c, B, [[3, 2, 5], [4, 1, 6], [5, 1, 4], [6, 1, 3]]);   // head
  px(c, BEAK, 0, 5, 2, 2); px(c, '#e07a00', 0, 6, 2, 1);
  px(c, '#fff', 3, 4, 2, 2); px(c, DARK, 3, 5, 1, 1); px(c, DARK, 2, 3, 3, 1);
  return outlined(cv);
}
function makeZap(frame) { // a crackling spark ball (cannot be stomped)
  const cv = mk(14, 14), c = cv.getContext('2d');
  c.save(); c.translate(7, 7); c.rotate(frame * 0.4);
  c.fillStyle = '#ffe066'; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 3.4 : 7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fill(); c.restore();
  snapAlpha(cv);
  px(c, '#ff9f1c', 4, 4, 6, 6); px(c, '#fff6b0', 5, 5, 4, 4); px(c, '#ffffff', 6, 6, 2, 2);
  return outlined(cv);
}

// ---------- World 3 boss: the Thunderbird (32x32, facing left). frame 2 = wings up, beak open, crackling ----------
export function makeStorm(frame) {
  const cv = mk(32, 32), c = cv.getContext('2d');
  const B = '#3d4a8a', B2 = '#2a3466', L = '#7a8fe0', W = '#eef1ff', W2 = '#c4cdf0', OR = '#ffb703', OR2 = '#e07a00', Y = '#ffe066', DARK = '#241326';
  const b = frame === 1 ? 1 : 0;
  px(c, B2, 25, 14 + b, 6, 3); px(c, B, 26, 17 + b, 6, 3); px(c, L, 26, 11 + b, 5, 3); px(c, Y, 29, 11 + b, 3, 1); px(c, Y, 30, 14 + b, 2, 1);   // tail feathers
  ell(c, B2, 17, 21 + b, 11, 9); ell(c, B, 16, 19 + b, 10, 8);
  ell(c, W2, 13, 23 + b, 6, 5); ell(c, W, 12, 22 + b, 5, 4);
  if (frame === 2) {   // wings up and crackling
    poly(c, L, [[14, 14], [17, 2], [24, 0], [28, 12], [22, 18]]); poly(c, B, [[16, 14], [19, 5], [23, 4], [25, 13]]);
    px(c, Y, 20, 0, 2, 3); px(c, '#fff', 21, 1, 1, 2); px(c, Y, 27, 4, 2, 2); px(c, Y, 14, 2, 2, 2);
  } else {
    ell(c, L, 20, 19 + b, 6, 5); ell(c, B, 21, 20 + b, 5, 4); px(c, B2, 17, 22 + b, 9, 1); px(c, W2, 16, 18 + b, 3, 1);
  }
  ell(c, B, 9, 11 + b, 7, 7);
  poly(c, Y, [[8, 0 + b], [12, 0 + b], [10, 4 + b], [13, 4 + b], [6, 10 + b], [8, 5 + b], [5, 5 + b]]);   // lightning crest
  px(c, '#fff', 9, 1 + b, 1, 2);
  if (frame === 2) { px(c, OR, 0, 9, 5, 2); px(c, OR2, 0, 10, 5, 1); px(c, OR, 0, 13, 5, 2); px(c, OR2, 0, 14, 5, 1); px(c, Y, 1, 11, 4, 2); px(c, '#fff', 2, 11, 2, 1); }
  else { px(c, OR, 0, 11 + b, 6, 3); px(c, OR2, 0, 13 + b, 6, 1); px(c, DARK, 0, 11 + b, 6, 1); px(c, OR2, 0, 14 + b, 2, 2); }
  px(c, '#fff', 8, 8 + b, 3, 3); px(c, DARK, 8, 9 + b, 2, 2);
  px(c, DARK, 11, 6 + b, 2, 1); px(c, DARK, 9, 7 + b, 2, 1); px(c, DARK, 7, 8 + b, 2, 1);   // angry brow
  px(c, OR, 13, 28, 2, 3); px(c, OR, 20, 28, 2, 3); px(c, OR, 11, 31, 5, 1); px(c, OR, 18, 31, 5, 1);
  return outlined(cv);
}
function makeFeather() { // a stiff storm feather, pointing left (it is thrown to the left)
  const cv = mk(14, 7), c = cv.getContext('2d');
  poly(c, '#ffe066', [[0, 3], [4, 0], [13, 2], [13, 4], [4, 6]]); px(c, '#fff6b0', 3, 2, 8, 1); px(c, '#ff9f1c', 4, 3, 9, 1); px(c, '#fff', 1, 3, 2, 1);
  return outlined(cv);
}
function makeOrb() { // a ball of lightning (what a bolt turns into when it is thrown back)
  const cv = mk(10, 10), c = cv.getContext('2d');
  ell(c, '#ffb703', 5, 5, 4, 4); ell(c, '#ffe066', 5, 5, 3, 3); px(c, '#ffffff', 4, 4, 2, 2);
  px(c, '#ffe066', 0, 4, 2, 1); px(c, '#ffe066', 8, 5, 2, 1); px(c, '#ffe066', 4, 0, 1, 2); px(c, '#ffe066', 5, 8, 1, 2);
  return outlined(cv);
}
// the Thunderbird's lightning strike: a warning ring on the floor, then a bolt from the sky (x = centre, gy = floor y)
export function drawStormBolt(g, x, gy, t, warn, strike) {
  if (t < warn) {
    const k = t / warn, blink = Math.floor(t / 4) % 2;
    g.globalAlpha = 0.25 + 0.35 * k;
    px(g, '#ffe066', x - 1, 0, 2, gy);   // a faint beam from the clouds
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) px(g, blink ? '#ffffff' : '#ffe066', x - 9 + i * 2 + Math.round(k * 3), gy - 1 - i, 18 - i * 4 - Math.round(k * 6), 1);
    px(g, '#ff4d6d', x - 1, gy - 14 - blink * 2, 2, 5); px(g, '#ff4d6d', x - 1, gy - 7 - blink * 2, 2, 2);   // a "!" above the spot
    return;
  }
  const k = (t - warn) / strike;
  g.globalAlpha = 0.28 * (1 - k); px(g, '#fff6b0', x - 8, 0, 16, gy); g.globalAlpha = 1;
  boltShape(g, x, 0, gy, '#ffe066', 5); boltShape(g, x + 1, 0, gy, '#ffffff', 2);
  px(g, '#ffe066', x - 12, gy - 3, 24, 3); px(g, '#fff', x - 6, gy - 3, 12, 2);
}
