import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { roots } from './lib/poly.js';

export default flat([{ id: 'a', label: 'a', value: 3, min: -1, max: 8, step: 0.1 }, { id: 'b', label: 'b', value: 4, min: -1, max: 12, step: 0.1 }, { id: 'c', label: 'c', value: 6, min: -2, max: 40, step: 0.5 }], [{ title: 'Roots of s³ + a s² + b s + c', x: [-6, 3], y: [-4, 4], square: true, hover: false }], ({ a, b, c }, n) => {
  const t = (v) => n(tidy(v, 2)).replace('-', '−'), m = Math.abs(a) < 1e-9 ? NaN : (a * b - c) / a, r = roots([c, b, a, 1]), col = [1, a, m, c], bad = r.filter((q) => q[0] > 1e-6).length;
  let flips = 0;
  for (let i = 1; i < 4; i++) if (col[i] * col[i - 1] < 0) flips++;
  return {
    draw: [[{ type: 'band', x: [0, 20], y: [-20, 20], color: C.red, alpha: 0.08 }, { type: 'cross', pts: r, color: C.red }]],
    read: [['s³', `1 and ${t(b)}`], ['s²', `${t(a)} and ${t(c)}`], ['s¹', Number.isNaN(m) ? 'a = 0: special case' : `(${t(a)}×${t(b)} − ${t(c)}) ÷ ${t(a)} = ${t(m)}`], ['s⁰', t(c)], ['Sign changes down the first column', Number.isNaN(m) ? '—' : String(flips)], ['Roots on the right', String(bad)]],
  };
});
