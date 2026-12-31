import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

// y'' + 2a y' + 4y = cos(wt), starting from rest.
export default flat([
  { id: 'a', label: 'Damping a', value: 0.3, min: 0.05, max: 1.9, step: 0.05 },
  { id: 'w', label: 'Drive frequency ω', value: 1, min: 0.2, max: 5, step: 0.05, unit: 'rad/s' },
], [
  { title: 'Solution of y″ + 2a y′ + 4y = cos ωt', x: [0, 25], y: [-1, 1], xLabel: 'time (s)' },
  { title: 'Steady size against drive frequency', x: [0, 5], y: [0, 2], xLabel: 'ω (rad/s)' },
], ({ a, w }, n) => {
  const size = (u) => 1 / Math.hypot(4 - u * u, 2 * a * u), D = (4 - w * w) ** 2 + (2 * a * w) ** 2;
  const A = (4 - w * w) / D, B = (2 * a * w) / D, beta = Math.sqrt(4 - a * a), c1 = -A, c2 = (a * c1 - B * w) / beta;
  const pi = (t) => A * Math.cos(w * t) + B * Math.sin(w * t), cf = (t) => Math.exp(-a * t) * (c1 * Math.cos(beta * t) + c2 * Math.sin(beta * t));
  const m = Math.max(0.4, 2.1 * size(w));
  return {
    draw: [{ series: [
      { type: 'line', name: 'own response (CF)', pts: curve(cf, 0, 25, 700), color: C.amber },
      { type: 'line', name: 'forced response (PI)', pts: curve(pi, 0, 25, 700), color: C.blue },
      { type: 'line', name: 'total', pts: curve((t) => pi(t) + cf(t), 0, 25, 700), color: C.red, width: 3 },
    ], x: [0, 25], y: [-m, m] }, { series: [{ type: 'line', pts: curve(size, 0, 5), color: C.blue }, { type: 'dots', pts: [[w, size(w)]], color: C.ink, r: 6 }], x: [0, 5], y: [0, Math.max(0.5, size(Math.sqrt(Math.max(4 - 2 * a * a, 0))) * 1.15)] }],
    read: [['Roots of s² + 2as + 4', `${n(tidy(-a, 2))} ± j${n(tidy(beta, 2))}`], ['Steady amplitude', n(tidy(size(w)))], ['Own response falls to 1% in', `${n(tidy(Math.log(100) / a, 1))} s`]],
  };
});
