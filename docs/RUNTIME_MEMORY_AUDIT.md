# Runtime Memory Audit — 2026-12-23

## Scope
Reviewed the current Vanilla JS/Vite runtime entry points and the primary transient-effect and Boss Loop Hero modules:
- `src/game.js`
- `src/canvasVfx.js`
- `src/cardVfx.js`
- `src/bossLoopHero.js`
- `src/installPrompt.js`

This is a targeted static audit, not a heap-profile measurement. No browser heap snapshots or long-session device profiling were available during this pass.

## Findings and actions

### High — unbounded in-memory Boss Loop Hero battle log
- `battleLog()` appended every line to `battle.log`, while the visible DOM log independently removed old rows after 12.
- Long battles could therefore retain a growing history that the UI no longer displayed.
- **Fixed:** retain only the newest 40 in-memory entries. The visible 12-line log and battle behavior remain unchanged.

### Low — transient VFX already have explicit bounds
- Canvas VFX live particles are capped by `MAX_PARTICLES = 340`; the recycle pool is also capped at 340.
- Burst timestamps are trimmed against a 520 ms rolling window when new bursts arrive.
- Card VFX element pool is capped at 16.
- No additional pooling or behavior change was justified by static inspection.

### Low — audio resource collections are structurally bounded
- Decoded SFX buffers are keyed by the fixed `SFX_FILES` map.
- Concurrent source queues are keyed by SFX ID and constrained by each call's `maxOverlap` policy; ended sources are removed from their queues.
- No broad audio cache eviction was added because the cache is a small fixed asset set and evicting buffers would cause repeated fetch/decode work.

### Low — event and animation lifecycle
- Main game modules register most global listeners once at module initialization.
- Canvas VFX has a single requestAnimationFrame loop that stops when no particles remain and clears transient particles on tab hide.
- The install prompt module is initialized once from the app entry point.
- Repeated mount/unmount profiling is still recommended on real devices; static review alone cannot establish detached-DOM leaks.

## Validation
- Run repository build and smoke checks in CI for this change.
- No gameplay formulas, saves, card progression, combat timing, or VFX appearance were intentionally changed.

## Remaining verification
- Capture Chrome/Android heap snapshots before and after repeated menu → battle → result → menu cycles.
- Observe heap after 10–20 minutes of rapid combat/VFX and after background/foreground transitions.
- Confirm detached DOM node count returns to baseline after closing overlays.
