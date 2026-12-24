import fs from 'node:fs';
import assert from 'node:assert/strict';

const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

const updaterStart = game.indexOf('function updateOcaAgainButton()');
const updaterEnd = game.indexOf('\n}', updaterStart);
const updater = updaterStart >= 0 && updaterEnd >= 0 ? game.slice(updaterStart, updaterEnd) : '';
assert.ok(updater.includes("btn.classList.remove('visible')"), 'paid repurchase is hidden from the card reveal screen');
assert.ok(updater.includes('btn.disabled = true'), 'paid repurchase action is disabled');
assert.ok(game.includes('function openNextOcaTicket()'), 'inventory ticket continuation exists');
assert.ok(game.includes('const type = _ocaInventoryBatchType'), 'continuation uses the selected inventory ticket type');
assert.ok(game.includes('useOcaTicket(type)'), 'continuation opens only the same ticket type');
assert.ok(game.includes('function buyOCAAgain()'), 'legacy handler remains defined but is not exposed by the UI');
assert.ok(html.includes('id="cardDrawOcaAgainBtn"') && html.includes('id="cardDrawOcaAgainBtn" type="button" disabled'), 'legacy repeat button starts disabled');
assert.ok(html.includes('id="cardDrawOcaNextBtn"'), 'inventory next button exists');
assert.ok(html.includes('onclick="openNextOcaTicket()"'), 'inventory next button is wired');
assert.ok(css.includes('#cardDrawOcaNextBtn.visible'), 'inventory next button has visible state');
console.log('OCA repeat purchase audit passed.');
