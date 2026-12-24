import fs from 'node:fs';
import assert from 'node:assert/strict';

const showcase = fs.readFileSync('src/threeCardShowcase.js', 'utf8');
const game = fs.readFileSync('src/game.js', 'utf8');
const styles = fs.readFileSync('src/styles.css', 'utf8');

assert.match(showcase, /import\(\/\* @vite-ignore \*\/ THREE_CDN\)/, 'Three.js must load lazily');
assert.match(showcase, /WebGLRenderer/, 'Three.js renderer must be used');
assert.match(showcase, /Math\.min\(window\.devicePixelRatio \|\| 1, 1\.5\)/, 'renderer pixel ratio must be capped');
assert.match(showcase, /visibilitychange/, 'rendering must pause when the document is hidden');
assert.match(showcase, /ResizeObserver/, 'showcase must respond to host resizing');
assert.match(showcase, /forceContextLoss/, 'renderer context must be released on disposal');
assert.match(showcase, /prefers-reduced-motion/, 'reduced motion must be respected');
assert.match(showcase, /keeping CSS card|keeping CSS card/i, 'WebGL fallback must be available');
assert.match(game, /mountThreeCard\(detailFrame/, 'card inspection must mount the 3D showcase');
assert.match(game, /mountThreeCard\(\$\('cardDrawRevealVfx'\)/, 'card reveal must mount after the existing flip');
assert.match(game, /disposeThreeCard\(document\.getElementById\('cardDetailFrame'\)\)/, 'inspection cleanup must dispose the renderer');
assert.match(game, /disposeThreeCard\(\$\('cardDrawRevealVfx'\)\)/, 'reveal reset must dispose the renderer');
assert.match(styles, /three-card-fallback-hidden/, 'CSS fallback presentation must be supported');

console.log('Three.js card showcase audit passed.');
