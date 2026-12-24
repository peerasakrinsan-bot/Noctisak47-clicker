import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const placeholder = 'ความสามารถนี้ทำงานตามเงื่อนไขและจังหวะที่ระบุไว้ใน Effect ด้านบน โดยไม่มีผลเพิ่มเติมนอกเหนือจากกลไกที่แสดง';
const cardPoolStart = source.indexOf('const CARD_POOL = [');
const cardPoolEnd = source.indexOf('const CS_WEIGHTS', cardPoolStart);
if (cardPoolStart < 0 || cardPoolEnd < 0) throw new Error('CARD_POOL boundaries not found');
const pool = source.slice(cardPoolStart, cardPoolEnd);
const cards = pool.split(/(?=\\{\\s*id:)/).filter(chunk => /\\bid:/.test(chunk));
const placeholderCards = cards.filter(chunk => chunk.includes(placeholder));
const missingEffects = placeholderCards.filter(chunk => !/\\beffect\\s*:/.test(chunk) || /\\beffect\\s*:\\s*null/.test(chunk));
if (placeholderCards.length === 0) throw new Error('Expected legacy placeholder cards were not found; review this audit');
if (missingEffects.length) throw new Error('Cards with generic descriptions but no authored effect: ' + missingEffects.length);
const fallback = /hasGenericDescription\\(card\\.fullDescription\\)[\\s\\S]{0,180}card\\.effect \\|\\| card\\.shortDescription/.test(source);
if (!fallback) throw new Error('Card detail renderer does not fall back to the authored card effect');
console.log('Card description audit passed');
console.log('Legacy generic descriptions covered:', placeholderCards.length);
console.log('All affected cards have an authored effect for display.');
