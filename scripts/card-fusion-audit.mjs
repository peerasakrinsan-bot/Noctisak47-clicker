import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARD_FUSION, normalizeCardFusionState, getCardStarAbilityBonus, applyCardStarAbilityBonus, getCardFusionCost, getCardFusionRequirement, getMaxStarDuplicateZeny } from '../src/cardFusion.js';

assert.equal(CARD_FUSION.maxStars, 5);
assert.deepEqual(CARD_FUSION.duplicateRequirements, [5,10,15,20,30]);
assert.deepEqual(CARD_FUSION.abilityBonusPct, [0,.05,.15,.25,.375,.50]);
for (let star=1; star<=5; star++) {
  assert.ok(getCardFusionRequirement(star)>0);
  assert.ok(getCardFusionCost(star,'standard')>0);
  if (star>1) {
    assert.ok(getCardFusionRequirement(star)>getCardFusionRequirement(star-1));
    assert.ok(getCardFusionCost(star,'standard')>getCardFusionCost(star-1,'standard'));
  }
}
assert.ok(getCardFusionCost(5,'mythic')>getCardFusionCost(5,'standard'));
assert.equal(getMaxStarDuplicateZeny('mythic'),10000);
const migrated = normalizeCardFusionState({cardCopies:{known:3,ghost:99},cardStars:{known:9,ghost:4}}, ['known']);
assert.deepEqual(migrated.cardCopies,{known:3});
assert.deepEqual(migrated.cardStars,{known:5});
assert.equal(getCardStarAbilityBonus(0),0);
assert.equal(getCardStarAbilityBonus(1),.05);
assert.equal(getCardStarAbilityBonus(5),.50);
const familiarutoLike = { cs_coinPct: .06, cs_comboMilestoneCoin: 8, cs_odChargePenalty: .15, cs_enemyHpReduce: -.5 };
applyCardStarAbilityBonus(familiarutoLike, 1);
assert.equal(familiarutoLike.cs_coinPct, .063);
assert.equal(familiarutoLike.cs_comboMilestoneCoin, 8.4);
assert.equal(familiarutoLike.cs_odChargePenalty, .15, 'trade-offs must not be amplified');
assert.equal(familiarutoLike.cs_enemyHpReduce, -.5, 'negative effects must not be amplified');
const maxAbility = { cs_coinPct: .06 };
applyCardStarAbilityBonus(maxAbility, 5);
assert.equal(maxAbility.cs_coinPct, .09);
assert.equal(getCardFusionCost(1,'standard'),2500);
assert.equal(getCardFusionCost(5,'standard'),100000);
assert.equal(getCardFusionCost(5,'mythic'),400000);
assert.equal(getCardFusionCost(6,'standard'),0);

const game = readFileSync(new URL('../src/game.js', import.meta.url),'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url),'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url),'utf8');
for (const [pattern,label] of [
  [/normalizeCardFusionState\(/,'save migration/'],
  [/function upgradeCardStar\(/,'atomic star upgrade handler'],
  [/function _prepareCardReward\(/,'duplicate reward preparation'],
  [/dupeCopies/,'duplicate card copy reward'],
  [/cardStars/,'persistent star ranks'],
  [/cardCopies/,'persistent duplicate inventory'],
  [/getCardStarAbilityBonus\(/,'star damage bonus wiring'],
  [/upgradeCardStar/,'global UI handler bridge'],
]) assert.match(game,pattern,label);
assert.match(html,/id="cardFusionPanel"/);
assert.match(css,/\.card-star-5/);
assert.match(game,/CARD ABILITY/);
assert.match(game,/ZENY BONUS/);
assert.doesNotMatch(game,/cardStarDamageBonus|TAP DAMAGE BONUS/);
console.log('Card Fusion audit passed: progression, migration, rewards, card-specific ability scaling, UI and trade-off safety.');
