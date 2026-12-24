import fs from 'node:fs';

const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const imageRule = css.match(/#cardModalImg\s*\{([^}]+)\}/)?.[1] || '';
const frameRule = css.match(/\.card-detail-frame\s*\{([^}]+)\}/)?.[1] || '';

const checks = [
  ['Card image preserves its native ratio', /height\s*:\s*auto/.test(imageRule)],
  ['Card image uses contain instead of crop', /object-fit\s*:\s*contain/.test(imageRule) && !/object-fit\s*:\s*cover/.test(imageRule)],
  ['Card image is height-capped responsively', /max-height\s*:\s*min\(38dvh,\s*360px\)/.test(imageRule)],
  ['Frame is not locked to a forced aspect ratio', /aspect-ratio\s*:\s*auto/.test(frameRule) && !/aspect-ratio\s*:\s*3\s*\/\s*4/.test(frameRule)],
  ['Frame is an overflow-visible positioning/VFX anchor', /overflow\s*:\s*visible/.test(frameRule)],
];

let failed = false;
for (const [label, passed] of checks) {
  console.log((passed ? 'PASS' : 'FAIL') + ' ' + label);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
console.log('Card detail full-image fit audit passed.');
