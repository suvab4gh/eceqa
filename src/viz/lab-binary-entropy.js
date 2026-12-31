import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

/** Entropy of a yes-or-no question, in bits. */
export const h2 = (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));

export default flat([{ id: 'p', label: 'Chance of a 1', value: 0.1, min: 0, max: 1, step: 0.01 }], [{ title: 'What one answer is worth on average (bits)', x: [0, 1], y: [0, 1.1], xLabel: 'chance of a 1' }], ({ p }, n) => {
  const t = (v) => n(tidy(v, 3)), s = (q) => (q > 0 ? `${t(-Math.log2(q))} bits` : 'never seen');
  return {
    draw: [[{ type: 'line', pts: curve(h2, 0, 1, 200), color: C.red, width: 3 }, { type: 'dots', pts: [[p, h2(p)]], color: C.ink, r: 6 }]],
    read: [['A 1 tells you', s(p)], ['A 0 tells you', s(1 - p)], ['On average', `${t(h2(p))} bits`], ['Best question', 'one you cannot guess: half and half']],
  };
});
