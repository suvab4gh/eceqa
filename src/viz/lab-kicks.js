import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const h = (t) => (t > 0 ? Math.exp(-0.5 * t) * Math.sin(2 * t) : 0), r = (t) => (t > 0 && t < 4 ? Math.sin((Math.PI * t) / 4) ** 2 : 0);

export default flat([{ id: 'n', label: 'Cut the push into this many kicks', value: 6, min: 1, max: 60, step: 1, jump: true }, { id: 't', label: 'Time', value: 10, min: 0.2, max: 10, step: 0.1 }], [
  { title: 'The push, as separate kicks', x: [0, 10], y: [0, 1.1], xLabel: 't', hover: false }, { title: 'After-effect of each kick, and their sum', x: [0, 10], y: [-0.4, 0.8], xLabel: 't' },
], ({ n, t }, num) => {
  const N = Math.round(n), d = 4 / N, k = Array.from({ length: N }, (_, i) => (i + 0.5) * d), sum = (u) => k.reduce((s, a) => s + r(a) * d * h(u - a), 0), exact = (u) => { let s = 0; for (let a = 0.01; a < 4; a += 0.02) s += r(a) * h(u - a) * 0.02; return s; };
  return {
    draw: [[{ type: 'line', name: 'push r(t)', pts: curve(r, 0, 10), color: C.blue }, { type: 'stem', name: 'kicks', pts: k.filter((a) => a <= t).map((a) => [a, r(a)]), color: C.amber }], [...k.filter((a) => a < t).slice(0, 24).map((a) => ({ type: 'line', quiet: true, pts: curve((u) => r(a) * d * h(u - a), a, t, 80), color: C.pale })), { type: 'line', name: 'exact', pts: curve(exact, 0, 10, 150), color: C.green }, { type: 'line', name: 'sum of the kicks', pts: curve(sum, 0, t, 300), color: C.red, width: 3 }]],
    read: [['Sum now', num(tidy(sum(t)))], ['Exact now', num(tidy(exact(t)))], ['With endless kicks', 'the sum becomes ∫ h(t − τ) r(τ) dτ']],
  };
});
