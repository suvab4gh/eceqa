import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { bode, step } from './lib/poly.js';

const parts = [
  { k: 'open', at: [0.6, 2.7] }, { k: 'R', a: [0.6, 2.7], b: [2.6, 2.7], label: 'R' }, { k: 'R', a: [2.6, 2.7], b: [4.6, 2.7], label: 'R' }, { k: 'C', a: [4.6, 2.7], b: [4.6, 4.4], label: 'C', side: -1 }, { k: 'gnd', at: [4.6, 4.4] }, { k: 'wire', pts: [[4.6, 2.7], [5, 2.7]] },
  { k: 'block', at: [6, 2.7], w: 2, h: 1.4, label: 'gain K' }, { k: 'wire', pts: [[7, 2.7], [9, 2.7]] }, { k: 'open', at: [9, 2.7] }, { k: 'wire', pts: [[2.6, 2.7], [2.6, 0.9]] }, { k: 'C', a: [2.6, 0.9], b: [8, 0.9], label: 'C' }, { k: 'wire', pts: [[8, 0.9], [8, 2.7]] }, { k: 'dot', at: [2.6, 2.7] }, { k: 'dot', at: [4.6, 2.7] }, { k: 'dot', at: [8, 2.7] },
];

export default circuitPage([{ id: 'K', label: 'Gain K', value: 1.6, min: 1, max: 3.1, step: 0.01 }], [9.8, 5.2], [{ title: 'Size of the output, divided by K', x: [0.1, 10], y: [0.01, 10], xlog: true, ylog: true, xLabel: 'frequency × 2πRC' }, { title: 'After a step', x: [0, 25], y: [-1, 3], xLabel: 'time ÷ RC' }], ({ K }, n) => {
  const den = [1, 3 - K, 1], Q = 1 / (3 - K), t = (v) => n(tidy(v, 2));
  return {
    parts,
    draw: [[{ type: 'line', pts: bode([1], den, 0.1, 10).mag, color: C.red, width: 3 }, { type: 'mark', y: Math.SQRT1_2, label: '0.707' }], [{ type: 'line', pts: step([1], den, 25), color: C.red, width: 2.5 }, { type: 'mark', y: 1 }]],
    read: [['Q = 1/(3 − K)', K >= 3 ? 'endless' : t(Q)], ['Shape', K >= 3 ? 'an oscillator, not a filter' : Q > 0.75 ? 'peaks and rings' : Q > 0.68 ? 'Butterworth: flattest' : 'soft corner'], ['Poles at', K < 1 ? '' : `${t((K - 3) / 2)} ± j${t(Math.sqrt(Math.max(0, 1 - ((3 - K) / 2) ** 2)))} (× 1/RC)`], ['At K = 3', 'the poles reach the axis: a Wien oscillator']],
  };
});
