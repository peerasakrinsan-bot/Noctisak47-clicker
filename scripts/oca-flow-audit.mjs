import fs from 'node:fs';
import assert from 'node:assert/strict';

const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const updater = game.match(/function updateOcaAgainButton\(\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.match(updater, /btn\.classList\.remove\('visible'\)/, 'paid repeat purchase is hidden from card reveal/collection');
assert.match(updater, /btn\.disabled = true/, 'paid repeat purchase cannot be activated');
assert.match(game, /function openNextOcaTicket\(\)/, 'inventory OPEN NEXT flow remains available');
assert.match(game, /const type = _ocaInventoryBatchType/, 'OPEN NEXT reuses the active inventory ticket type');
assert.match(game, /useOcaTicket\(type\)/, 'OPEN NEXT opens the same ticket type only');
const bridge = game.match(/Object\.assign\(window,\s*\{([\s\S]*?)\n\}\);/)?.[1] || '';
assert.match(bridge, /\bopenNextOcaTicket\b/, 'inline OPEN NEXT handler is exported to window');
const reveal = game.match(/function revealCard\(e\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.match(reveal, /if \(!_cardDrawResult \|\| !_cardDrawResult\.card\) return;/, 'empty/stale card taps are ignored');
const collect = game.match(/function collectCard\(\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.match(collect, /if \(!result \|\| !result\.card \|\| _revealState !== 'settled'\) return;/, 'COLLECT is idempotent and requires a settled reward');
assert.match(collect, /inventoryBatchType && hasOcaInventoryBatchNext[\s\S]*?_ocaMode = true;/, 'OCA mode remains active between same-tier tickets');
const ticketFlow = game.match(/function useOcaTicket\(type\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.ok(ticketFlow.indexOf('if (!card)') < ticketFlow.indexOf('save.ocaTickets[type]--'), 'ticket is consumed only after a valid card is prepared');
assert.match(game, /function syncShopOcaPurchaseUI\(\)/, 'Shop OCA affordability can be refreshed from the live wallet');
assert.match(game, /Number\(save\.coins\) >= Number\(def\.cost\)/, 'Shop affordability uses numeric live ZENY');
assert.match(game, /confirmButton\.classList\.remove\('cant-afford'\)/, 'affordable Shop purchase clears stale disabled confirmation styling');
assert.match(game, /function confirmOCA\(\)[\s\S]*?Number\(save\.coins\) < cost/, 'confirmation rechecks current wallet before charging');
assert.match(html, /id="cardDrawOcaNextBtn"/, 'inventory OPEN NEXT control remains wired');
assert.match(html, /onclick="openNextOcaTicket\(\)"/, 'inventory OPEN NEXT action remains wired');
console.log('OCA collection/shop flow audit passed.');