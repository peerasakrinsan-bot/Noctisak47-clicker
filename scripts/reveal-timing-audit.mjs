// CARD REVEAL TIMING AUDIT — single 180-degree wrapper flip.
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
let fails = 0;
function ok(condition, message) {
  console.log(condition ? '✅' : '❌', message);
  if (!condition) fails++;
}
function parseBlock(marker) {
  const start = src.indexOf(marker);
  const open = src.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return src.slice(open, i + 1);
  }
  return '';
}
function row(block, name) {
  const match = block.match(new RegExp(name + ':\\s*\\{([^}]*)\\}'));
  if (!match) return null;
  const out = {};
  for (const [, key, value] of match[1].matchAll(/(\\w+)\\s*:\\s*(\\d+)/g)) out[key] = Number(value);
  return out;
}
const cfgBlock = parseBlock('const REVEAL_CFG');
const tiers = ['standard', 'premium', 'elite', 'mythic'];
const configs = Object.fromEntries(tiers.map(t => [t, row(cfgBlock, t)]));
const skip = Number((src.match(/const MIN_SKIP_MS\\s*=\\s*(\\d+)/) || [])[1]);
ok(Number.isFinite(skip) && skip >= 300, 'minimum skip floor is at least 300ms');
ok(tiers.every(t => configs[t]), 'timing config exists for all card rarities');
ok(/elapsed\\s*<\\s*MIN_SKIP_MS/.test(src.slice(src.indexOf('function _skipReveal'), src.indexOf('function _skipReveal') + 900)), 'early skip is rejected');
ok(/FAKEOUT_CHANCE\\s*=\\s*\\{\\s*elite:\\s*0,\\s*mythic:\\s*0\\s*\\}/.test(src), 'fakeout path is disabled for stable reveal');
for (const tier of tiers) {
  const c = configs[tier] || {};
  const total = (c.charge || 0) + (c.hint || 0) + (c.flipHalf || 0) + (c.burst || 0);
  ok(total >= 900, tier + ' reveal remains deliberate (' + total + 'ms)');
}
const normal = src.slice(src.indexOf('function revealCard'), src.indexOf('function collectCard'));
ok((normal.match(/\\$\\('cardDrawInner'\\)\\.classList\\.add\\('is-flipped'\\)/g) || []).length === 1, 'exactly one 180-degree wrapper flip is scheduled');
ok(/whenReady\\(async\\s*\\(\\)\\s*=>\\s*\\{[\\s\\S]*?await img\\.decode\\(\\)[\\s\\S]*?\\$\\('cardDrawInner'\\)\\.classList\\.add\\('is-flipped'\\)[\\s\\S]*?after\\(flipHalf/.test(normal), 'decoded face is ready before the single flip completes');
ok(!/hiddenEl\\.style\\.display\\s*=\\s*'none'/.test(normal), 'back face remains in the 3D stack and is hidden by backface-visibility');
console.log('\\n' + (fails ? '❌' : '✅') + ' card reveal timing audit: ' + fails + ' failure(s)');
process.exit(fails ? 1 : 0);
