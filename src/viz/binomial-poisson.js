import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'n', label: 'Number of tries n', value: 10, min: 1, max: 200, step: 1 },
  { id: 'p', label: 'Chance of success each time p', value: 0.5, min: 0.005, max: 0.95, step: 0.005 },
  { id: 'k', label: 'Number of successes k', value: 5, min: 0, max: 60, step: 1 },
], [
  { title: 'Chance of each number of successes', x: [-0.5, 12], y: [0, 0.3], xLabel: 'successes', hover: false },
  { title: 'Chance of k or fewer', x: [0, 12], y: [0, 1.05], xLabel: 'successes' },
], ({ n, p, k }, num) => {
  const N = Math.round(n), K = Math.round(k), m = N * p, sd = Math.sqrt(m * (1 - p)), B = [], P = [];
  let b = (1 - p) ** N, q = Math.exp(-m), sum = 0;
  const steps = [];
  for (let i = 0; i <= Math.min(N, 200); i++) {
    B.push([i, b]); P.push([i, q]); sum += b; steps.push([i, sum]);
    b *= ((N - i) / (i + 1)) * (p / (1 - p)); q *= m / (i + 1);
  }
  const top = Math.max(8, Math.min(N + 1, Math.ceil(m + 5 * sd + 2))), high = Math.max(...B.map((x) => x[1]), ...P.map((x) => x[1]));
  return {
    draw: [
      { series: [{ type: 'stem', name: 'binomial', pts: B, color: C.blue }, { type: 'dots', name: 'Poisson with the same mean', pts: P, color: C.red, r: 4 }, K <= N && { type: 'dots', pts: [B[K]], color: C.amber, r: 7 }], x: [-0.5, top], y: [0, high * 1.15] },
      { series: [{ type: 'line', pts: steps, color: C.blue }, K <= N && { type: 'dots', pts: [steps[K]], color: C.amber, r: 6 }], x: [0, top], y: [0, 1.05] },
    ],
    read: [['Chance of exactly k', K <= N ? num(+B[K][1].toPrecision(4)) : '0: more than n'], ['Poisson’s answer', num(+(P[K]?.[1] ?? 0).toPrecision(4))], ['Mean np', num(tidy(m, 2))], ['Standard deviation', num(tidy(sd, 2))]],
  };
});
