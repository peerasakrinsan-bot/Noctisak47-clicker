import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARD_FUSION, normalizeCardFusionState, getCardStarBonus, getCardFusionCost, getCardFusionRequirement, getMaxStarDuplicateZeny } from '../src/cardFusion.js';

assert.equal(CARD_FUSION.maxStars, 5);
assert.deepEqual(CARD_FUSION.duplicateRequirements, [5,10,20,35,60]);
assert.deepEqual(CARD_FUSION.starBonusPct, [0,.05,.15,.25,.375,.50]);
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
assert.equal(getCardStarBonus(0),0);
assert.equal(getCardStarBonus(1),.05);
assert.equal(getCardStarBonus(5),.50);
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
  [/getCardStarBonus\(/,'star damage bonus wiring'],
  [/upgradeCardStar/,'global UI handler bridge'],
]) assert.match(game,pattern,label);
assert.match(html,/id="cardFusionPanel"/);
assert.match(css,/\.card-star-5/);
console.log('Card Fusion audit passed: progression config, migration, rewards, upgrades, bonus wiring and UI hooks.');
