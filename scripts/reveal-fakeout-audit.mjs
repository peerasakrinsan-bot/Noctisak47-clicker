// CARD REVEAL STABILITY AUDIT
// The reveal must run once, without fakeout/flicker, and leave the true card face up.
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
let fails = 0;
function ok(condition, message) {
  console.log(condition ? '✅' : '❌', message);
  if (!condition) fails++;
}
const reveal = src.slice(src.indexOf('function revealCard'), src.indexOf('function collectCard'));
const flipCss = css.slice(css.indexOf('#cardDrawHidden.flip-out'), css.indexOf('/* ══ TRANSIENT REVEAL FX'));
ok(/FAKEOUT_CHANCE\s*=\s*\{\s*elite:\s*0,\s*mythic:\s*0\s*\}/.test(src), 'fakeout/glitch sequences are disabled');
ok(/_revealSurprise\s*=\s*_planSurprise\(result\)/.test(reveal), 'reveal planner remains isolated from reward result');
ok(/if\(_revealSurprise\)\s*\{[\s\S]*?_runSurpriseReveal/.test(reveal), 'legacy fakeout path is unreachable with zero configured chance');
ok((reveal.match(/hiddenEl\.classList\.add\('flip-out'\)/g) || []).length === 1, 'normal reveal performs one card-back flip');
ok(/_populateRevealedCard\(result,\s*tier\)/.test(reveal), 'true card face is populated before the flip begins');
ok(/whenReady\(async\s*\(\)\s*=>\s*\{[\s\S]*?img\.classList\.add\('flip-in'\);[\s\S]*?hiddenEl\.classList\.add\('flip-out'\)/.test(reveal), 'face-in and back flip start in the same reveal phase');
ok(/if\(_revealState !== 'flipping'\) return/.test(src), 'late image decode cannot restart a skipped reveal');
ok(/img\.style\.display\s*=\s*'block'/.test(reveal), 'revealed face is shown and remains visible through settle');
ok(!/cardDrawFlash'\);\s*flash\.classList\.remove\('fire'\);\s*void flash\.offsetWidth;\s*flash\.classList\.add\('fire'\)/.test(reveal), 'normal reveal does not trigger a full-card flash');
ok(/@keyframes revealFaceIn\s*\{\s*from\s*\{\s*opacity:0;\s*transform:none;\s*\}\s*to\s*\{\s*opacity:1;\s*transform:none;\s*\}\s*\}/.test(flipCss), 'front face fades in without a second rotation');
ok(/#cardDrawRevealedImg\.flip-in\s*\{\s*animation:revealFaceIn/.test(flipCss), 'front face has no counter-rotation');
ok(/screen\.classList\.add\('is-settled'\)/.test(reveal), 'card reaches a persistent settled state');
ok(/_finalizeReveal\(\)/.test(src), 'skip/finalize path remains available');
console.log(`\n${fails ? '❌' : '✅'} card reveal stability audit: ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
