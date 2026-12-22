// Premium procedural VFX contract — visual quality + performance regression guard.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const canvas = readFileSync(join(root, 'src/canvasVfx.js'), 'utf8');
const between = (start, end) => {
  const a = canvas.indexOf(start);
  const b = canvas.indexOf(end, a + start.length);
  return a < 0 || b < 0 ? '' : canvas.slice(a, b);
};
const slash = between("case 'slash': {", "case 'coin':");
const streak = between("case 'streak': {", "case 'drain':");
const btrail = between("case 'btrail': {", "case 'star':");
const bcore = between("case 'bcore': {", "case 'bwave':");
const checks = [
  ['shared tapered blade renderer is present', canvas.includes('function _drawTaperedBlade(') && canvas.includes('quadraticCurveTo(w * 0.38')],
  ['spark particles render as velocity-oriented tapered shards', canvas.includes('function _drawSparkShard(') && canvas.includes('_drawSparkShard(ctx, p,') && canvas.includes('Math.atan2(p.vy, p.vx)')],
  ['shockwaves use irregular organic wavefront geometry', canvas.includes('function _drawOrganicWave(') && canvas.includes('_drawOrganicWave(ctx, p.x, p.y, r, p.color')],
  ['slash no longer uses rectangular fill geometry', slash.includes('_drawTaperedBlade(') && !slash.includes('fillRect(')],
  ['horizontal streaks use tapered curved silhouettes', streak.includes('_drawTaperedBlade(') && !streak.includes('lineTo(p.x, p.y)')],
  ['boss energy trails use the shared organic blade renderer', btrail.includes('_drawTaperedBlade(')],
  ['boss impact core has a multi-stop hot-core gradient', bcore.includes("addColorStop(0.16, _rgba('#fff9e9'") && bcore.includes("addColorStop(0.72, _rgba(p.color")],
  ['critical and Overdrive use layered impact cores', canvas.includes("if (isOverdrive) {\n    // T=0 hot core") && canvas.includes("} else if (isCrit) {\n    // T=0 hot core")],
  ['normal hits retain a restrained core layer', canvas.includes('Normal tap: a restrained hot pinprick') && canvas.includes("spawnCanvasVfx('bossImpactBurst', { x: ox, y: oy, color, count: 4")],
  ['boss and card VFX reuse the existing Canvas 2D renderer', canvas.includes('const _parts = [];') && canvas.includes('const _pool = [];') && canvas.includes('const BUILD = {')],
  ['no WebGL renderer or offscreen buffer was introduced', !canvas.includes('WebGLRenderingContext') && !canvas.includes('new WebGLRenderer') && !canvas.includes('OffscreenCanvas')],
  ['reduced-motion and intensity guards remain in place', canvas.includes('if (_intensity <= 0.0) return;') && canvas.includes('if (_reduced) return;')],
  ['delayed particles use elapsed layer progress for shard shrink', canvas.includes('function _drawSparkShard(ctx, p, alpha, flicker, progress)') && canvas.includes('progress * (0.35 + p.seed * 0.5)')]
];
let failures = 0;
for (const [name, pass] of checks) { console.log((pass ? 'PASS ' : 'FAIL ') + name); if (!pass) failures++; }
console.log(`\n${failures ? 'FAIL' : 'PASS'} Premium procedural VFX audit: ${checks.length - failures}/${checks.length}`);
process.exit(failures ? 1 : 0);
