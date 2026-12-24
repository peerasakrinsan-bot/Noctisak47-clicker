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
assert.match(showcase, /imageWidth \/ imageHeight/, 'card plane must use the source image aspect ratio');
assert.match(showcase, /texture\.repeat\.set\(1, 1\)/, 'front/back textures must use the full image without UV cropping');
assert.match(showcase, /halfDiagonal = Math\.hypot\(cardWidth \* 0\.5, cardHeight \* 0\.5\)/, 'camera fit must bound all four corners during tilt and flip');
assert.match(showcase, /CARD_FIT_MARGIN = 1\.15/, 'camera fit must retain approximately 15% safety margin');
assert.match(showcase, /verticalDistance, horizontalDistance/, 'camera fit must account for both canvas axes');
assert.match(showcase, /camera\.aspect = aspect/, 'camera aspect must update on canvas resize');
assert.match(showcase, /forceContextLoss/, 'renderer context must be released on disposal');
assert.match(showcase, /prefers-reduced-motion/, 'reduced motion must be respected');
assert.match(showcase, /keeping CSS card|keeping CSS card/i, 'WebGL fallback must be available');
assert.match(game, /mountThreeCard\(detailFrame/, 'card inspection must mount the 3D showcase');
assert.match(game, /mountThreeCard\(\$\('cardDrawRevealVfx'\)/, 'card reveal must mount after the existing flip');
assert.match(game, /disposeThreeCard\(document\.getElementById\('cardDetailFrame'\)\)/, 'inspection cleanup must dispose the renderer');
assert.match(game, /disposeThreeCard\(\$\('cardDrawRevealVfx'\)\)/, 'reveal reset must dispose the renderer');
assert.match(styles, /three-card-fallback-hidden/, 'CSS fallback presentation must be supported');
assert.ok(styles.includes('#cardDetailFrame {') && styles.includes('min-height: clamp(360px, 56vh, 520px)'), 'inspection canvas must have enough vertical room while the detail content remains scrollable');
assert.ok(styles.includes('#cardDetailFrame.three-card-active') && styles.includes('overflow: visible !important'), 'inspection frame must not clip rotated card corners');

console.log('Three.js card showcase audit passed.');
