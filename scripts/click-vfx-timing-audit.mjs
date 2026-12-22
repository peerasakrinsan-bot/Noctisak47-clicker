// Clicker VFX timing contract — cosmetic regression guard.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const canvas = readFileSync(join(root, 'src/canvasVfx.js'), 'utf8');
const game = readFileSync(join(root, 'src/game.js'), 'utf8');
const styles = readFileSync(join(root, 'src/styles.css'), 'utf8');
const checks = [
  ['rapid click gate', canvas.includes('gateMs: 12')],
  ['normal tap has immediate and 32ms follow-up layers', canvas.includes('follow: 0.032') && canvas.includes('count: 3, color, dur: CLICK_VFX_TIMING.normal.life') && canvas.includes("count: 2, color: '#ffffff'") && canvas.includes('delay: stagger(CLICK_VFX_TIMING.normal.follow)')],
  ['critical sequence uses 32ms sparks and 52ms pulse', canvas.includes('spark: 0.032, pulse: 0.052') && canvas.includes('delay: stagger(CLICK_VFX_TIMING.critical.spark)') && canvas.includes('delay: CLICK_VFX_TIMING.critical.pulse')],
  ['Overdrive sequence uses 30ms sparks and 55ms pulse', canvas.includes('spark: 0.030, pulse: 0.055') && canvas.includes('delay: stagger(CLICK_VFX_TIMING.overdrive.spark)') && canvas.includes('delay: CLICK_VFX_TIMING.overdrive.pulse')],
  ['reduced motion removes stagger and pulse', canvas.includes('const stagger = (seconds) => _reduced ? 0 : seconds') && canvas.includes("if (!_reduced && _intensity > 0.5) spawnCanvasVfx('pulse'")],
  ['damage aggregation window is 80ms', game.includes('const HIT_NUM_AGG_WINDOW = 80')],
  ['damage number lifetimes align with animation durations', game.includes('hitCount > 1 ? 520 : (isGun ? 480 : 420)') && game.includes('reduceFlash ? 440 : 550')],
  ['damage number CSS timing is 420/480/520/550ms', styles.includes('animation:floatUp 0.42s') && styles.includes('animation:floatUpOD 0.48s') && styles.includes('animation:floatUpAgg 0.52s') && styles.includes('animation:critAnim 0.55s')],
  ['combo milestone punch is 220ms', styles.includes('animation:comboPop 0.22s') && styles.includes('scale(1.16)')],
  ['combat VFX timing stays cosmetic', !['applyDamage', 'applyBossDamage', 'markSaveDirty', 'doSave('].some(token => canvas.slice(canvas.indexOf('const CLICK_VFX_TIMING'), canvas.indexOf('// ── PUBLIC API')).includes(token))]
];
let failures = 0;
for (const [name, pass] of checks) { console.log((pass ? 'PASS ' : 'FAIL ') + name); if (!pass) failures++; }
console.log(`${failures ? 'FAIL' : 'PASS'} Click VFX timing audit: ${checks.length - failures}/${checks.length}`);
process.exit(failures ? 1 : 0);
