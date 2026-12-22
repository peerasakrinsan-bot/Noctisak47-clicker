// Combat VFX composition regression audit (Node only).
// Run with: npm run combat-vfx-audit
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const canvas = readFileSync(join(root, 'src/canvasVfx.js'), 'utf8');
const game = readFileSync(join(root, 'src/game.js'), 'utf8');
const checks = [
  ['combat VFX helper is exported through the public CanvasVFX API', /spawnCombatImpactVfx,/.test(canvas) && /function spawnCombatImpactVfx\(/.test(canvas)],
  ['normal hits use a restrained spark burst', /spawnCanvasVfx\('spark', \{ x: ox, y: oy, count: 3/.test(canvas)],
  ['critical hits have a distinct slash and spark composition', /spawnCanvasVfx\('slash',[\s\S]{0,180}count: 2/.test(canvas) && /count: 9, color: '#ffbd69'/.test(canvas)],
  ['Overdrive hits use a distinct streak and gold spark composition', /if \(isOverdrive\)[\s\S]{0,300}spawnCanvasVfx\('streak'/.test(canvas) && /#ffcf69/.test(canvas)],
  ['signature effects respect reduced motion and intensity', /if \(!_reduced && _intensity > 0\.5\)/.test(canvas) && /if \(!_ensure\(\) \|\| _hidden \|\| _intensity <= 0\) return/.test(canvas)],
  ['impact composition keeps a bounded rapid-tap cadence', /CLICK_VFX_TIMING[\s\S]{0,300}gateMs: 12/.test(canvas) && /now - _lastCombatImpactAt < CLICK_VFX_TIMING\.gateMs/.test(canvas)],
  ['game invokes the composition once in the batched visual path', /function _flushTickVisuals\(\)[\s\S]{0,1900}CV\.spawnCombatImpactVfx/.test(game)],
  ['weak-point cyan pierce remains the exclusive hit effect', /if\(!_tv\.isWp\) \{[\s\S]{0,900}spawnCombatImpactVfx/.test(game)],
  ['combat VFX integration does not change damage or save APIs', !/applyBossDamage|applyDamage|markSaveDirty|doSave\(/.test(canvas.slice(canvas.indexOf('function spawnCombatImpactVfx'), canvas.indexOf('// ── PUBLIC API')))],
];
let failures = 0;
for (const [name, pass] of checks) { console.log((pass ? '✅ ' : '❌ ') + name); if (!pass) failures++; }
console.log(`\\n${failures ? '❌' : '✅'} Combat VFX audit: ${checks.length - failures}/${checks.length} checks passed`);
process.exit(failures ? 1 : 0);
