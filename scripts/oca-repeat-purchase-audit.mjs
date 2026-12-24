import fs from 'node:fs';
import assert from 'node:assert/strict';

const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

const updater = game.match(/function updateOcaAgainButton\\(\\)\\s*\\{([\\s\\S]*?)\\n\\}/)?.[1] || '';
assert.match(updater, /btn\\.classList\\.remove\\('visible'\\)/, 'paid repurchase is hidden from the card reveal screen');
assert.match(updater, /btn\\.disabled = true/, 'paid repurchase action is disabled');
assert.match(game, /function openNextOcaTicket\\(\\)/, 'inventory ticket continuation exists');
assert.match(game, /const type = _ocaInventoryBatchType/, 'continuation uses the selected inventory ticket type');
assert.match(game, /useOcaTicket\\(type\\)/, 'continuation opens only the same ticket type');
assert.match(game, /function buyOCAAgain\\(\\)/, 'legacy handler remains defined but is not exposed by the UI');
assert.match(html, /id="cardDrawOcaAgainBtn"[^>]*disabled/, 'legacy repeat button starts disabled');
assert.match(html, /id="cardDrawOcaNextBtn"[^>]*disabled/, 'inventory next button starts disabled');
assert.match(html, /onclick="openNextOcaTicket\\(\\)"/, 'inventory next button is wired');
assert.match(css, /#cardDrawOcaNextBtn\\.visible/, 'inventory next button has visible state');
console.log('OCA repeat purchase audit passed.');
