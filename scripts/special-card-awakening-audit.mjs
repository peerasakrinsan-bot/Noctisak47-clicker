import assert from 'node:assert/strict';
import { SPECIAL_AWAKENING_CARDS, getSpecialAwakening, scaleLordOfDebtPositiveEffects } from '../src/cardSpecialAwakening.js';
assert.deepEqual(SPECIAL_AWAKENING_CARDS, ['hy','dk','bh','os','gb','ld']);
for (const id of SPECIAL_AWAKENING_CARDS) {
  assert.ok(getSpecialAwakening(id, 0));
  assert.ok(getSpecialAwakening(id, 5));
  assert.equal(getSpecialAwakening(id, 99) && Object.keys(getSpecialAwakening(id, 99)).length > 0, true);
}
// Zero-star values must exactly preserve the pre-awakening live behavior.
assert.equal(getSpecialAwakening('hy', 0).breakPerHead, .10);
assert.equal(getSpecialAwakening('hy', 0).wpPerHead, .20);
assert.equal(getSpecialAwakening('hy', 0).burstScore, 500);
assert.equal(getSpecialAwakening('hy', 0).burstDurationMs, 4000);
assert.equal(getSpecialAwakening('hy', 0).spawnDelayMultiplier, .80);
assert.equal(getSpecialAwakening('dk', 0).treasureWindowMs, 2200);
assert.equal(getSpecialAwakening('dk', 0).bossBurstPct, .15);
assert.equal(getSpecialAwakening('dk', 0).normalBurstMultiplier, 1.50);
assert.equal(getSpecialAwakening('dk', 0).odGain, 12);
assert.equal(getSpecialAwakening('bh', 0).bloodChainBase, 4);
assert.equal(getSpecialAwakening('bh', 0).bloodChainStep, 1.50);
assert.equal(getSpecialAwakening('os', 0).stackZeny, 25);
assert.equal(getSpecialAwakening('os', 0).judgmentDamageMultiplier, 2);
assert.equal(getSpecialAwakening('os', 0).judgmentZenyMultiplier, 2);
assert.equal(getSpecialAwakening('os', 0).judgmentDurationMs, 8000);
assert.equal(getSpecialAwakening('os', 0).deathDefySeconds, 15);
assert.equal(getSpecialAwakening('gb', 0).baseZenyMultiplier, 3);
assert.equal(getSpecialAwakening('gb', 0).rushZenyMultiplier, 9);
assert.equal(getSpecialAwakening('gb', 0).rushClickZeny, 8);
assert.equal(getSpecialAwakening('ld', 0).contractDurationMs, 8000);
assert.equal(getSpecialAwakening('ld', 0).positiveEffectMultiplier, 1);
// Star 5 must strictly improve every scalable numeric benefit.
for (const [id, keys] of Object.entries({
  hy: ['breakPerHead','wpPerHead','burstScore','burstDurationMs'],
  dk: ['treasureWindowMs','bossBurstPct','normalBurstMultiplier','plunderZenyMultiplier','odGain'],
  bh: ['bloodChainStep'],
  os: ['stackZeny','judgmentDamageMultiplier','judgmentZenyMultiplier','judgmentDurationMs','deathDefySeconds'],
  gb: ['baseZenyMultiplier','rushZenyMultiplier','rushClickZeny'],
  ld: ['contractDurationMs','positiveEffectMultiplier']
})) for (const key of keys) assert.ok(getSpecialAwakening(id, 5)[key] > getSpecialAwakening(id, 0)[key], id + ' star 5 must buff ' + key);
assert.equal(getSpecialAwakening('os', 5).deathDefySeconds, 20);
assert.equal(getSpecialAwakening('ld', 5).maxDebtStacks, getSpecialAwakening('ld', 0).maxDebtStacks);
assert.ok(Math.abs(getSpecialAwakening('hy', 5).breakPerHead - .15) < 1e-9);
assert.ok(Math.abs(getSpecialAwakening('dk', 5).bossBurstPct - .20) < 1e-9);
assert.equal(getSpecialAwakening('dk', 5).treasureWindowMs, 2700);
assert.ok(Math.abs(getSpecialAwakening('bh', 5).bloodChainStep - 2) < 1e-9);
assert.equal(getSpecialAwakening('bh', 5).bombCap, 30000);
assert.equal(getSpecialAwakening('bh', 5).devilTaxMin, .40);
assert.equal(getSpecialAwakening('bh', 5).devilTaxMax, .60);
assert.equal(getSpecialAwakening('os', 5).stackZeny, 50);
assert.equal(getSpecialAwakening('os', 5).judgmentDamageMultiplier, 2.25);
assert.equal(getSpecialAwakening('os', 5).deathDefySeconds, 20);
assert.equal(getSpecialAwakening('gb', 5).baseZenyMultiplier, 3.5);
assert.equal(getSpecialAwakening('gb', 5).rushZenyMultiplier, 10);
assert.equal(getSpecialAwakening('gb', 5).rushClickZeny, 10);
assert.equal(getSpecialAwakening('gb', 5).rushCooldownMs > getSpecialAwakening('gb', 5).rushDurationMs, true);
assert.equal(getSpecialAwakening('ld', 5).contractDurationMs, 9000);
const debt = {_lod_bossDmg:.6,_lod_zenyBonus:.8,_lod_dmgPenalty:.2,_lod_bossDmgCut:.25,_lod_timerDrain:.3,_lod_corruption:true};
scaleLordOfDebtPositiveEffects(debt, 1.2);
assert.equal(debt._lod_bossDmg,.72);
assert.equal(debt._lod_zenyBonus,.96);
assert.equal(debt._lod_dmgPenalty,.2);
assert.equal(debt._lod_bossDmgCut,.25);
assert.equal(debt._lod_timerDrain,.3);
assert.equal(debt._lod_corruption,true);
const game = (await import('node:fs')).readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
for (const id of SPECIAL_AWAKENING_CARDS) assert.ok(game.includes("getSpecialAwakening('" + id + "'"), 'missing runtime hook: ' + id);
assert.ok(game.includes('SPECIAL AWAKENING'));
assert.ok(game.includes('scaleLordOfDebtPositiveEffects(cs'));
console.log('Special Card Awakening audit passed: six unique mechanics, star caps, risk preservation, UI and runtime hooks.');
