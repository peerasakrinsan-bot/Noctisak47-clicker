import fs from 'node:fs';
import assert from 'node:assert/strict';

const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const expected = [
  ['standard', 3], ['standard', 5], ['premium', 2],
  ['standard', 7], ['premium', 3], ['elite', 1], ['elite', 2],
];
const match = game.match(/const DQ_REWARDS = \[([\s\S]*?)\];/);
assert.ok(match, 'daily OCA reward table exists');
const actual = [...match[1].matchAll(/\{\s*type:'(standard|premium|elite)',\s*amount:(\d+)\s*\}/g)]
  .map(m => [m[1], Number(m[2])]);
assert.deepEqual(actual, expected, 'daily reward schedule matches approved OCA quantities');
assert.match(game, /save\.ocaTickets\[reward\.type\] = \(save\.ocaTickets\[reward\.type\] \|\| 0\) \+ reward\.amount/, 'claim adds exact quantity to matching OCA inventory');
assert.match(game, /showDailyRewardToast\(dq\.streak, reward\.type, reward\.amount\)/, 'toast receives exact reward quantity');
assert.match(game, /ticketType\.toUpperCase\(\) \+ ' x' \+ amount/, 'toast displays exact quantity');
assert.match(game, /tierName \+ ' ×' \+ reward\.amount/, 'daily calendar displays tier and quantity');
assert.match(game, /dq\.lastClaimDate === todayKey/, 'daily duplicate claim guard remains');
assert.match(game, /dq\.streak >= 7/, 'seven-day claim cap remains');
console.log('Daily OCA rewards audit passed.');
