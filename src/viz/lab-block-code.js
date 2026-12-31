import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { huffman } from './entropy.js';
import { h2 } from './lab-binary-entropy.js';

/** Bits per letter when a lopsided coin is Huffman coded in groups of k. */
export const grouped = (p, k) => huffman(Array.from({ length: 2 ** k }, (_, i) => { const ones = i.toString(2).replaceAll('0', '').length; return p ** ones * (1 - p) ** (k - ones); })).mean / k;

export default flat([{ id: 'p', label: 'Chance of a 1', value: 0.1, min: 0.02, max: 0.5, step: 0.01 }, { id: 'k', label: 'Letters coded together', value: 1, min: 1, max: 7, step: 1, jump: true }], [{ title: 'Bits spent on each letter', x: [0.5, 7.5], y: [0, 1.15], xLabel: 'letters coded together' }], ({ p, k }, n) => {
  const H = h2(p), all = Array.from({ length: 7 }, (_, i) => [i + 1, grouped(p, i + 1)]), t = (v) => n(tidy(v, 3));
  return {
    draw: [[{ type: 'stem', pts: all, color: C.red }, { type: 'mark', y: H, label: 'entropy: the floor' }, { type: 'dots', pts: [all[k - 1]], color: C.ink, r: 6 }]],
    read: [['Bits per letter', t(all[k - 1][1])], ['Entropy', t(H)], ['Promise', `below H + 1/${k} = ${t(H + 1 / k)}`], ['Price', `a table of ${2 ** k} codewords`]],
  };
});
