import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const M = { sq: ['z²', (x, y) => [x * x - y * y, 2 * x * y], (x, y) => [2 * x, 2 * y]], inv: ['1/z', (x, y) => { const m = x * x + y * y; return [x / m, -y / m]; }, (x, y) => { const m = (x * x + y * y) ** 2; return [(y * y - x * x) / m, (2 * x * y) / m]; }], exp: ['eᶻ', (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)], (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)]], conj: ['z*, the mirror image', (x, y) => [x, -y], null], real: ['x² + jy', (x, y) => [x * x, y], null] };

export default flat([{ id: 'f', label: 'f(z)', value: 'sq', options: Object.entries(M).map(([k, v]) => [k, v[0]]) }, { id: 's', label: 'Carry the grid across', value: 1, min: 0, max: 1, step: 0.01 }, { id: 'x', label: 'Red square at x', value: 0.9, min: 0.4, max: 1.4, step: 0.05 }, { id: 'y', label: 'and y', value: 0.7, min: 0.4, max: 1.4, step: 0.05 }], [
  { title: 'What the function does to a grid', x: [-3.4, 3.4], y: [-1.7, 3.3], square: true, hover: false },
], ({ f, s, x, y }, n) => {
  const [, g, d] = M[f], at = (a, b) => { const [u, v] = g(a, b); return [a + s * (u - a), b + s * (v - b)]; }, run = (p) => Array.from({ length: 41 }, (_, i) => at(...p(i / 40))), lines = [];
  for (let k = 0; k <= 7; k++) { const c = 0.25 + k * 0.2; lines.push({ type: 'line', quiet: true, pts: run((u) => [c, 0.25 + 1.4 * u]), color: C.blue, width: 1.5 }, { type: 'line', quiet: true, pts: run((u) => [0.25 + 1.4 * u, c]), color: C.green, width: 1.5 }); }
  const h = 0.12, sq = [...Array.from({ length: 11 }, (_, i) => [x + (h * i) / 10, y]), ...Array.from({ length: 11 }, (_, i) => [x + h, y + (h * i) / 10]), ...Array.from({ length: 11 }, (_, i) => [x + h - (h * i) / 10, y + h]), ...Array.from({ length: 11 }, (_, i) => [x, y + h - (h * i) / 10])].map((p) => at(...p)), D = d?.(x, y), t = (v) => n(tidy(v, 2));
  return {
    draw: [[...lines, { type: 'line', name: 'a tiny square', pts: sq, color: C.red, width: 4, fill: 0.4 }]],
    read: [['Tiny squares stay square?', d ? 'yes: analytic' : f === 'conj' ? 'yes, but turned inside out: not analytic' : 'no, stretched one way: not analytic'], ['Derivative there', D ? `${t(D[0])} ${D[1] < 0 ? '−' : '+'} j${t(Math.abs(D[1]))}` : 'none'], ['So the square is', D ? `scaled ${t(Math.hypot(...D))}× and turned ${t((180 * Math.atan2(D[1], D[0])) / Math.PI)}°` : 'not simply scaled and turned']],
  };
});
