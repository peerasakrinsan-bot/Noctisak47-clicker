import fs from 'node:fs';
import assert from 'node:assert/strict';

const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const styles = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const sw = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

const updater = game.match(/function updateOcaAgainButton\(\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.match(updater, /btn\.classList\.remove\('visible'\)/, 'paid repeat purchase is hidden from card reveal/collection');
assert.match(updater, /btn\.disabled = true/, 'paid repeat purchase cannot be activated');

const bridge = game.match(/Object\.assign\(window,\s*\{([\s\S]*?)\n\}\);/)?.[1] || '';
assert.match(bridge, /\bopenNextOcaTicket\b/, 'inline OPEN NEXT handler is exported to window');
assert.match(bridge, /\bexitOcaTicketOpening\b/, 'face-down EXIT handler is exported to window');

const reveal = game.match(/function revealCard\(e\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.match(reveal, /_commitOcaInventoryDraw\(\)/, 'OCA ticket is committed only on the first card tap');
assert.match(reveal, /if \(_revealState !== 'idle' \|\| !_commitOcaInventoryDraw\(\)\) return;/, 'double taps cannot commit twice');
assert.match(reveal, /cardDrawCollectBtn'\)\.disabled = true/, 'COLLECT is disabled during reveal');
assert.match(reveal, /cardDrawOcaNextBtn'\)\.disabled = true/, 'OPEN NEXT is disabled during reveal');
assert.match(reveal, /cardDrawOcaExitBtn'\)\.disabled = true/, 'EXIT is disabled during reveal');

const commit = game.match(/function _commitOcaInventoryDraw\(\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.match(commit, /if \(!result \|\| !result\.card\)/, 'missing card never consumes a ticket');
assert.match(commit, /save\.ocaTickets\[type\]--/, 'ticket decrement happens in the tap-commit function');
assert.match(commit, /_awardCardDuplicate\(committedResult\.card, committedResult\)/, 'duplicate rewards are granted during tap commit');
assert.match(commit, /unlockCard\(committedResult\.card\.id\)/, 'new cards are granted during tap commit');
assert.match(commit, /doSave\(\)/, 'ticket and card reward are persisted after tap commit');
assert.match(commit, /markCardOpenBatch\(null\)/, 'OCA tap commit preserves card-open batch handling');
const complete = game.match(/function _showOcaInventoryComplete\(\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.match(complete, /cardDrawRevealedImg'\)\.style\.display = 'none'/, 'collection-complete state never displays a broken card image');

const ticketFlow = game.match(/function useOcaTicket\(type\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.doesNotMatch(ticketFlow, /save\.ocaTickets\[type\]--/, 'opening the face-down screen does not consume a ticket');
assert.match(ticketFlow, /_ocaInventoryPendingDraws\[type\]/, 'pending rolls are reused after EXIT/reopen');
const exit = game.match(/function exitOcaTicketOpening\(\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.doesNotMatch(exit, /delete _ocaInventoryPendingDraws/, 'EXIT preserves the uncommitted roll');
assert.match(exit, /openCardCollection\(\)/, 'both OCA exit actions return to Collection');
const collect = game.match(/function collectCard\(\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';
assert.match(collect, /if \(_ocaInventoryMode\)[\s\S]*?exitOcaTicketOpening\(\)/, 'OCA COLLECT & EXIT does not enter the combat reward callback');

assert.match(html, /id="cardDrawOcaExitBtn"/, 'face-down EXIT control exists');
assert.match(html, /onclick="exitOcaTicketOpening\(\)"/, 'EXIT action is wired');
assert.match(html, /id="cardDrawOcaNextBtn"/, 'inventory OPEN NEXT control exists');
assert.match(html, /onclick="openNextOcaTicket\(\)"/, 'OPEN NEXT action is wired');
assert.doesNotMatch(html.match(/id="cardDrawCollectBtn"[^>]*>/)?.[0] || '', /ontouchstart/, 'COLLECT has one click path, not duplicate touch/click handlers');
assert.doesNotMatch(html.match(/id="cardDrawOcaNextBtn"[^>]*>/)?.[0] || '', /ontouchstart/, 'OPEN NEXT has one click path, not duplicate touch/click handlers');

assert.match(styles, /#cardDrawBelow\s*\{[\s\S]*?pointer-events:none/, 'card action parent remains non-interactive by design');
assert.match(styles, /#cardDrawBelow #cardDrawCollectBtn,\s*#cardDrawBelow #cardDrawOcaExitBtn,\s*#cardDrawBelow #cardDrawOcaNextBtn\s*\{\s*pointer-events:auto;/, 'COLLECT, EXIT, and OPEN NEXT explicitly receive pointer events');

assert.match(game, /function _openOcaDraw\(result, onDone\)[\s\S]*?_ocaInventoryMode = false;/, 'shop-purchased OCA remains on its separate legacy flow');
assert.match(game, /function confirmOCA\(\)[\s\S]*?Number\(save\.coins\) < cost/, 'shop purchase still rechecks affordability');
assert.match(html, /name="app-version" content="2026\.12\.25\.2"/, 'HTML app version was bumped');
assert.match(html, /manifest\.json\?v=2026\.12\.25\.2/, 'manifest URL cache version was bumped');
assert.match(sw, /oca-inventory-tap-commit-20261225\.2/, 'service-worker cache version was bumped');

console.log('OCA ticket tap-to-commit flow audit passed.');
