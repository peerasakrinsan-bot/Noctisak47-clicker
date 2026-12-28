import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARD_FUSION, normalizeCardFusionState, getCardStarAbilityBonus, applyCardStarAbilityBonus, applyOwnedCardStarPassives, getCardStarPassivePreview, CARD_STAR_PASSIVE_OVERRIDES, getCardFusionCost, getCardFusionRequirement, getMaxStarDuplicateZeny, getCardSpecialStarBonus, CARD_SPECIAL_STAR_GROWTH } from '../src/cardFusion.js';

assert.equal(CARD_FUSION.maxStars, 5);
assert.deepEqual(CARD_FUSION.duplicateRequirements, [5,10,15,20,30]);
assert.deepEqual(CARD_FUSION.abilityBonusPct, [0,.10,.20,.30,.40,.50]);
assert.equal(CARD_FUSION.passiveStatCapPct, .10);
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
assert.equal(getCardStarAbilityBonus(1),.10);
assert.equal(getCardStarAbilityBonus(5),.50);
assert.deepEqual(Object.keys(CARD_SPECIAL_STAR_GROWTH).sort(), ['ak','ar','at','bh','bz','dg','dl','dp','dtl','dvl','ed','eg','ew','ex','fwc','ghp','gl','gus','hg','hy','ic','jk','ld','ltn','mi','mt','oh','orb','os','ph','ry','sk','sw','tg','th','tk','vr','ze','zo']);
for (const [id, curve] of Object.entries(CARD_SPECIAL_STAR_GROWTH)) {
  assert.equal(curve.length, 6, id + ' must define ★0–★5');
  assert.equal(getCardSpecialStarBonus(id, 0), 0, id + ' ★0 must preserve base mechanics');
  for (let star = 1; star <= 5; star++) {
    assert.ok(curve[star] > curve[star - 1], id + ' special bonus must improve at every star');
    assert.equal(getCardSpecialStarBonus(id, star), curve[star]);
  }
}

const familiarutoLike = { cs_coinPct: .06, cs_comboMilestoneCoin: 8, cs_odChargePenalty: .15, cs_enemyHpReduce: -.5 };
applyCardStarAbilityBonus(familiarutoLike, 1);
assert.equal(familiarutoLike.cs_coinPct, .066);
assert.equal(familiarutoLike.cs_comboMilestoneCoin, 8.8);
assert.equal(familiarutoLike.cs_odChargePenalty, .15, 'trade-offs must not be amplified');
assert.equal(familiarutoLike.cs_enemyHpReduce, -.5, 'negative effects must not be amplified');
const maxAbility = { cs_coinPct: .06 };
applyCardStarAbilityBonus(maxAbility, 5);
assert.equal(maxAbility.cs_coinPct, .09);

// Permanent star passive layer: owned cards contribute their own star-scaled
// positive numeric ability even when they are not the Active Card.
const passiveCards = [
  { id:'coin', apply(s) { s.cs_coinPct = .12; } },
  { id:'crit', apply(s) { s.cs_critDmgBonus = .20; } },
  { id:'trade', apply(s) { s.cs_enemyHpReduce = -.15; s.cs_dmgBonus = .10; } },
  { id:'mechanic', apply(s) { s.cs_hydra = true; } },
];
const passiveState = { cs_coinPct: .05 };
applyOwnedCardStarPassives(
  passiveState,
  passiveCards,
  ['coin','crit','trade','mechanic'],
  { coin:1, crit:3, trade:5, mechanic:5 }
);
assert.ok(Math.abs(passiveState.cs_coinPct - .062) < 1e-12, 'owned coin card contributes 10% of its +12% base ability at 1★');
assert.ok(Math.abs(passiveState.cs_critDmgBonus - .02) < 1e-12, 'owned crit card contribution respects the 10% strongest-base passive cap');
assert.ok(Math.abs(passiveState.cs_dmgBonus - .01) < 1e-12, 'positive trade-card benefit respects the 10% strongest-base passive cap');
assert.equal(passiveState.cs_enemyHpReduce, undefined, 'negative trade-offs never become permanent passives');
assert.equal(passiveState.cs_hydra, undefined, 'boolean trigger mechanics never auto-activate as passives');
const lockedState = {};
applyOwnedCardStarPassives(lockedState, passiveCards, ['coin'], { coin:5, crit:5 });
assert.equal(lockedState.cs_coinPct, .012, 'owned max-star card contribution respects the 10% strongest-base passive cap');
assert.equal(lockedState.cs_critDmgBonus, undefined, 'locked cards never contribute');
const stackedCoins = Array.from({length: 100}, (_, i) => ({ id:'coin'+i, apply(s) { s.cs_coinPct = .12; } }));
const cappedState = {};
applyOwnedCardStarPassives(cappedState, stackedCoins, stackedCoins.map(card => card.id), Object.fromEntries(stackedCoins.map(card => [card.id, 5])));
assert.ok(Math.abs(cappedState.cs_coinPct - .012) < 1e-12, '100 max-star cards sharing a stat remain capped at 10% of the strongest card base');
assert.equal(getCardStarPassivePreview(passiveCards[0], 5).cs_coinPct, .012);
assert.deepEqual(getCardStarPassivePreview(passiveCards[3], 5), {}, 'boolean-only cards have no numeric passive preview');
const treasureCard = { id:'treasure', apply(s) { s.cs_ocaDropBonus = .20; } };
const treasureState = {};
applyOwnedCardStarPassives(treasureState, [treasureCard], ['treasure'], { treasure:5 });
assert.ok(Math.abs(treasureState.cs_ocaDropBonus - .02) < 1e-12, '5-star treasure card contribution respects the 10% strongest-base passive cap');
assert.ok(Math.abs(getCardStarPassivePreview(treasureCard, 5).cs_ocaDropBonus - .02) < 1e-12, 'capped OCA passive is previewable in Awakening');

assert.deepEqual(Object.keys(CARD_STAR_PASSIVE_OVERRIDES).sort(), ['al','dp','ew','hg','jk','orb','sw','tg','vr','zo']);
for (const [id, stats] of Object.entries(CARD_STAR_PASSIVE_OVERRIDES)) {
  assert.ok(Object.keys(stats).length > 0, id + ' must define at least one permanent passive stat');
  for (const [key, value] of Object.entries(stats)) {
    assert.ok(Number.isFinite(value) && value > 0, id + ' passive ' + key + ' must be a positive numeric benefit');
    assert.ok(['cs_coinPct','cs_comboMilestoneCoin','cs_critDmgBonus','cs_comboDecaySlow','cs_comboNoReset','cs_enemyHpReduce','cs_extraTime','cs_dmgBonus','cs_critOdCharge','cs_combo20Dmg','cs_odCoinBonus','cs_critChanceBonus','cs_odChargeBonus','cs_koOdCharge','cs_breakDuration','cs_breakPower','cs_ak47DuplicateChance','cs_bossDmgBonus','cs_bossCoinPct','cs_wpDuration','cs_odTimerOnClick','cs_ocaDropBonus'].includes(key), id + ' passive ' + key + ' must use a supported scalable stat');
  }
}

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
  [/applyOwnedCardStarPassives\(/,'permanent owned-card star passive wiring'],
  [/getCardStarPassivePreview\(/,'permanent passive preview wiring'],
  [/upgradeCardStar/,'global UI handler bridge'],
]) assert.match(game,pattern,label);
assert.match(html,/id="cardFusionPanel"/);
assert.match(css,/\.card-star-5/);
assert.match(game,/PERMANENT PASSIVE/);
assert.match(game,/applyCardStarAbilityBonus\(cs, getCardStar\(card.id\)\)/,'selected card numeric ability receives its own star scaling');
assert.match(game,/applyCardStarAbilityBonus\(cs, getCardStar\(newCard.id\)\)/,'Valkyrie card swap preserves active-card star scaling');
assert.match(game,/CARD EFFECT SCALING · CURRENT/,'Awakening panel displays active card effect scaling without duplicate base/current values');
assert.match(game,/ADDITIONAL PERMANENT PASSIVES/,'Awakening panel retains the separate additional passive section');
assert.match(game,/ZENY BONUS/);
assert.doesNotMatch(game,/cardStarDamageBonus|TAP DAMAGE BONUS/);
console.log('Card Fusion audit passed: progression, migration, rewards, small capped permanent passives, UI and trade-off safety.');

// Active trigger-card star ranks scale their own mechanic at the runtime hook.
assert.match(game, /cs\._cardStarBonusPct = getCardSpecialStarBonus\(card\.id, getCardStar\(card\.id\)\)/, 'active card exposes its bespoke star factor to trigger mechanics');
assert.match(game, /cs\._cardStarBonusPct = getCardSpecialStarBonus\('vr', getCardStar\('vr'\)\)/, 'Valkyrie swap uses Valkyrie star rank for rolled Elite payloads');
assert.match(game, /_totalDmg \* \(isCrit \? 0\.60 : 0\.45\) \* \(1 \+ \(window\._csState\._cardStarBonusPct \|\| 0\)\)/, 'Doppelganger shadow strike scales with star rank');
assert.match(game, /_hydraHeads \* 0\.10 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Hydra per-head BREAK bonus scales with star rank');
assert.match(game, /tiers \* 0\.08 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Skill Worker combo damage scales with star rank');
assert.match(game, /0\.04 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Freeoni stack gain scales with star rank while retaining its cap');
assert.match(game, /_koTimeAllowed = Math\.min\(_koTimeGain, Math\.max\(0, 5 - _csKoTimeAcc\)\)/, 'Zoombie star scaling preserves the 5-second KO time cap');
assert.match(game, /cs\._weebFocusEndTime = performance\.now\(\) \+ 5000;/, 'Goblin Weebber focus remains five seconds at every star rank');
assert.match(game, /godFill\.style\.width = Math\.min\(100, cur \+ 35 \* \(1 \+ \(window\._csState\._cardStarBonusPct \|\| 0\)\)\)/, 'Goblin Weebber WEEB FOCUS OD gain scales at runtime');
assert.match(game, /_weebFocusEndTime && performance\.now\(\) < window\._csState\._weebFocusEndTime\) _critChance \+= 0\.20 \* \(1 \+ \(window\._csState\._cardStarBonusPct \|\| 0\)\)/, 'Goblin Weebber WEEB FOCUS crit scales at runtime');
assert.match(game, /gl-focus-od[\s\S]{0,180}WEEB FOCUS OD GAIN[\s\S]{0,180}gl-focus-crit/, 'Goblin Weebber preview displays both distinct focus payloads');
assert.match(game, /tg-stance-break[\s\S]{0,100}SHOGUN STANCE BREAK/, 'Turtle Shogun preview displays its BREAK payload');
assert.match(game, /cs\._amogCritEndTime=now\+5000;/, 'AMOG RA keeps its positive effects on one five-second window');
assert.match(game, /cs\._atrosusBreakEndTime = performance\.now\(\) \+ resDur;/, 'ATROSUS does not scale its resonance duration');
assert.match(game, /type === 'factor'[\s\S]{0,100}value\.toFixed\(2\)/, 'special star-factor UI shows neutral x1.00 at zero stars');
assert.match(game, /vr: \['ROLLED ELITE STAR FACTOR', 1\.00, 'factor'\]/, 'VALKYRIZZ preview uses active star factor, not passive override');
assert.match(game, /bh: \['BLOOD MONEY CHAIN STEP FACTOR', 1\.00, 'factor'\]/, 'BAPHOBET preview reports the relative payout factor');
assert.doesNotMatch(game, /PRESSURE\.targetHits \+= 1;[\s\S]{0,500}DETAILED: Analyzed BREAK doubles progress per tap/, 'DETAILED BREAK bonus is not double-applied');
assert.match(game, /cs_turtleShogun && window\._csState\._turtleShogunEndTime[\s\S]{0,180}PRESSURE\.targetHits \+= 0\.25 \* \(1 \+ \(window\._csState\._cardStarBonusPct \|\| 0\)\)/, 'TURTLE SHOGUN BREAK bonus is star-scaled exactly at its own runtime hook');
assert.match(game, /roundCoins \+= Math\.round\(12 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)\)/, 'Missstress star bonus scales OD Zeny reward');
assert.match(game, /0\.35 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Missstress star bonus scales OD time reward without raising its cap');
assert.match(game, /cs\._dorkNightStacks \* 0\.06 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Dork Lord star bonus scales Night Stack damage');
assert.match(game, /cs\._raydricActive\) d \*= \(1 \+ 0\.15 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)\)/, 'Raytrick star bonus scales low-HP damage');
assert.match(game, /cs\._osirisJudgmentEndTime\) d \*= \(1 \+ 1\.0 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)\)/, 'Nosiris star bonus scales Judgment payload');
assert.match(game, /cs\._taoFunkFeverEndTime\) d \*= \(1 \+ 0\.45 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)\)/, 'Tao Funka star bonus scales Funk Fever payload');
assert.match(game, /cs\._incantationContractEndTime\) d \*= \(1 \+ 0\.70 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)\)/, 'Incantation star bonus scales Contract payload');
assert.match(game, /cs\._turtleShogunEndTime=now\+6000;/, 'Turtle Shogun stance remains six seconds at every star rank');
assert.match(game, /roundCoins \* 0\.30 \* \(1 \+ \(_cs\._cardStarBonusPct \|\| 0\)\)/, 'Abysmell Knight star bonus scales execute Zeny reward');
assert.match(game, /5000 \* \(1 \+ \(\(window\._csState && window\._csState\._cardStarBonusPct\) \|\| 0\)\)/, 'Eddga star bonus scales positive burst duration');
assert.match(game, /_ladyTraineeDmg \|\| 0\) \+ 0\.04 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Lady Trainee star bonus scales OD-entry stack gain');
assert.match(game, /cs_jakkCrit && godLevel>0\) _critChance \+= 0\.20 \* \(1 \+ \(window\._csState\._cardStarBonusPct \|\| 0\)\)/, 'Jacked star bonus scales OD critical chance');
assert.match(game, /cs\.cs_weebvilDude && cs\._weebvilBreakBurstEndTime[\s\S]{0,100}0\.35 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Weebvil star bonus scales awakening damage');
assert.match(game, /_weebvilOdGainEndTime = performance\.now\(\) \+ 4000 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Weebvil star bonus scales OD reward window');
assert.match(game, /_gloomStacks \* 0\.03 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Gloom star bonus scales Zeny payload');
assert.match(game, /window\._csState\._gloomStacks \* 0\.03 \* \(1 \+ \(window\._csState\._cardStarBonusPct \|\| 0\)\)/, 'Gloom star bonus scales BREAK progress');
assert.match(game, /cs\.cs_devilingo && cs\._devilingoCombatStart[\s\S]{0,150}0\.30 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Devilingo star bonus scales opening Zeny');
assert.match(game, /cs\.cs_beelzebub && cs\._beelzebubCoinEndTime[\s\S]{0,130}0\.5 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Beelzebruh star bonus scales corruption Zeny payout');
assert.match(game, /window\._csState\.cs_detailed && window\._csState\._analysisCritEndTime[\s\S]{0,180}0\.25 \* \(1 \+ \(window\._csState\._cardStarBonusPct \|\| 0\)\)/, 'Detailed star bonus scales Critical Analysis');
const curveIds = Object.keys(CARD_SPECIAL_STAR_GROWTH).sort();
assert.equal(curveIds.length, 39, 'all 39 trigger cards must have bespoke growth curves');
const specialPreviewMatch = game.match(/const specialPreview = \{([\s\S]*?)\n  \};/);
assert.ok(specialPreviewMatch, 'Awakening UI must define special trigger previews');
assert.match(game, /const passiveKeys = new Set\(abilityPreview\.map\(item => item\.key\)\)/, 'Awakening UI detects stat overlap by stable stat key for every card');
assert.match(game, /const overlappingKeys = new Set\(activeAbilityPreview\.filter\(item => passiveKeys\.has\(item\.key\)\)\.map\(item => item\.key\)\)/, 'only genuinely overlapping card/passive stats receive disambiguated labels');
assert.match(game, /CARD EFFECT · ' \+ item\.label/, 'overlapping original card effects are explicitly labeled');
assert.match(game, /AWAKENING PASSIVE · ' \+ item\.label/, 'overlapping star passives are explicitly labeled');
assert.match(game, /CARD EFFECT SCALING · CURRENT/, 'active preview section shows current value as the starting point');
assert.match(game, /const values = item\.current \+ \(star < 5 \? ' <i>→ ' \+ item\.next/, 'active preview shows only Current → Next');
assert.match(game, /previous: format\(value \* \(1 \+ previousBonus\)/, 'special card rows calculate the immediately previous star value');
assert.match(game, /delta: format\(value \* \(currentBonus - previousBonus\)/, 'special card rows expose per-star delta for card descriptions');
assert.match(game, /const awakeningDeltaText = starDeltas\.length/, 'card descriptions show the latest star gain when above ★0');
assert.match(game, /AWAKENING BONUS:/, 'card descriptions label the incremental awakening gain');
assert.match(game, /ADDITIONAL PERMANENT PASSIVES/, 'passive section is clearly identified as additional passive bonuses');
const previewIds = [...specialPreviewMatch[1].matchAll(/^\s{4}([a-z0-9]+):/gm)].map(match => match[1]).sort();
assert.deepEqual(previewIds, curveIds, 'all 39 trigger cards must have a per-card Awakening preview');

assert.match(game, /const makeRow = \(key, rowLabel, value, rowType = type, category = 'damage'\)/, 'special previews support multiple mechanic-specific payload rows');
assert.match(game, /format\(value \* \(1 \+ currentBonus\), rowType\)/, 'each special payload uses its own unit formatter and card star curve');
for (const label of [
  'CRIT SHADOW STRIKE DAMAGE','AK47 DAMAGE / HEAD','AK47 OD TIME EXTENSION / PHASE',
  'JUDGMENT ZENY MULTIPLIER','OD TIMER GAIN / PROC','OD CHARGE MULTIPLIER · COMBO 25+',
  'HORONG POSITIVE SURVIVAL PAYLOAD','FUNK FEVER CRIT BONUS','CONTRACT BREAK GAIN',
  'BREAK BONUS / NIGHT STACK','CRIT DAMAGE BONUS','BREAK CRIT BONUS',
  'BREAK DAMAGE / ORE STACK','BREAK DAMAGE · EXECUTION MODE','BLESSED CRIT BONUS',
  'OCA DROP BONUS · MAX CORRUPTION','RESONANCE MASTERY MULTIPLIER',
  'BREAK PROGRESS / MISSED AK47','OPENING ZENY BONUS · 15S','AK47 SPAWN SPEED · 15S',
  'BREAK PROGRESS · OVERLOADED','BREAK WINDOW EXTENSION',
  'ZENY BONUS / OBSESSION STACK','BREAK BONUS / OBSESSION STACK'
]) assert.ok(game.includes(label), 'special Awakening preview must expose the distinct payload: ' + label);assert.match(game, /const lodPositiveKeys = \[[^\]]*_lod_breakPowerBonus[^\]]*\]/, 'Lord of Debt scales FINAL HOUR BREAK power');
assert.doesNotMatch(game.match(/lodPositiveKeys = \[[^\]]+\]/)?.[0] || '', /timerDrain|dmgPenalty|bossDmgCut|odDrainFast/, 'Lord of Debt star scaling excludes negative trade-offs');
assert.match(game, /_orcheroDmgStack \+ 0\.15 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Coke Zero star bonus scales OD-end stack gain');
assert.match(game, /const _stormyGain = Math\.min\(1 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\), Math\.max\(0, 3 - \(cs\._stormyOdTimeGain \|\| 0\)\)\)/, 'Stormynite star reward clamps to remaining +3s cap');
assert.match(game, /godSecondsLeft \+= _stormyGain/, 'Stormynite OD timer receives only the capped gain');
assert.match(game, /cs\.cs_devilingo && isBoss[\s\S]{0,180}0\.70 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Devilingo star bonus scales opening boss damage');
assert.match(game, /_weebvilBreakBurstEndTime = performance\.now\(\) \+ 5000 \* \(1 \+ \(cs\._cardStarBonusPct \|\| 0\)\)/, 'Weebvil star bonus scales its positive BREAK window');
assert.match(game, /cs\._cardStarBonusPct = getCardSpecialStarBonus\('vr', getCardStar\('vr'\)\)/, 'Valkyrizz uses its own star rank for the currently rolled Elite payload');
assert.ok(game.includes("_koTimeGain = 0.05 * (1 + (cs._cardStarBonusPct || 0))"), 'zo has a real star-scaled runtime mechanic');
assert.ok(game.includes("tiers * 0.08 * (1 + (cs._cardStarBonusPct || 0))"), 'sw has a real star-scaled runtime mechanic');
assert.ok(game.includes("_totalDmg * (isCrit ? 0.60 : 0.45) * (1 + (window._csState._cardStarBonusPct || 0))"), 'dg has a real star-scaled runtime mechanic');
assert.ok(game.includes("_hydraHeads * 0.10 * (1 + (cs._cardStarBonusPct || 0))"), 'hy has a real star-scaled runtime mechanic');
assert.ok(game.includes("_freeoniOdDmgStack || 0) + 0.04 * (1 + (cs._cardStarBonusPct || 0))"), 'ph has a real star-scaled runtime mechanic');
assert.ok(game.includes("roundCoins += Math.round(12 * (1 + (cs._cardStarBonusPct || 0)))"), 'mt has a real star-scaled runtime mechanic');
assert.ok(game.includes("_dorkNightStacks * 0.06 * (1 + (cs._cardStarBonusPct || 0))"), 'dl has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._raydricActive) d *= (1 + 0.15 * (1 + (cs._cardStarBonusPct || 0)))"), 'ry has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._taoFunkFeverEndTime && performance.now() < cs._taoFunkFeverEndTime) d *= (1 + 0.45 * (1 + (cs._cardStarBonusPct || 0)))"), 'tk has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._incantationContractEndTime && performance.now() < cs._incantationContractEndTime) d *= (1 + 0.70 * (1 + (cs._cardStarBonusPct || 0)))"), 'ic has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._osirisJudgmentEndTime && performance.now() < cs._osirisJudgmentEndTime) d *= (1 + 1.0 * (1 + (cs._cardStarBonusPct || 0)))"), 'os has a real star-scaled runtime mechanic');
assert.ok(game.includes("_turtleShogunEndTime=now+6000"), 'tg keeps its six-second stance duration');
assert.ok(game.includes("roundCoins * 0.30 * (1 + (_cs._cardStarBonusPct || 0))"), 'ak has a real star-scaled runtime mechanic');
assert.ok(game.includes("godSecondsLeft += 1 * (1 + (window._csState._cardStarBonusPct || 0))"), 'th has a real star-scaled runtime mechanic');
assert.ok(game.includes("_baphChain * BAPH_CHAIN_STEP * (1 + (_bapCs._cardStarBonusPct || 0))"), 'bh has a real star-scaled runtime mechanic');
assert.ok(game.includes("5000 * (1 + ((window._csState && window._csState._cardStarBonusPct) || 0))"), 'eg has a real star-scaled runtime mechanic');
assert.ok(game.includes("_orcheroDmgStack + 0.15 * (1 + (cs._cardStarBonusPct || 0))"), 'oh has a real star-scaled runtime mechanic');
assert.ok(game.includes("const lodPositiveKeys = ['_lod_bossDmg'"), 'ld has a real star-scaled runtime mechanic');
assert.ok(game.includes("(combo/47*100)*0.5 * (1 + (window._csState._cardStarBonusPct || 0))"), 'ew has a real star-scaled runtime mechanic');
assert.ok(game.includes("(cs._zenorcCount||0) * 0.06 * (1 + (cs._cardStarBonusPct || 0))"), 'ze has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs.cs_horong_active) d *= (1 + 0.20 * (1 + (cs._cardStarBonusPct || 0)))"), 'hg has a real star-scaled runtime mechanic');
assert.ok(game.includes("const _stormyGain = Math.min(1 * (1 + (cs._cardStarBonusPct || 0))"), 'sk has a real star-scaled runtime mechanic with a hard cap');
assert.ok(game.includes("cs_jakkCrit && godLevel>0) _critChance += 0.20 * (1 + (window._csState._cardStarBonusPct || 0))"), 'jk has a real star-scaled runtime mechanic');
assert.ok(game.includes("cur + 8 * (1 + (cs._cardStarBonusPct || 0))"), 'dp has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs.cs_minorageOreStacks * 0.08 * (1 + (cs._cardStarBonusPct || 0))"), 'mi has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._executionModeEndTime) d *= (1 + 0.60 * (1 + (cs._cardStarBonusPct || 0)))"), 'ex has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs.cs_goblinLeader && combo >= 25) d *= (1 + 0.20 * (1 + (cs._cardStarBonusPct || 0)))"), 'gl has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._amogBuffEndTime && performance.now() < cs._amogBuffEndTime) d *= (1 + 0.35 * (1 + (cs._cardStarBonusPct || 0)))"), 'ar has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs.cs_critDmgBonus = (cs.cs_critDmgBonus||0) + 0.25 * (1 + (cs._cardStarBonusPct || 0))"), 'ed has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._beelzebubCoinEndTime && performance.now() < cs._beelzebubCoinEndTime) c *= (1 + 0.5 * (1 + (cs._cardStarBonusPct || 0)))"), 'bz has a real star-scaled runtime mechanic');
assert.ok(game.includes("getCardSpecialStarBonus('vr', getCardStar('vr'))"), 'vr has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._atrosusBreakEndTime) {"), 'at has a real star-scaled runtime mechanic');
assert.ok(game.includes("0.12 * (1 + (cs._cardStarBonusPct || 0))"), 'orb has a real star-scaled runtime mechanic');
assert.ok(game.includes("PRESSURE.cooldown - Math.round(1500 * (1 + (cs._cardStarBonusPct || 0)))"), 'ghp has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs.cs_devilingo && isBoss && cs._devilingoCombatStart && Date.now() - cs._devilingoCombatStart <= 15000) d *= (1 + 0.70 * (1 + (cs._cardStarBonusPct || 0)))"), 'dvl has a real star-scaled runtime mechanic');
assert.ok(game.includes("_ladyTraineeDmg || 0) + 0.04 * (1 + (cs._cardStarBonusPct || 0))"), 'ltn has a real star-scaled runtime mechanic');
assert.ok(game.includes("_fwcExtra = Math.round(600 * (1 + (cs._cardStarBonusPct || 0)))"), 'fwc has a real star-scaled runtime mechanic');
assert.ok(game.includes("_analysisStacks * 0.04 * (1 + (cs._cardStarBonusPct || 0))"), 'dtl has a real star-scaled runtime mechanic');
assert.ok(game.includes("cs._gloomStacks * 0.03 * (1 + (cs._cardStarBonusPct || 0))"), 'gus has a real star-scaled runtime mechanic');



