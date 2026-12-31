import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const ONE = { flat: [1, 1, 1, 1, 1, 1], coin: [1, 0, 0, 0, 0, 1], rare: [30, 12, 5, 2, 1, 1] }; // chances of scoring 0 to 5

export default flat([
  { id: 'one', label: 'One accident on its own', value: 'coin', options: [['coin', 'Two outcomes'], ['flat', 'A fair die'], ['rare', 'Mostly small']] },
  { id: 'n', label: 'How many you add', value: 1, min: 1, max: 40, step: 1, jump: true },
], [{ title: 'Chance of each total', x: [0, 5], y: [0, 0.5], xLabel: 'total', hover: false }], ({ one, n }, num) => {
  const w = ONE[one], s = w.reduce((a, b) => a + b), p = w.map((v) => v / s), N = Math.round(n);
  let sum = [1];
  for (let k = 0; k < N; k++) { const next = Array(sum.length + 5).fill(0); sum.forEach((v, i) => p.forEach((q, j) => { next[i + j] += v * q; })); sum = next; }
  const m = p.reduce((a, v, i) => a + v * i, 0), v = p.reduce((a, q, i) => a + q * (i - m) ** 2, 0), M = N * m, S = Math.sqrt(N * v), step = one === 'coin' ? 5 : 1;
  const lo = Math.max(-0.5, M - 5 * S), hi = Math.min(5 * N + 0.5, M + 5 * S), top = Math.max(...sum);
  return {
    draw: [{ series: [{ type: 'stem', name: 'exact', pts: sum.map((q, i) => [i, q]).filter((q) => q[1] > 1e-6 && q[0] >= lo && q[0] <= hi), color: C.blue, r: 3.5 }, { type: 'line', name: 'bell with the same mean and σ', pts: curve((x) => (step * Math.exp(-((x - M) ** 2) / (2 * S * S))) / (S * Math.sqrt(2 * Math.PI)), lo, hi), color: C.red, width: 3 }], x: [lo, hi], y: [0, top * 1.2] }],
    read: [['Mean', `${N} × ${num(tidy(m, 2))} = ${num(tidy(M, 1))}`], ['Variance', `${N} × ${num(tidy(v, 2))}`], ['σ grows only as √N', num(tidy(S, 2))], ['σ as a share of the mean', `${num(tidy((100 * S) / M, 1))}%`]],
  };
});
