import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const W = { rlc: ['Series RLC', 'capacitor voltage', (z, t) => `R = ${t(2 * z)} × √(L/C)`], loop: ['Feedback loop', 'output after a step', (z, t) => `phase margin about ${t(Math.min(76, 100 * z), 0)}°`], filter: ['Filter', 'output after a step', (z, t) => `Q = ${t(1 / (2 * z))}`], spring: ['Weight on a spring', 'height', (z, t) => `friction = ${t(2 * z)} × √(km)`] };

export default flat([
  { id: 'w', label: 'Where', value: 'rlc', options: Object.entries(W).map(([k, v]) => [k, v[0]]) },
  { id: 'z', label: 'Damping ratio ζ', value: 0.2, min: 0.05, max: 1.6, step: 0.01 },
], [
  { title: 'After a step', x: [0, 20], y: [0, 2], xLabel: 'ω₀t' }, { title: 'Gain at each frequency', x: [0, 3], y: [0, 5], xLabel: 'ω/ω₀' }, { title: 'Poles', x: [-3, 0.6], y: [-1.3, 1.3], square: true, hover: false },
], ({ w, z }, n) => {
  const d = Math.sqrt(Math.abs(1 - z * z)) || 1e-6, under = z < 1, c = under ? Math.cos : Math.cosh, s = under ? Math.sin : Math.sinh, t = (v, k = 2) => n(tidy(v, k));
  const y = (u) => 1 - Math.exp(-z * u) * (c(d * u) + (z / d) * s(d * u)), g = (u) => 1 / Math.hypot(1 - u * u, 2 * z * u), over = under ? Math.exp((-Math.PI * z) / d) : 0;
  return {
    draw: [
      [{ type: 'mark', y: 1 }, { type: 'line', name: W[w][1], pts: curve(y, 0, 20, 500), color: C.red, width: 3 }, under && { type: 'dots', pts: [[Math.PI / d, 1 + over]], color: C.amber, r: 7 }],
      { series: [{ type: 'line', pts: curve(g, 0, 3), color: C.blue, width: 3 }, { type: 'mark', x: 1 }], x: [0, 3], y: [0, Math.max(1.3, Math.min(10.5, 0.55 / z + 0.4))] },
      [{ type: 'line', pts: curve((u) => u, 0, 1, 60).map(([u]) => [-Math.sin(Math.PI * u), Math.cos(Math.PI * u)]), color: C.pale }, under && { type: 'line', pts: [[0, 0], [-z, d]], color: C.amber }, { type: 'cross', pts: under ? [[-z, d], [-z, -d]] : [[-z + d, 0], [-z - d, 0]], color: C.red }],
    ],
    read: [['What sets it here', W[w][2](z, t)], ['Overshoot', `${t(100 * over, 0)}%`], ['Q = 1/(2ζ)', t(1 / (2 * z))], ['Angle of the pole, cos⁻¹ζ', under ? `${t((180 * Math.acos(z)) / Math.PI, 0)}°` : 'on the real axis']],
  };
});
