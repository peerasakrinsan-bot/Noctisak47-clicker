import assert from 'node:assert/strict';
import { getOcaInventoryBatchRemaining, hasOcaInventoryBatchNext } from '../src/ocaInventoryFlow.js';

// Last STANDARD ticket was just consumed. Other grades remain, but this batch must end.
const ticketsAfterLastStandard = { standard: 0, premium: 4, elite: 2 };
assert.equal(getOcaInventoryBatchRemaining('standard', ticketsAfterLastStandard), 0);
assert.equal(hasOcaInventoryBatchNext('standard', ticketsAfterLastStandard), false,
  'OPEN NEXT must stay hidden when the active grade is exhausted, even if other grades remain');
assert.equal(getOcaInventoryBatchRemaining('premium', ticketsAfterLastStandard), 4,
  'other ticket inventories remain untouched and available for a separate opening flow');

// Same-grade continuation remains available while that grade has tickets.
const ticketsWithStandardRemaining = { standard: 1, premium: 4, elite: 2 };
assert.equal(hasOcaInventoryBatchNext('standard', ticketsWithStandardRemaining), true);
assert.equal(getOcaInventoryBatchRemaining('unknown', ticketsAfterLastStandard), 0);
assert.equal(hasOcaInventoryBatchNext('unknown', ticketsAfterLastStandard), false);

console.log('OCA inventory batch flow tests passed.');
