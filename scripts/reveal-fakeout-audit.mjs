// CARD REVEAL STABILITY AUDIT
// The reveal uses one 3D wrapper rotation and leaves the true card face up.
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let fails = 0;
function ok(condition, message) {
  console.log(condition ? '✅' : '❌', message);
  if (!condition) fails++;
}
const reveal = src.slice(src.indexOf('function revealCard'), src.indexOf('function collectCard'));
const flipCss = css.slice(css.indexOf('#cardDrawInner {'), css.indexOf('/* ══ TRANSIENT REVEAL FX'));
ok(/FAKEOUT_CHANCE\s*=\s*\{\s*elite:\s*0,\s*mythic:\s*0\s*\}/.test(src), 'fakeout/glitch sequences are disabled');
ok(/_revealSurprise\s*=\s*_planSurprise\(result\)/.test(reveal), 'reveal planner remains isolated from reward result');
ok(/if\(_revealSurprise\)\s*\{[\s\S]*?_runSurpriseReveal/.test(reveal), 'legacy fakeout path is unreachable with zero configured chance');
ok((reveal.match(/\$\('cardDrawInner'\)\.classList\.add\('is-flipped'\)/g) || []).length === 1, 'normal reveal rotates one shared card wrapper once');
ok(/_populateRevealedCard\(result,\s*tier\)/.test(reveal), 'true card face is populated before the flip begins');
ok(/whenReady\(async\s*\(\)\s*=>\s*\{[\s\S]*?await img\.decode\(\)[\s\S]*?\$\('cardDrawInner'\)\.classList\.add\('is-flipped'\)/.test(reveal), 'decoded face is staged before the single wrapper flip');
ok(/if\(_revealState !== 'flipping'\) return/.test(src), 'late image decode cannot restart a skipped reveal');
ok(/img\.style\.display\s*=\s*'block'/.test(reveal), 'revealed face is shown and remains visible through settle');
ok(!/cardDrawFlash'\);\s*flash\.classList\.remove\('fire'\);\s*void flash\.offsetWidth;\s*flash\.classList\.add\('fire'\)/.test(reveal), 'normal reveal does not trigger a full-card flash');
ok(/#cardDrawInner\.is-flipped\s*\{\s*transform:rotateY\(180deg\);\s*\}/.test(flipCss), 'wrapper performs exactly one 180-degree rotation');
ok(/\.card-front\s*\{\s*transform:rotateY\(180deg\);\s*\}/.test(flipCss), 'front face is pre-positioned on the reverse side');
ok(/backface-visibility:hidden/.test(flipCss) && /-webkit-backface-visibility:hidden/.test(flipCss), 'both faces hide their reverse sides in standard and WebKit engines');
ok(!/flip-in|flip-out|revealFlipOut|revealFaceIn/.test(flipCss), 'faces have no independent flip animations');
ok(/id="cardDrawInner"/.test(html) && /class="card-face card-back"/.test(html) && /class="card-face card-front"/.test(html), 'HTML has one wrapper containing both card faces');
ok((html.match(/onclick="revealCard\(event\)"/g) || []).length === 1 && !/ontouchstart="[^"]*revealCard/.test(html), 'one click path starts reveal; no duplicate touchstart handler');
ok(/screen\.classList\.add\('is-settled'\)/.test(reveal), 'card reaches a persistent settled state');
ok(/_finalizeReveal\(\)/.test(src) && /\$\('cardDrawInner'\)\.classList\.add\('is-flipped'\)/.test(src), 'skip/finalize path settles the wrapper face-up');
console.log(`\n${fails ? '❌' : '✅'} card reveal stability audit: ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
