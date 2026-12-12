// Tiny zero-dependency static server for Numja.
// Browsers refuse to load ES modules from file://, so the game must be served over http.
//   npm start                 -> http://localhost:3000
//   PORT=8080 npm start       -> custom port (PowerShell: $env:PORT=8080; npm start)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};
// only the game itself is served (not server.mjs, package.json, README, ...)
const PUBLIC = /^\/(index\.html|client\.js|art\.js|i18n\.js|levels\.js|chunks\.js|quiz\.js|parent\.js|style\.css|sw\.js|manifest\.webmanifest|kits\/.+|assets\/.+)?$/;

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/') path = '/index.html';
    const file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT) || !PUBLIC.test(path)) { res.writeHead(404).end('Not found'); return; }
    if (!(await stat(file)).isFile()) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(await readFile(file));
  } catch { res.writeHead(404).end('Not found'); }
}).listen(PORT, '0.0.0.0', () => {
  console.log(`\n  Numja is running:\n\n    This computer:  http://localhost:${PORT}`);
  for (const list of Object.values(networkInterfaces()))
    for (const i of list || []) if (i.family === 'IPv4' && !i.internal) console.log(`    Same Wi-Fi:     http://${i.address}:${PORT}   (phones / tablets)`);
  console.log('\n  Press Ctrl+C to stop.\n');
});
