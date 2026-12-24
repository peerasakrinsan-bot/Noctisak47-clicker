import fs from 'node:fs';
import assert from 'node:assert/strict';

const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

assert.match(game, /let _ocaInventoryBatchType = null/, 'inventory batch state is explicit');
assert.match(game, /function openNextOcaTicket\(\)/, 'next-ticket action exists');
assert.match(game, /\['standard','premium','elite'\]\.includes\(type\)/, 'only supported ticket types are accepted');
assert.match(game, /save\.ocaTickets\[type\]--/, 'each opening consumes exactly one inventory ticket');
assert.match(game, /inventoryBatchType && \(save\.ocaTickets && save\.ocaTickets\[inventoryBatchType\] \|\| 0\) > 0/, 'next ticket is offered only after collection and when stock remains');
assert.match(game, /_resetCardDrawScreen\(\);\s*\$\('cardDrawScreen'\)\.style\.display = 'flex';\s*updateOcaInventoryBatchUI\(true\)/, 'batch stays on reveal screen between cards');
assert.match(game, /_ocaTicketInProgress = false;\s*_ocaInventoryBatchType = null;\s*updateOcaInventoryBatchUI\(false\);\s*openCardCollection\(\)/, 'batch closes and returns to collection when exhausted');
assert.match(html, /id="cardDrawOcaBatchStatus"/, 'remaining counter exists');
assert.match(html, /id="cardDrawOcaNextBtn"[^>]*disabled/, 'next button starts disabled');
assert.match(html, /onclick="openNextOcaTicket\(\)"/, 'next button is wired');
assert.match(css, /#cardDrawOcaNextBtn\.visible/, 'next button has visible state');
assert.match(css, /#cardDrawOcaBatchStatus\.visible/, 'counter has visible state');
console.log('OCA inventory continuous-opening audit passed.');
