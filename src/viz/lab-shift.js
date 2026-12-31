import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const BITS = Array.from({ length: 400 }, (_, i) => (((i * i * 13 + i * 7 + 5) % 97) % 2 ? 1 : -1)); // fixed random-looking bits, 1 s each
const X = { sine: (t) => Math.SQRT2 * Math.sin(2 * Math.PI * 0.4 * t + 0.7), bits: (t) => BITS[Math.floor(t) + 60] };
/** Expected autocorrelation at shift s. */
export const auto = { sine: (s) => Math.cos(2 * Math.PI * 0.4 * s), bits: (s) => Math.max(0, 1 - Math.abs(s)) };

export default flat([{ id: 'k', label: 'Signal', value: 'bits', options: [['bits', 'Random bits, 1 s each'], ['sine', 'Sine, 0.4 Hz']] }, { id: 's', label: 'Shift', value: 0.4, min: 0, max: 5, step: 0.05, unit: 's' }], [{ title: 'The signal and itself, shifted', x: [0, 12], y: [-3.2, 3.2], xLabel: 'time (s)', hover: false }, { title: 'Average of the product, for every shift', x: [0, 5], y: [-1.1, 1.2], xLabel: 'shift (s)' }], ({ k, s }, n) => {
  const f = X[k], ts = Array.from({ length: 1201 }, (_, i) => i / 100), R = auto[k];
  return {
    draw: [[{ type: 'line', name: 'x(t)', pts: ts.map((t) => [t, 1.8 + 0.8 * f(t)]), color: C.blue, width: 2 }, { type: 'line', name: 'x(t + shift)', pts: ts.map((t) => [t, 0.8 * f(t + s)]), color: C.green, width: 2 }, { type: 'band', x: [0, 12], y: [-2.6, -1], color: C.pale, alpha: 0.2 }, { type: 'line', name: 'product', pts: ts.map((t) => [t, -1.8 + 0.4 * f(t) * f(t + s)]), color: C.red, width: 2 }], [{ type: 'line', pts: Array.from({ length: 251 }, (_, i) => [i / 50, R(i / 50)]), color: C.red, width: 3 }, { type: 'dots', pts: [[s, R(s)]], color: C.ink, r: 6 }]],
    read: [['R at this shift', n(tidy(R(s), 2)).replace('-', '−')], ['At zero shift', 'the power, always the largest'], [k === 'bits' ? 'Beyond one bit' : 'After a full period', k === 'bits' ? 'nothing in common: 0' : 'exactly alike again']],
  };
});
