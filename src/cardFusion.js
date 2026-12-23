// Card duplicate fusion economy and progression — pure, deterministic helpers.
export const CARD_FUSION = Object.freeze({
  maxStars: 5,
  // Copies required for each next star (1→5); progressive but front-loaded.
  duplicateRequirements: Object.freeze([5, 10, 15, 20, 30]),
  // Base Zeny cost for each next star, before rarity multiplier.
  zenyCosts: Object.freeze([2500, 7000, 18000, 45000, 100000]),
  // Cumulative universal tap-damage bonus at each star.
  starBonusPct: Object.freeze([0, 0.05, 0.15, 0.25, 0.375, 0.50]),
  rarityCostMultiplier: Object.freeze({ standard: 1, premium: 1.5, elite: 2.5, mythic: 4 }),
  maxStarDuplicateZeny: Object.freeze({ standard: 100, premium: 800, elite: 3000, mythic: 10000 }),
});

export function normalizeCardFusionState(save, validCardIds) {
  const ids = validCardIds == null ? null : (validCardIds instanceof Set ? validCardIds : new Set(validCardIds));
  for (const key of ['cardCopies', 'cardStars']) {
    if (!save[key] || typeof save[key] !== 'object' || Array.isArray(save[key])) save[key] = {};
    for (const id of Object.keys(save[key])) {
      const value = Math.max(0, Math.floor(Number(save[key][id]) || 0));
      if (ids && !ids.has(id)) delete save[key][id];
      else save[key][id] = key === 'cardStars' ? Math.min(CARD_FUSION.maxStars, value) : value;
    }
  }
  return save;
}

export function getCardStarBonus(star) {
  const rank = Math.max(0, Math.min(CARD_FUSION.maxStars, Math.floor(Number(star) || 0)));
  return CARD_FUSION.starBonusPct[rank];
}

export function getCardFusionCost(nextStar, rarity = 'standard') {
  const rank = Math.floor(Number(nextStar) || 0);
  if (rank < 1 || rank > CARD_FUSION.maxStars) return 0;
  const base = CARD_FUSION.zenyCosts[rank - 1];
  const multiplier = CARD_FUSION.rarityCostMultiplier[rarity] || 1;
  return Math.round(base * multiplier);
}

export function getCardFusionRequirement(nextStar) {
  const rank = Math.floor(Number(nextStar) || 0);
  if (rank < 1 || rank > CARD_FUSION.maxStars) return 0;
  return CARD_FUSION.duplicateRequirements[rank - 1];
}

export function getMaxStarDuplicateZeny(rarity) {
  return CARD_FUSION.maxStarDuplicateZeny[rarity] || CARD_FUSION.maxStarDuplicateZeny.standard;
}
