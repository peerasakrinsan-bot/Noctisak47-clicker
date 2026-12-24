const OCA_TICKET_TYPES = new Set(['standard', 'premium', 'elite']);

/** Return only the remaining count for the active ticket type. Never fall back to another type. */
export function getOcaInventoryBatchRemaining(type, tickets) {
  if (!OCA_TICKET_TYPES.has(type) || !tickets) return 0;
  return Math.max(0, Number(tickets[type]) || 0);
}

/** Whether OPEN NEXT may continue the current batch using the same ticket type. */
export function hasOcaInventoryBatchNext(type, tickets) {
  return getOcaInventoryBatchRemaining(type, tickets) > 0;
}
