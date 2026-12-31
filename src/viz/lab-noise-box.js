import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

/** Noise bandwidth of a Butterworth low-pass of order N, compared with its 3 dB bandwidth. */
export const boxed = (N) => Math.PI / (2 * N) / Math.sin(Math.PI / (2 * N));

export default flat([{ id: 'N', label: 'Order of the filter', value: 1, min: 1, max: 6, step: 1, jump: true }], [{ title: 'Same area, same noise', x: [0, 4], y: [0, 1.15], xLabel: 'frequency ÷ 3 dB corner', yLabel: '|H|²' }], ({ N }, n) => {
  const b = boxed(N);
  return {
    draw: [[{ type: 'band', x: [0, b], y: [0, 1], color: C.amber, alpha: 0.25 }, { type: 'line', name: 'the filter, squared', pts: curve((x) => 1 / (1 + x ** (2 * N)), 0, 4), color: C.red, width: 3 }, { type: 'line', name: 'a box of equal area', pts: [[0, 1], [b, 1], [b, 0]], color: C.amber, width: 2.5 }]],
    read: [['Noise bandwidth', `${n(tidy(b, 3))} × the 3 dB corner`], ['Noise power', 'N₀ × noise bandwidth × gain²'], ['One RC', 'π/2 = 1.571'], ['Steeper filters', 'come close to 1']],
  };
});
