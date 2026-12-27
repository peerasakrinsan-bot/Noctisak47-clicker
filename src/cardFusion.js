// Card duplicate fusion economy and progression — pure, deterministic helpers.
export const CARD_FUSION = Object.freeze({
  maxStars: 5,
  // Copies required for each next star (1→5); progressive but front-loaded.
  duplicateRequirements: Object.freeze([5, 10, 15, 20, 30]),
  // Base Zeny cost for each next star, before rarity multiplier.
  zenyCosts: Object.freeze([2500, 7000, 18000, 45000, 100000]),
  // Cumulative card-specific ability scaling at each star (not global tap damage).
  abilityBonusPct: Object.freeze([0, 0.10, 0.20, 0.30, 0.40, 0.50]),
  // Global passive contribution is capped per stat to prevent 90 owned cards
  // from stacking into runaway damage/economy/OD. Cap = 10% of strongest card base.
  passiveStatCapPct: 0.10,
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

export function getCardStarAbilityBonus(star) {
  const rank = Math.max(0, Math.min(CARD_FUSION.maxStars, Math.floor(Number(star) || 0)));
  return CARD_FUSION.abilityBonusPct[rank];
}

// Bespoke growth curves for trigger-driven cards. Values are mechanic-strength
// multipliers, not the generic 10–50% numeric ability schedule. Each rank is
// strictly stronger; ★0 remains the unchanged base mechanic.
export const CARD_SPECIAL_STAR_GROWTH = Object.freeze({
  zo: Object.freeze([0, 0.15, 0.32, 0.52, 0.76, 1.05]),
  sw: Object.freeze([0, 0.12, 0.26, 0.43, 0.64, 0.90]),
  dg: Object.freeze([0, 0.10, 0.23, 0.39, 0.60, 0.85]),
  hy: Object.freeze([0, 0.12, 0.27, 0.45, 0.68, 0.95]),
  ph: Object.freeze([0, 0.10, 0.22, 0.38, 0.58, 0.82]),
  mt: Object.freeze([0, 0.14, 0.30, 0.50, 0.75, 1.05]),
  dl: Object.freeze([0, 0.11, 0.25, 0.42, 0.64, 0.90]),
  ry: Object.freeze([0, 0.10, 0.22, 0.37, 0.56, 0.80]),
  tk: Object.freeze([0, 0.12, 0.27, 0.46, 0.70, 0.98]),
  ic: Object.freeze([0, 0.13, 0.29, 0.49, 0.74, 1.02]),
  os: Object.freeze([0, 0.10, 0.24, 0.41, 0.63, 0.88]),
  tg: Object.freeze([0, 0.12, 0.27, 0.46, 0.7, 0.98]),
  ak: Object.freeze([0, 0.1, 0.22, 0.37, 0.56, 0.8]),
  th: Object.freeze([0, 0.13, 0.29, 0.49, 0.74, 1.02]),
  bh: Object.freeze([0, 0.11, 0.25, 0.42, 0.64, 0.9]),
  eg: Object.freeze([0, 0.14, 0.31, 0.53, 0.8, 1.1]),
  oh: Object.freeze([0, 0.1, 0.23, 0.4, 0.61, 0.86]),
  ld: Object.freeze([0, 0.1, 0.24, 0.41, 0.63, 0.88]),
  ew: Object.freeze([0, 0.11, 0.25, 0.43, 0.66, 0.92]),
  ze: Object.freeze([0, 0.12, 0.27, 0.46, 0.7, 0.98]),
  hg: Object.freeze([0, 0.1, 0.22, 0.37, 0.56, 0.8]),
  sk: Object.freeze([0, 0.12, 0.27, 0.46, 0.7, 0.98]),
  jk: Object.freeze([0, 0.1, 0.23, 0.4, 0.61, 0.86]),
  dp: Object.freeze([0, 0.12, 0.27, 0.46, 0.7, 0.98]),
  mi: Object.freeze([0, 0.13, 0.29, 0.49, 0.74, 1.02]),
  ex: Object.freeze([0, 0.12, 0.27, 0.46, 0.7, 0.98]),
  gl: Object.freeze([0, 0.11, 0.25, 0.43, 0.66, 0.92]),
  ar: Object.freeze([0, 0.1, 0.23, 0.4, 0.61, 0.86]),
  ed: Object.freeze([0, 0.1, 0.22, 0.37, 0.56, 0.8]),
  bz: Object.freeze([0, 0.11, 0.25, 0.43, 0.66, 0.92]),
  vr: Object.freeze([0, 0.1, 0.23, 0.4, 0.61, 0.86]),
  at: Object.freeze([0, 0.13, 0.29, 0.49, 0.74, 1.02]),
  orb: Object.freeze([0, 0.1, 0.22, 0.37, 0.56, 0.8]),
  ghp: Object.freeze([0, 0.12, 0.27, 0.46, 0.7, 0.98]),
  dvl: Object.freeze([0, 0.11, 0.25, 0.43, 0.66, 0.92]),
  ltn: Object.freeze([0, 0.12, 0.27, 0.46, 0.7, 0.98]),
  fwc: Object.freeze([0, 0.13, 0.29, 0.49, 0.74, 1.02]),
  dtl: Object.freeze([0, 0.11, 0.25, 0.43, 0.66, 0.92]),
  gus: Object.freeze([0, 0.1, 0.23, 0.4, 0.61, 0.86]),
});

export function getCardSpecialStarBonus(cardId, star) {
  const rank = Math.max(0, Math.min(CARD_FUSION.maxStars, Math.floor(Number(star) || 0)));
  const curve = CARD_SPECIAL_STAR_GROWTH[cardId];
  return curve ? curve[rank] : getCardStarAbilityBonus(rank);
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


// Numeric permanent-passive equivalents for trigger/boolean-only cards.
export const CARD_STAR_PASSIVE_OVERRIDES = Object.freeze({
  zo: Object.freeze({ cs_extraTime: 0.05 }),
  sw: Object.freeze({ cs_dmgBonus: 0.08 }),
  tg: Object.freeze({ cs_dmgBonus: 0.45 }),
  ew: Object.freeze({ cs_odChargeBonus: 0.50 }),
  hg: Object.freeze({ cs_dmgBonus: 0.20 }),
  jk: Object.freeze({ cs_critChanceBonus: 0.20, cs_critDmgBonus: 0.15 }),
  dp: Object.freeze({ cs_odChargeBonus: 0.08 }),
  al: Object.freeze({ cs_coinPct: 0.15 }),
  vr: Object.freeze({ cs_dmgBonus: 0.08 }),
  orb: Object.freeze({ cs_dmgBonus: 0.12 }),
});

const CARD_ABILITY_SCALABLE_KEYS = Object.freeze([
  'cs_coinPct', 'cs_comboMilestoneCoin', 'cs_critDmgBonus',
  'cs_comboDecaySlow', 'cs_comboNoReset', 'cs_enemyHpReduce',
  'cs_extraTime', 'cs_dmgBonus', 'cs_critOdCharge', 'cs_combo20Dmg',
  'cs_odCoinBonus', 'cs_critChanceBonus', 'cs_odChargeBonus',
  'cs_koOdCharge', 'cs_breakDuration', 'cs_breakPower',
  'cs_ak47DuplicateChance', 'cs_bossDmgBonus', 'cs_bossCoinPct',
  'cs_wpDuration', 'cs_odTimerOnClick', 'cs_ocaDropBonus'
]);

// Scale only positive numeric card benefits. Boolean mechanics remain unchanged,
// while negative values used as trade-offs are deliberately never amplified.
export function applyCardStarAbilityBonus(state, star) {
  if (!state || typeof state !== 'object') return state;
  const multiplier = 1 + getCardStarAbilityBonus(star);
  if (multiplier === 1) return state;
  for (const key of CARD_ABILITY_SCALABLE_KEYS) {
    const value = state[key];
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      state[key] = value * multiplier;
    }
  }
  return state;
}


export function getCardStarPassiveBase(card) {
  if (!card) return {};
  const base = {};
  try {
    if (typeof card.apply === 'function') card.apply(base);
  } catch {
    return {};
  }
  const overrides = CARD_STAR_PASSIVE_OVERRIDES[card.id];
  if (overrides) {
    for (const [key, value] of Object.entries(overrides)) {
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        base[key] = Math.max(typeof base[key] === 'number' ? base[key] : 0, value);
      }
    }
  }
  return base;
}

// Permanent star passives: every owned card contributes only the star-scaled
// portion of its positive numeric ability. The card's full base ability remains
// tied to the normal Active Card selection. Boolean/trigger mechanics and
// negative trade-offs are deliberately excluded to avoid starting 90 card
// timers or activating mutually exclusive mechanics at once.
export function applyOwnedCardStarPassives(state, cards, unlockedCardIds, cardStars) {
  if (!state || typeof state !== 'object' || !Array.isArray(cards)) return state;
  const unlocked = new Set(Array.isArray(unlockedCardIds) ? unlockedCardIds : []);
  const passiveTotals = Object.create(null);
  const strongestBaseByKey = Object.create(null);

  for (const card of cards) {
    if (!card || !unlocked.has(card.id) || typeof card.apply !== 'function') continue;
    const star = cardStars && cardStars[card.id];
    const bonusPct = getCardStarAbilityBonus(star);
    if (bonusPct <= 0) continue;

    const base = getCardStarPassiveBase(card);

    for (const key of CARD_ABILITY_SCALABLE_KEYS) {
      const value = base[key];
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) continue;
      passiveTotals[key] = (passiveTotals[key] || 0) + value * bonusPct;
      strongestBaseByKey[key] = Math.max(strongestBaseByKey[key] || 0, value);
    }
  }

  for (const [key, bonus] of Object.entries(passiveTotals)) {
    if (bonus > 0 && Number.isFinite(bonus)) {
      const cap = strongestBaseByKey[key] * CARD_FUSION.passiveStatCapPct;
      const cappedBonus = Math.min(bonus, cap);
      state[key] = (typeof state[key] === 'number' ? state[key] : 0) + cappedBonus;
    }
  }
  return state;
}

// Preview the permanent contribution granted by one card's current/next star.
export function getCardStarPassivePreview(card, star) {
  if (!card || typeof card.apply !== 'function') return {};
  const bonusPct = getCardStarAbilityBonus(star);
  if (bonusPct <= 0) return {};
  const base = getCardStarPassiveBase(card);
  const preview = {};
  for (const key of CARD_ABILITY_SCALABLE_KEYS) {
    const value = base[key];
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      preview[key] = Math.min(value * bonusPct, value * CARD_FUSION.passiveStatCapPct);
    }
  }
  return preview;
}
