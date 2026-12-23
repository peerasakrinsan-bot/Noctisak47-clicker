# Mobile Rendering Performance Audit — 2026-12-23

## Scope
Static review of the current rendering CSS and game/VFX loop entry points in the Vanilla JS + Vite PWA.

## Implemented: remove unnecessary permanent compositor hints
- Removed `will-change: transform` and the forced `translateZ(0)` promotion from the full-screen `#gameRoot`.
- Removed `will-change: background-image` from the static `#bg` layer.
- Kept the original background declaration, dimensions, containment, and all gameplay/rendering behavior unchanged.

### Rationale
The game root covers the entire viewport. Permanently promoting that full-screen subtree can reserve a large compositor surface on mobile GPUs and increase memory/bandwidth pressure without proving that the root itself is animated. The background image is static, so hinting that its background image will change can also encourage needless resource reservation. Browsers remain free to promote elements that actually animate.

## Existing safeguards observed
- Canvas VFX render loop starts only when particles exist and stops when the particle list empties.
- Canvas VFX uses bounded particle storage and caps frame delta after stalls.
- Main combat timer uses measured elapsed time rather than assuming every interval fires exactly on schedule.

## Validation limits
This was a static, low-risk rendering optimization. No device-level FPS or GPU memory measurements were available in this pass. Do not interpret this change as a measured FPS increase. Validate on Android Chrome/WebView using identical scenes before and after:
1. Idle menu for 60 seconds.
2. Heavy combat with dense VFX for 3 minutes.
3. Repeat battle → result → menu transitions.
4. Compare median and 95th-percentile frame time, dropped frames, and GPU memory if tooling exposes it.

## Preserved
- No changes to game logic, combat timing, VFX counts, visual assets, save data, or PWA behavior.
