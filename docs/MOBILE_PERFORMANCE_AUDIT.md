# Performance Audit — Mobile Rendering Pass

Date: 2026-12-23

## Scope inspected
- `src/canvasVfx.js`: canvas backing-store sizing, particle caps, visibility handling, animation-frame lifecycle, and existing low-FPS response.
- `src/cardVfx.js`: reviewed for additional frame-loop work; no safe change justified in this pass.
- `src/game.js`: reviewed main canvas scheduling and high-frequency timer/animation entry points.

## Finding and change

### Medium — oversized Canvas 2D backing store on high-DPR phones
The shared combat VFX canvas previously allowed a device-pixel ratio up to 2.5. Backing-store pixel count scales with DPR squared, so a 2.5x backing store can allocate and clear 6.25 pixels per CSS pixel. Capping at 2.0 reduces that maximum to 4 pixels per CSS pixel: up to 36% fewer backing-store pixels for the canvas clear/draw workload on devices that previously hit the 2.5 cap.

**Implemented:** lower `MAX_DPR` from 2.5 to 2.0 in `src/canvasVfx.js`. CSS layout size, coordinates, particle lifetimes, combat logic, and save data are unchanged.

## Existing safeguards retained
- Canvas particle hard ceiling: 340.
- Dynamic soft particle caps under heavy combat / focus / low VFX intensity.
- VFX animation loop runs only while live particles exist.
- Hidden-tab handling cancels the VFX animation frame and clears transient particles.
- Existing low-FPS sampling/downscale path remains unchanged.

## Validation and limits
This is a targeted source audit and low-risk rendering optimization. The repository CI build and smoke tests should be used to validate the change. No real-device FPS, frame-time, GPU, or heap measurements were available in this pass; therefore no FPS uplift is claimed.

## Recommended follow-up profiling
1. Compare identical 60-second high-combat scenes on the same Android device before/after.
2. Record median and 95th-percentile frame time, dropped frames, and battery/thermal behavior.
3. Repeat at DPR 1, 2, and 3 device classes and verify VFX remain crisp enough.
4. If frame time remains high, profile the main gameplay update/render path before changing simulation cadence or combat logic.
