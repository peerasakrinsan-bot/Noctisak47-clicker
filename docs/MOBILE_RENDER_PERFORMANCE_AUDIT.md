# Mobile Rendering Performance Audit — 2026-12-23

## Scope
Reviewed the primary game canvas render path in `src/game.js` and the existing Canvas VFX budget in `src/canvasVfx.js`.

## Finding and fix

### Medium — Boxer canvas over-cleared and over-allocated on high-DPR phones
- The boxer canvas used the device's full `devicePixelRatio`, allowing 3x–4x backing stores on mobile.
- Its draw routine cleared using backing-store dimensions while the context transform was already scaled by DPR. This caused the clear operation to cover a much larger logical rectangle than the visible canvas required.
- **Fixed:** cap boxer canvas DPR at 2, clear using CSS-pixel dimensions, and avoid scheduling a redraw on resize when no image is active.

The DPR cap reduces the backing-store pixel count from 9x–16x CSS pixels (at DPR 3–4) to at most 4x. This is a deterministic canvas allocation reduction, not a measured whole-game FPS claim.

## Existing protections confirmed
- Canvas VFX uses a hard cap of 340 live particles and a capped recycle pool.
- VFX animation schedules another frame only while particles remain.
- Canvas VFX caps its own DPR at 2.5 and clamps frame delta time.
- Existing adaptive particle pressure budgets are already present; no second competing quality controller was added.

## Validation limits
This change requires CI build/smoke validation. No device/browser profiler or repeatable FPS benchmark was available in this pass, so no end-to-end FPS uplift is claimed.

## Recommended follow-up profiling
- Compare Chrome Performance traces on the same Android device, scene, and VFX settings.
- Measure 95th/99th percentile frame time during heavy combat.
- Compare canvas backing-store dimensions and GPU raster workload at DPR 2, 3, and 4.
- Profile 15–30 minute sessions and background/foreground transitions.
