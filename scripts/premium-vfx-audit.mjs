// Premium procedural VFX contract — visual quality + performance regression guard.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const canvas = readFileSync(join(root, 'src/canvasVfx.js'), 'utf8');
const checks = [
  ['shared tapered blade renderer is present', canvas.includes('function _drawTaperedBlade(') && canvas.includes('quadraticCurveTo(w * 0.38')],
  ['spark particles render as velocity-oriented tapered shards', canvas.includes('function _drawSparkShard(') && canvas.includes('_drawSparkShard(ctx, p,')],
  ['shockwaves use irregular organic wavefront geometry', canvas.includes('function _drawOrganicWave(') && canvas.includes('_drawOrganicWave(ctx, p.x, p.y, r, p.color')],
  ['slash no longer uses rectangular fill geometry', /case 'slash':[\\s\\S]{0,900}_drawTaperedBlade/.test(canvas) && !/case 'slash':[\\s\\S]{0,900}fillRect/.test(canvas)],
  ['horizontal streaks use tapered curved silhouettes', /case 'streak':[\\s\\S]{0,650}_drawTaperedBlade/.test(canvas)],
  ['boss energy trails use the shared organic blade renderer', /case 'btrail':[\\s\\S]{0,700}_drawTaperedBlade/.test(canvas)],
  ['boss impact core has a multi-stop hot-core gradient', /case 'bcore':[\\s\\S]{0,900}addColorStop\\(0\\.16, _rgba\\('#fff9e9'/.test(canvas)],
  ['critical and Overdrive use layered impact cores', /isOverdrive\)[\\s\\S]{0,350}spawnCanvasVfx\\('bossImpactBurst'/.test(canvas) && /isCrit\)[\\s\\S]{0,250}spawnCanvasVfx\\('bossImpactBurst'/.test(canvas)],
  ['normal hits retain a restrained core layer', /Normal tap:[\\s\\S]{0,180}spawnCanvasVfx\\('bossImpactBurst'/.test(canvas)],
  ['all enhancements reuse Canvas 2D and existing pooled particles', canvas.includes('const _parts = [];') && canvas.includes('const _pool = [];') && !/WebGLRenderingContext|new WebGLRenderer|OffscreenCanvas/.test(canvas)],
  ['no bitmap VFX assets or external rendering dependency added', !/\\.(png|jpe?g|webp|gif)\\b/.test(canvas) && !/from ['"]three['"]/.test(canvas)],
  ['reduced-motion and intensity guards remain in the spawn path', canvas.includes('if (_intensity <= 0.0) return;') && canvas.includes('if (_reduced) return;')]
];
let failures = 0;
for (const [name, pass] of checks) { console.log((pass ? 'PASS ' : 'FAIL ') + name); if (!pass) failures++; }
console.log(`\n${failures ? 'FAIL' : 'PASS'} Premium procedural VFX audit: ${checks.length - failures}/${checks.length}`);
process.exit(failures ? 1 : 0);
