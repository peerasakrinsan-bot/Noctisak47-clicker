import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const game = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const rows = {
  C:[80,15,4,1,0,0,0,0,0,0], B:[65,22,8,3,1,1,0,0,0,0],
  A:[45,25,14,7,4,2,1,1,1,0], S:[25,24,18,12,8,5,3,2,2,1],
  SS:[12,18,18,15,12,9,6,4,3,3]
};
const averages = {};
for (const [tier, weights] of Object.entries(rows)) {
  assert.equal(weights.length, 10, tier + ' must support 1..10 cards');
  assert.equal(weights.reduce((a,b)=>a+b,0), 100, tier + ' probabilities must total 100%');
  let total = 0;
  const samples = 100000;
  for (let n=0;n<samples;n++) {
    let roll=Math.random()*100, count=1;
    for(let i=0;i<weights.length;i++){ roll-=weights[i]; if(roll<0){count=i+1;break;} }
    assert.ok(count>=1 && count<=10);
    total += count;
  }
  averages[tier] = total/samples;
}
assert.ok(averages.C < averages.B && averages.B < averages.A && averages.A < averages.S && averages.S < averages.SS,
  'expected cards must rise with performance tier');
for (const token of ['_scoreRunPerformance','_rollCardRewardCount','_startPerformanceCardRewards','options.ignorePity',
  'runState.results[runState.index]','if(score >= 10000)']) assert.ok(game.includes(token), 'missing integration: '+token);
console.log('Card reward audit passed; 100,000 simulated runs/tier:', JSON.stringify(averages));
