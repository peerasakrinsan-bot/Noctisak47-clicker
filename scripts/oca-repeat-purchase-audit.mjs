import fs from 'node:fs';
import assert from 'node:assert/strict';

const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

assert.match(game, /function updateOcaAgainButton\(\)/, 'live affordability updater exists');
assert.match(game, /Number\(save\.coins\) >= cost/, 'button affordability uses live ZENY');
assert.match(game, /btn\.disabled = !available \|\| !canAfford \|\| _ocaRepeatPurchaseBusy/, 'unaffordable or busy button is truly disabled');
assert.match(game, /function buyOCAAgain\(\)/, 'repeat purchase handler exists');
assert.match(game, /_revealState !== 'settled'/, 'repeat purchase is blocked before reveal completion');
assert.match(game, /Number\(save\.coins\) < Number\(def\.cost\)/, 'purchase handler rechecks affordability');
assert.match(game, /_awardCardDuplicate\(current\.card, current\)/, 'duplicate card collection reward is preserved');
assert.match(game, /unlockCard\(current\.card\.id\)/, 'new card collection path is preserved');
assert.match(game, /save\.coins -= Number\(def\.cost\)/, 'repeat purchase deducts the configured OCA price');
assert.match(game, /_resetCardDrawScreen\(\)/, 'successful repurchase resets to face-down reveal');
assert.match(html, /id="cardDrawOcaAgainBtn"[^>]*disabled/, 'repeat button starts disabled and hidden');
assert.match(html, /onclick="buyOCAAgain\(\)"/, 'repeat button is wired');
assert.match(css, /#cardDrawOcaAgainBtn:disabled/, 'disabled state has explicit styling');
console.log('OCA repeat purchase audit passed.');
