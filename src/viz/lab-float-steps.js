import { C } from './lib/colors.js';
import { flat } from './lib/flat.js';

export default flat([{ id: 'e', label: 'Size of the number, 2 to the power', value: 24, min: -10, max: 40, step: 1 }], [{ title: 'Gap to the next 32-bit float', x: [2 ** -10, 2 ** 40], y: [1e-11, 1e6], xlog: true, ylog: true, xLabel: 'size of the number' }], ({ e }, n) => {
  const x = 2 ** e, gap = 2 ** (e - 23);
  return {
    draw: [[{ type: 'line', pts: Array.from({ length: 51 }, (_, i) => [[2 ** (i - 10), 2 ** (i - 33)], [2 ** (i - 9), 2 ** (i - 33)]]).flat(), color: C.red, width: 3 }, { type: 'mark', y: 1, label: 'gap of 1' }, { type: 'dots', pts: [[x, gap]], color: C.ink, r: 6 }]],
    read: [['Number', n(x)], ['Next one is', `${n(gap)} further`], ['Add 1 to it', gap > 1 ? (gap === 2 ? 'a tie: rounds back, nothing happens' : 'nothing happens: 1 is lost') : 'works exactly'], ['As a share', 'always about 1 part in 10 million']],
  };
});
