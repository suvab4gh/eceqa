import { core } from '../core/index.js';
import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'kind', label: 'Distribution', value: 'normal', options: [['normal', 'Normal'], ['exp', 'Exponential']] },
  { id: 'mu', label: 'Mean', value: 5, min: 1, max: 8, step: 0.1 },
  { id: 'sd', label: 'Standard deviation', value: 1.5, min: 0.3, max: 3, step: 0.05, when: (p) => p.kind === 'normal' },
  { id: 'a', label: 'From', value: 3.5, min: 0, max: 12, step: 0.1 },
  { id: 'b', label: 'To', value: 6.5, min: 0, max: 12, step: 0.1 },
], [
  { title: 'Density: area is probability', x: [0, 12], y: [0, 0.4], xLabel: 'x' },
  { title: 'Chance of being below x', x: [0, 12], y: [0, 1.05], xLabel: 'x' },
], ({ kind, mu, sd, a, b }, n) => {
  const normal = kind === 'normal', [lo, hi] = [Math.min(a, b), Math.max(a, b)];
  const f = normal ? (x) => Math.exp(-(((x - mu) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI)) : (x) => Math.exp(-x / mu) / mu;
  const F = normal ? (x) => 1 - core.qfunc((x - mu) / sd) : (x) => 1 - Math.exp(-x / mu);
  const median = normal ? mu : mu * Math.LN2;
  return {
    draw: [{ series: [
      hi > lo && { type: 'line', quiet: true, pts: curve(f, lo, hi), color: C.amber, fill: 0.35 }, { type: 'line', pts: curve(f, 0, 12), color: C.blue, width: 3 },
      { type: 'mark', x: mu, label: normal ? 'mean, median and mode' : 'mean' }, !normal && { type: 'mark', x: median, label: 'median' },
    ], x: [0, 12], y: [0, Math.max(f(normal ? mu : 0) * 1.15, 0.05)] }, [{ type: 'line', pts: curve(F, 0, 12), color: C.blue }, { type: 'dots', pts: [[lo, F(lo)], [hi, F(hi)]], color: C.amber, r: 6 }]],
    read: [['Chance of landing between', `${(100 * (F(hi) - F(lo))).toFixed(1)}%`], ['Mean', n(tidy(mu))], ['Median', n(tidy(median))], ['Mode', normal ? n(tidy(mu)) : '0'], ['Standard deviation', n(tidy(normal ? sd : mu))]],
  };
});
