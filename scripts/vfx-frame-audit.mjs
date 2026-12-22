// ── Canvas VFX frame-time quality governor audit (Node only) ────────────────
// Guards the frame sampler against browser scheduling stalls. A long frame
// (e.g. background-tab throttling) must not be interpreted as sustained low FPS.
// The renderer still clamps simulation dt to MAX_DT for stable particle motion.
//
// Run with: npm run vfx-frame-audit

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'src/canvasVfx.js'), 'utf8');
const checks = [
  ['raw frame delta is measured before clamping',
    /const rawDt = _last \? \(ts - _last\) \/ 1000 : 0\.016/.test(src)],
  ['simulation delta remains clamped to MAX_DT',
    /const dt = Math\.min\(Math\.max\(rawDt, 0\.001\), MAX_DT\)/.test(src)],
  ['FPS EMA ignores large scheduling gaps',
    /rawDt > 0 && rawDt <= 0\.1 && !_autoDownscaled && _intensity > 0\.4/.test(src)],
  ['large frame gaps reset the low-FPS timer',
    /else if \(rawDt > 0\.1\)[\s\S]{0,260}_lowFpsStart = 0/.test(src)],
  ['quality downscale still requires sustained low FPS',
    /ts - _lowFpsStart > 3000/.test(src)],
  ['VFX quality governor stays cosmetic and isolated',
    !/\b(save|roundCoins|applyDamage|applyBossDamage)\s*\./.test(src)],
];

let failures = 0;
for (const [name, pass] of checks) {
  console.log((pass ? '✅ ' : '❌ ') + name);
  if (!pass) failures++;
}
console.log(`\\n${failures ? '❌' : '✅'} VFX frame audit: ${checks.length - failures}/${checks.length} checks passed`);
process.exit(failures ? 1 : 0);
