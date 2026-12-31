import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

// f(z) = -1/z + 3/(z - 1): residues -1 at 0 and 3 at 1.
const f = (x, y) => { const a = x * x + y * y, b = (x - 1) ** 2 + y * y; return [-x / a + (3 * (x - 1)) / b, y / a - (3 * y) / b]; };

export default flat([
  { id: 'x', label: 'Centre of the loop, real part', value: -1.2, min: -2.5, max: 2.5, step: 0.05 },
  { id: 'y', label: 'Centre of the loop, imaginary part', value: 0.8, min: -2, max: 2, step: 0.05 },
  { id: 'r', label: 'Radius', value: 0.7, min: 0.2, max: 2.5, step: 0.05 },
  { id: 'go', label: 'How far round', value: 1, min: 0, max: 1, step: 0.01 },
], [
  { title: 'The loop in the z-plane', x: [-3, 3], y: [-2.6, 2.6], square: true, xLabel: 'real part', hover: false },
  { title: 'The integral, added up as you go round', x: [-8, 8], y: [-8, 21], square: true, xLabel: 'real part', hover: false },
], ({ x, y, r, go }, n) => {
  const N = 2400, loop = [], sum = [[0, 0]];
  let re = 0, im = 0;
  for (let k = 0; k < N * go; k++) {
    const t = (2 * Math.PI * (k + 0.5)) / N, zx = x + r * Math.cos(t), zy = y + r * Math.sin(t), [u, v] = f(zx, zy);
    const dx = (-r * Math.sin(t) * 2 * Math.PI) / N, dy = (r * Math.cos(t) * 2 * Math.PI) / N;
    re += u * dx - v * dy; im += u * dy + v * dx;
    loop.push([zx, zy]); sum.push([re, im]);
  }
  const d0 = Math.hypot(x, y) - r, d1 = Math.hypot(x - 1, y) - r, on = Math.min(Math.abs(d0), Math.abs(d1)) < 0.02;
  const ys = sum.map((q) => q[1]), lo = Math.min(...ys), hi = Math.max(...ys), pad = Math.max(1, (hi - lo) * 0.12), span = [lo - pad, hi + pad];
  const R = (d0 < 0 ? -1 : 0) + (d1 < 0 ? 3 : 0);
  return {
    draw: [[
      { type: 'line', name: 'loop', pts: loop, color: C.blue, width: 3 }, { type: 'cross', name: 'poles', pts: [[0, 0], [1, 0]], color: C.red },
      { type: 'text', at: [0, 0], dy: -16, text: 'residue −1' }, { type: 'text', at: [1, 0], dy: 18, text: 'residue 3' },
    ], { series: [{ type: 'line', pts: sum, color: C.amber, width: 3 }, { type: 'dots', pts: [[re, im]], color: C.ink, r: 6 }], x: [-1, 1], y: span }],
    read: [
      ['Integral so far', on ? 'undefined: the loop touches a pole' : `${n(tidy(re, 2))} ${im < -0.005 ? '−' : '+'} j${n(Math.abs(tidy(im, 2)))}`],
      ['Residues inside, added', String(R).replace('-', '−')], ['2πj × that', `j${n(tidy(2 * Math.PI * R, 2))}`],
    ],
  };
});
