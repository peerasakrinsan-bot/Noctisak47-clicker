import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const vite = read('vite.config.js');
const sw = read('public/sw.js');
const postbuild = read('scripts/postbuild-sw.js');
const html = read('index.html');
const updates = read('src/pwaUpdates.js');
const game = read('src/game.js');
const vercel = JSON.parse(read('vercel.json'));

assert.match(vite, /__APP_VERSION__/);
assert.match(vite, /fileName: 'version\.json'/);
assert.match(vite, /VERCEL_GIT_COMMIT_SHA/);
assert.match(sw, /__APP_VERSION__/);
assert.match(postbuild, /replaceAll\('__APP_VERSION__', appVersion\)/);
assert.match(updates, /cache: 'no-store'/);
assert.match(updates, /CHECK_TIMEOUT_MS = 5000/);
assert.match(updates, /visibilitychange/);
assert.match(updates, /มีเวอร์ชันใหม่/);
assert.match(updates, /NOCTISAK47_SAVE_NOW/);
assert.match(game, /NOCTISAK47_SAVE_NOW: \(\) => doSave\('version-update'\)/);
assert.doesNotMatch(html, /guardAppVersion|noctisak47_version_reload_done/);
assert.ok(vercel.headers.some((entry) => entry.source === '/version.json' && entry.headers.some((h) => h.key === 'Cache-Control' && h.value.includes('no-cache'))));
assert.ok(vercel.headers.some((entry) => entry.source === '/' && entry.headers.some((h) => h.key === 'Cache-Control' && h.value.includes('no-cache'))));
console.log('Version check audit passed.');
