// Dedicated progression for six cards whose identity is built around unique mechanics.
export const SPECIAL_AWAKENING_CARDS = Object.freeze(['hy','dk','bh','os','gb','ld']);
export function getSpecialAwakening(cardId, star = 0) {
  const r = Math.max(0, Math.min(5, Math.floor(Number(star) || 0)));
  const values = {
    hy: { breakPerHead: .10+r*.01, wpPerHead: .20+r*.02, burstScore: 500+r*100, burstDurationMs: 4000+r*200, spawnDelayMultiplier: .80-r*.01 },
    dk: { treasureWindowMs: 2200+r*100, bossBurstPct: .15+r*.01, normalBurstMultiplier: 1.50+r*.10, plunderZenyMultiplier: 1+r*.05, odGain: 12+r },
    bh: { bloodChainBase: 4, bloodChainStep: 1.50+r*.10, bombCap: 30000, devilTaxMin: .40, devilTaxMax: .60 },
    os: { stackZeny: 25+r*5, judgmentDurationMs: 8000+r*400, judgmentDamageMultiplier: 2+r*.05, judgmentZenyMultiplier: 2+r*.05, deathDefySeconds: 15+r },
    gb: { baseZenyMultiplier: 3+r*.10, rushZenyMultiplier: 9+r*.20, rushClickZeny: 8+r*.4, rushDurationMs: 12000, rushCooldownMs: 14000 },
    ld: { contractIntervalMs: 10000, contractDurationMs: 8000+r*200, positiveEffectMultiplier: 1+r*.04, maxDebtStacks: 5 }
  };
  return values[cardId] || null;
}
export function scaleLordOfDebtPositiveEffects(state, multiplier) {
  if (!state || typeof state !== 'object') return state;
  const keys = ['_lod_bossDmg','_lod_breakDmg','_lod_akSpawnFast','_lod_breakWinBonus','_lod_breakGaugeBonus','_lod_zenyBonus','_lod_odGainBonus','_lod_odDmgBonus','_lod_comboGainBonus','_lod_critDmgBonus','_lod_dmgBonus','_lod_wpDurationBonus','_lod_wpSizeBonus','_lod_wpRewardBonus','_lod_breakPowerBonus','_lod_critBonus'];
  for (const key of keys) if (typeof state[key] === 'number' && Number.isFinite(state[key]) && state[key] > 0) state[key] *= multiplier;
  return state;
}
