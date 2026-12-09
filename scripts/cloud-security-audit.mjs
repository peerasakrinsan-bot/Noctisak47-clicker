// Static regression checks for Cloud Save credential generation and exposure.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const game = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = game.indexOf('function _cloudGenSecret()');
const end = game.indexOf('\n}', start);
assert.ok(start >= 0 && end > start, 'cloud secret generator exists');
const generator = game.slice(start, end + 2);
assert.match(generator, /globalThis\.crypto/, 'generator uses browser crypto API');
assert.match(generator, /getRandomValues\(new Uint8Array\(16\)\)/, 'generator requests 16 cryptographically random bytes');
assert.match(generator, /_CLOUD_SECRET_ALPHABET\[byte & 31\]/, 'generator maps unbiased 5-bit symbols');
assert.doesNotMatch(generator, /Math\.random/, 'generator never uses non-cryptographic randomness');
assert.match(game, /const _CLOUD_SECRET_ALPHABET = '[A-Z2-9]+';/, 'secret alphabet is explicit');
const alphabet = game.match(/const _CLOUD_SECRET_ALPHABET = '([^']+)'/)[1];
assert.equal(alphabet.length, 32, 'alphabet has exactly 32 symbols');
assert.doesNotMatch(game, /select=secret_key/i, 'client never selects the secret_key column');
assert.match(html, /id="sv-cloud-load-key" type="password" maxlength="16"/, 'load input accepts 16-character new secrets');
assert.match(game, /\(creds\.id === id\) \? creds\.key : null/, 'existing saved credentials continue to be reused');

console.log('✅ Cloud Save credential security audit passed');
