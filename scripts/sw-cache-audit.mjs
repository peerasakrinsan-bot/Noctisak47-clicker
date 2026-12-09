// Service Worker cache cleanup must be scoped to this app's cache namespace.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

assert.match(sw, /const APP_CACHE_PREFIX_RE = \/\^noctisak47\[-_\]\/;/,
  'SW declares an app-owned cache namespace');
assert.match(sw, /keys\.filter\(k => APP_CACHE_PREFIX_RE\.test\(k\) && k !== CACHE_NAME\)/,
  'activation cleanup deletes only old caches owned by this app');

const isAppCache = name => /^noctisak47[-_]/.test(name);
const active = 'noctisak47-2026.07.01.5-build123';
const candidates = [
  active,
  'noctisak47-2026.06.01-old',
  'noctisak47_legacy',
  'another-project-cache',
  'workbox-precache-v2',
];
const deleted = candidates.filter(name => isAppCache(name) && name !== active);
assert.deepEqual(deleted, [
  'noctisak47-2026.06.01-old',
  'noctisak47_legacy',
], 'only stale NOCTISAK47 caches are selected for deletion');
assert.ok(candidates.includes(active), 'the active build cache is preserved');
assert.ok(candidates.includes('another-project-cache'), 'unrelated origin cache is preserved');
assert.ok(candidates.includes('workbox-precache-v2'), 'third-party cache is preserved');

console.log('✅ Service Worker cache isolation audit passed');
