# Special Card Star Bonus Design — 39 Trigger Cards

Status: IMPLEMENTATION IN PROGRESS — all 39 cards have immutable, monotonic, card-specific star curves and per-card Awakening previews. Runtime hooks and regression coverage are being completed; this document is not a claim of full completion.

## Non-negotiable rules

- This specification covers the 39 cards whose `apply()` currently enables a Boolean/trigger mechanic rather than a directly scalable numeric ability.
- Do not force the generic +10%/+20%/+30%/+40%/+50% schedule onto special mechanics.
- Each card has its own nonlinear ★1–★5 progression curve. Every rank must strictly improve that card's positive special mechanic.
- ★0 preserves the exact existing base mechanic. Curves may use mechanic-appropriate values, stack gains, duration, proc rewards, payout, or strength; never use a generic blanket damage multiplier.
- Never reduce or replace any current base value. Existing caps, cooldowns, duration, costs, trade-offs and conditions remain unchanged unless a row explicitly says the positive cap grows.
- Never amplify a negative trade-off. Never scale unrelated mechanics or permanent passive contributions.
- Use integer-safe rounding and clamp only to avoid invalid values; do not silently lower the existing base.
- The rank bonus must be applied exactly once when building active-card runtime state. It must not mutate CARD_POOL definitions or saved data.

## Per-card design

> The numeric ★1–★5 examples in the table below are legacy design examples, not the implemented progression values. The source of truth is `CARD_SPECIAL_STAR_GROWTH` in `src/cardFusion.js`: each card has its own nonlinear rank curve, and the Awakening panel previews the same curve. Do not reintroduce a fixed 10–50% schedule from the examples below.


| ID | Card | Special star bonus (★1 → ★5) | Existing mechanic to scale | Guardrail |
|---|---|---|---|---|
| zo | ZOOMBIE | KO time gain +10% → +50% per proc | +0.05s per KO becomes +0.055s → +0.075s | Keep existing +5s run cap; do not change KO condition. |
| sw | SKILL WORKER | Combo-tier damage bonus +10% → +50% | +8% per 10 Combo tier becomes +8.8% → +12%; 3-tier cap unchanged | Do not change tier thresholds or combo requirement. |
| dg | DOPPELGANGER | Shadow strike damage +10% → +50% | 45% base shadow hit becomes 49.5% → 67.5%; crit-shadow 60% scales in parallel | Keep delay, trigger frequency and crit chance unchanged. |
| hy | HYDRA | Per-head AK47/BREAK bonuses +10% → +50% | +20% AK47 and +10% BREAK per head scale to +22/+11 through +30/+15 | Keep 3-head cap and burst trigger unchanged. |
| ph | FREEONI | OD hit-stack gain +10% → +50% | +4% damage per OD AK47 hit becomes +4.4% → +6% | Keep +40% stack cap, FREE MODE, OD grant and combo penalty unchanged; scale cap proportionally only if needed to let all stacks count. |
| tg | TURTLE SHOGUN | Shogun Stance positive effects +10% → +50% | +45% stance damage and +25% BREAK gain become +49.5/+27.5 through +67.5/+37.5 | Keep 6s duration, 12s cooldown and faster combo decay trade-off unchanged. |
| ak | ABYSMELL KNIGHT | Execute reward +10% → +50% | Zeny reward +30% becomes +33% → +45%; execute readiness duration can scale only if current implementation has an explicit numeric reward duration | Never change boss HP execute threshold or Combo 30 trigger. |
| th | THANABROS | Thanatos Phase damage/time extension +10% → +50% | Phase damage ×2 becomes ×2.2 → ×3; AK47 OD-time extension +1s becomes +1.1s → +1.5s | Keep base AK47 ×2.5, phase duration and combo-reset trade-off unchanged. |
| bh | BAPHOBET | Blood Money payout multiplier +10% → +50% | Chain payout multiplier increment scales; per-bomb hard cap remains | Do not change AK47 cooldown removal, devil tax chance or tax goal. |
| eg | EDGEGA | Lv.2 burst uptime +10% → +50% | 5s burst becomes 5.5s → 7.5s | Keep 15s cadence and permanent Lv.1 lock unchanged. |
| os | NOSIRIS | Judgment positive effects +10% → +50% | Judgment damage and Zeny ×2 become ×2.2 → ×3 | Keep 5 Soul threshold, 8s duration and one-time death-prevention condition unchanged. |
| mt | MISSSTRESS | OD click rewards +10% → +50% | Zeny +12 becomes +13.2 → +18; OD timer +0.35s becomes +0.385s → +0.525s | Keep 0.3s ICD and +4s per-OD timer cap; do not amplify any drain/trade-off. |
| oh | COKE ZERO | OD-end damage stack +10% → +50% | +15% per OD end becomes +16.5% → +22.5% | Keep existing +90% total stack cap and OD charge multiplier unchanged. |
| ld | LORD OF DEBT | Positive forbidden-contract reward +10% → +50% | Scale only positive effect payloads of the selected contract | Never scale debt stack, faster combo decay, contract frequency or any negative payload. |
| ew | ELDER WEEBLOW | Combo-gated OD charge multiplier bonus +10% → +50% | Existing ×1.5 becomes ×1.55 → ×1.75 | Keep Combo ≥25 condition unchanged. |
| ze | XENORC | OD-consumption damage stack gain +10% → +50% | +6% per OD becomes +6.6% → +9% | Keep 3-stack cap and BREAK reset unchanged. |
| hg | WRONG (HORONG) | Positive survival/defense benefit +10% → +50% | Scale only the positive effect explicitly identified in its current runtime implementation | Never amplify its time/other trade-off; do not infer a stat from the card name. |
| ry | RAYTRICK | Low-enemy-HP damage bonus +10% → +50% | +15% becomes +16.5% → +22.5% | Keep HP ≤60% threshold and reset-on-KO behavior unchanged. |
| tk | TAO FUNKA | Funk Fever positive effects +10% → +50% | +45% damage and +20% Crit become +49.5/+22 through +67.5/+30 | Keep 5s duration, 10s cooldown and Combo gain condition unchanged. |
| ic | INCANTATION SCAMURAI | Contract positive effects +10% → +50% | +70% damage and +20% BREAK gain become +77/+22 through +105/+30 | Keep 6s duration, 18s cooldown, spawn bonus and Combo threshold unchanged. |
| sk | STORMYNITE | Storm Charge extension reward +10% → +50% | +1s per 12 clicks becomes +1.1s → +1.5s | Keep 6s initial duration and +3s per-OD extension cap unchanged. |
| dl | DORK LORD | Night Stack positive effects +10% → +50% | +6% damage and +4% BREAK per stack become +6.6/+4.4 through +9/+6 | Keep 5-stack cap and 15s stack cadence unchanged. |
| jk | JACKED | OD/BREAK critical bonuses +10% → +50% | OD Crit +20%, Crit DMG +15%, BREAK Crit +8% scale proportionally | Keep OD/BREAK conditions unchanged. |
| dp | DEMON FUNGUS | Every-fifth-KO OD reward +10% → +50% | +8% OD charge becomes +8.8% → +12% | Keep 5-KO threshold unchanged. |
| mi | MINORAGE | Ore Crack positive payload +10% → +50% | +8% damage per Ore Crack and +20% BREAK damage per consumed stack scale proportionally | Keep 3-stack cap, click thresholds, RAGE RUSH duration and HP condition unchanged. |
| ex | EXECUSIONER | Execution Mode positive payload +10% → +50% | +60% damage and +35% BREAK damage become +66/+38.5 through +90/+52.5 | Keep 5s duration and 18s cooldown unchanged. |
| gl | GOBLIN WEEBER | Weeb Focus positive payload +10% → +50% | OD gain +35% and Crit +20% become +38.5/+22 through +52.5/+30 | Keep Combo thresholds, free-click ICD and 5s duration unchanged. |
| ar | AMOG RA | Blessed outcome positive payload +10% → +50% | Blessed damage +35% and Crit +20% become +38.5/+22 through +52.5/+30 | Keep 70/30 roll, 5s duration, cooldown and SUS penalties unchanged. |
| ed | WEEBVIL DUDE | Otaku Awakening positive payload +10% → +50% | Scale only positive Awakening rewards after first BREAK | Never increase initial -6s time penalty. Keep unlock condition unchanged. |
| bz | BEELZEBRUH | Corruption reward payout +10% → +50% | Max-corruption BREAK Zeny multiplier ×1.5 becomes ×1.55 → ×1.75; OCA reward +50% becomes +55% → +75% | Keep corruption gain, max threshold and all trade-offs unchanged. |
| vr | VALKYRIZZ | Rolled Elite effect effectiveness +10% → +50% | Apply rank bonus to the positive numeric payload of the currently rolled Elite effect | Do not alter Elite pool odds, reroll timing or replace the current roll. |
| at | ATROSUS | Resonance damage +10% → +50% | Resonance ×1.6 becomes ×1.66 → ×2.0; Mastery ×2 becomes ×2.1 → ×3.0 | Keep duration, Crit extension, 3-Resonance mastery trigger unchanged. |
| orb | ORC BADDY | OD-threshold damage bonus +10% → +50% | +12% becomes +13.2% → +18% | Keep ≥70% OD condition and 20% faster OD drain trade-off unchanged. |
| ghp | GHOSTPING | Missed-AK47 BREAK acceleration +10% → +50% | 1.5s per miss becomes 1.65s → 2.25s; BREAK damage +55% and progress +15% scale proportionally | Keep 6-miss cap and BREAK condition unchanged. |
| dvl | DEVILINGO | Opening-window positive payload +10% → +50% | Boss damage +70%, Zeny +30%, AK47 spawn speed +20% scale proportionally | Keep 15s window and post-window CURSED PANIC penalty unchanged. |
| ltn | LADY TRAINEE | OD-entry damage stack +10% → +50% | +4% per OD stack becomes +4.4% → +6% | Keep +60% base stack cap and 10-stack Spotlight trigger; Spotlight OD charge reward may scale separately only after runtime verification. |
| fwc | FALLEN WECHAT | Overloaded BREAK positive payload +10% → +50% | Damage +60%, BREAK progress +20%, window +0.6s become +66/+22/+0.66 through +90/+30/+0.9 | Keep full-OD trigger, cooldown and OD reset unchanged. |
| dtl | DETAILED | Analysis Stack BREAK damage +10% → +50% | +4% damage per Analysis Stack becomes +4.4% → +6% | Keep 8-stack cap, analysis trigger, doubled BREAK properties and post-BREAK Critical Analysis unchanged unless separately scaled as positive payload. |
| gus | GLOOM UNDER SIDE | Obsession Stack positive payload +10% → +50% | +3% damage/Zeny/BREAK per stack becomes +3.3% → +4.5% | Keep 20-stack cap and timer-drain trade-off unchanged. |

## Implementation contract

1. Keep one dedicated immutable per-card special-growth table keyed by exact card ID; all 39 cards must be represented.
2. Derive rank from the existing star-rank helper; do not duplicate rank arrays.
3. Route each card's own mechanic through its own scaling value at the point where that mechanic is actually consumed. A curve existing in the table does not count as runtime implementation.
4. Keep all negative values and trade-offs outside the scaling helper.
5. Do not mutate base card definitions or saved data; derive the selected-card factor once when active runtime state is built.
6. Render exact per-card scaled values in CARD POWER SCALING, not a generic estimate. If a special mechanic cannot be represented accurately yet, explicitly mark it as pending rather than showing a false estimate.
7. For VALKYRIZZ and LORD OF DEBT, scale only the current positive rolled payload, not the pool or negative outcome.
8. For any card whose current implementation cannot be mapped unambiguously to a positive runtime payload (especially WRONG/HORONG), stop and audit that implementation before coding; never guess.

## Required QA before merge

- Test every listed card at ★0–★5: all five rank steps must be monotonic and must affect its real runtime mechanic.
- Verify every existing base value at ★0 is byte-for-byte/effectively identical to main.
- Verify negative trade-offs are identical at all star ranks.
- Verify caps, cooldowns, durations, triggers, and stack reset rules remain intact unless the design row explicitly scales the positive payload.
- Verify active-card switch/reload does not double-apply bonuses.
- Verify UI values equal runtime values.
- Run build, syntax, card-fusion, combat, save/cloud regression audits.
- Do not merge until all checks pass.
