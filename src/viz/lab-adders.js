import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Rough delay in gate delays for n bits. */
export const adder = { ripple: (n) => 2 * n + 1, select: (n) => 2 * Math.sqrt(2 * n) + 2, prefix: (n) => 2 * Math.log2(n) + 3 };
const cells = { ripple: (n) => n, select: (n) => 2 * n, prefix: (n) => n + (n * Math.log2(n)) / 2 };

export default flat([{ id: 'b', label: 'Bits, 2 to the power', value: 5, min: 2, max: 7, step: 1 }], [{ title: 'Delay (gate delays)', x: [4, 128], y: [4, 300], xlog: true, ylog: true, xLabel: 'bits' }, { title: 'Size (adder cells)', x: [4, 128], y: [0, 600], xLabel: 'bits' }], ({ b }, n) => {
  const w = 2 ** b, xs = Array.from({ length: 41 }, (_, i) => 4 * 32 ** (i / 40)), of = (f) => [['ripple', 'ripple', C.red], ['select', 'carry select', C.amber], ['prefix', 'look-ahead tree', C.green]].map(([k, name, color]) => ({ type: 'line', name, pts: xs.map((x) => [x, f[k](x)]), color, width: 3 })), t = (v) => n(tidy(v, 0));
  return {
    draw: [[...of(adder), { type: 'mark', x: w }], [...of(cells), { type: 'mark', x: w }]],
    read: [['Bits', String(w)], ['Ripple', `${t(adder.ripple(w))} gate delays`], ['Carry select', t(adder.select(w))], ['Look-ahead tree', `${t(adder.prefix(w))}, for ${n(tidy(cells.prefix(w) / w, 1))}× the cells`]],
  };
});
