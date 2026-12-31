import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

/** Inverting amplifier with resistor ratio g and an op-amp of gain A. */
export const inverting = (g, A) => (-g * A) / (A + 1 + g);

export default flat([{ id: 'A', label: 'Gain of the op-amp itself', value: 1000, min: 1, max: 1e6, step: 0.1, log: true }, { id: 'g', label: 'Rf ÷ R1', value: 10, min: 1, max: 100, step: 1 }], [{ title: 'Gain of the whole circuit', x: [1, 1e6], y: [0, 12], xlog: true, xLabel: 'gain of the op-amp A' }, { title: 'Voltage left at the − input (mV)', x: [1, 1e6], y: [1e-3, 1000], xlog: true, ylog: true, xLabel: 'A' }], ({ A, g }, n) => {
  const pts = (f) => curve((u) => u, 0, 6, 200).map(([u]) => [10 ** u, f(10 ** u)]), left = (a) => (1000 * -inverting(g, a)) / a, G = inverting(g, A);
  return {
    draw: [{ x: [1, 1e6], y: [0, g * 1.2], series: [{ type: 'line', pts: pts((a) => -inverting(g, a)), color: C.red, width: 3 }, { type: 'mark', y: g, label: 'Rf/R1' }, { type: 'dots', pts: [[A, -G]], color: C.ink, r: 6 }] }, [{ type: 'line', pts: pts(left), color: C.blue, width: 3 }, { type: 'dots', pts: [[A, left(A)]], color: C.ink, r: 5 }]],
    read: [['Output for 1 V in', `${n(tidy(G, 4))} V`], ['− input sits at', `${n(tidy(left(A), 4))} mV`], ['Error', `${n(tidy(100 * (1 + G / g), 4))}%`], ['Why it is nearly zero', 'the output moves until it is']],
  };
});
