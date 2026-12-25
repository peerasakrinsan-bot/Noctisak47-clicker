import assert from 'node:assert/strict';
import { getOcaInventoryBatchRemaining, hasOcaInventoryBatchNext } from '../src/ocaInventoryFlow.js';

for (const type of ['standard', 'premium', 'elite']) {
  const tickets = { standard: 3, premium: 3, elite: 3 };
  assert.equal(getOcaInventoryBatchRemaining(type, tickets), 3);
  assert.equal(hasOcaInventoryBatchNext(type, tickets), true);

  // Three successful card taps consume one ticket each: 3 -> 2 -> 1 -> 0.
  for (const expected of [2, 1, 0]) {
    tickets[type]--;
    assert.equal(getOcaInventoryBatchRemaining(type, tickets), expected,
      `${type} ticket count should reach ${expected}`);
    assert.equal(hasOcaInventoryBatchNext(type, tickets), expected > 0,
      `OPEN NEXT visibility should match remaining ${type} tickets`);
  }
  assert.equal(tickets[type], 0);
}

// Exhausting one grade never borrows another grade's tickets.
const mixed = { standard: 0, premium: 4, elite: 2 };
assert.equal(getOcaInventoryBatchRemaining('standard', mixed), 0);
assert.equal(hasOcaInventoryBatchNext('standard', mixed), false);
assert.equal(getOcaInventoryBatchRemaining('premium', mixed), 4);
assert.equal(hasOcaInventoryBatchNext('elite', mixed), true);
assert.equal(getOcaInventoryBatchRemaining('unknown', mixed), 0);
assert.equal(hasOcaInventoryBatchNext('unknown', mixed), false);

console.log('OCA Standard/Premium/Elite 3→2→1→0 batch tests passed.');
