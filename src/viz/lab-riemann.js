import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const f = (x) => 1 + Math.sin(1.4 * x) + x / 3, F = (x) => x - Math.cos(1.4 * x) / 1.4 + (x * x) / 6, B = 4, exact = F(B) - F(0);
const rule = { left: (a) => f(a), mid: (a, h) => f(a + h / 2), trap: (a, h) => (f(a) + f(a + h)) / 2 }, total = (r, n) => { const h = B / n; let s = 0; for (let i = 0; i < n; i++) s += rule[r](i * h, h) * h; return s; };

export default flat([{ id: 'r', label: 'Height of each slice', value: 'left', options: [['left', 'Left edge'], ['mid', 'Middle'], ['trap', 'Sloping top']] }, { id: 'n', label: 'Slices', value: 6, min: 1, max: 60, step: 1, jump: true }], [
  { title: 'An integral is thin slices, added', x: [0, 4], y: [0, 3.2], xLabel: 'x' }, { title: 'Error (log scale)', x: [1, 60], y: [1e-4, 3], ylog: true, xlog: true, xLabel: 'slices' },
], ({ r, n }, num) => {
  const N = Math.round(n), h = B / N, bars = [];
  for (let i = 0; i < N; i++) { const a = i * h, y0 = r === 'trap' ? f(a) : rule[r](a, h), y1 = r === 'trap' ? f(a + h) : y0; bars.push([a, 0], [a, y0], [a + h, y1], [a + h, 0]); }
  const err = (k) => Math.max(1e-4, Math.abs(total(r, k) - exact));
  return {
    draw: [[{ type: 'line', name: 'slices', pts: bars, color: C.amber, fill: 0.25, width: 1.5 }, { type: 'line', name: 'curve', pts: curve(f, 0, B), color: C.blue, width: 3 }], [{ type: 'line', pts: Array.from({ length: 60 }, (_, i) => [i + 1, err(i + 1)]), color: C.red }, { type: 'dots', pts: [[N, err(N)]], color: C.ink, r: 6 }]],
    read: [['Slices add to', num(tidy(total(r, N), 4))], ['Exact area F(4) − F(0)', num(tidy(exact, 4))], ['Double the slices and the error', r === 'left' ? 'halves' : 'falls to a quarter']],
  };
});
