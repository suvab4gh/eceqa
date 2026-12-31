import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const Z0 = 50, mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], add = (...z) => z.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]), div = (x, [c, d]) => { const m = c * c + d * d; return mul(x, [c / m, -d / m]); }, abs = (z) => Math.hypot(...z);
const chain = (M, N) => [add(mul(M[0], N[0]), mul(M[1], N[2])), add(mul(M[0], N[1]), mul(M[1], N[3])), add(mul(M[2], N[0]), mul(M[3], N[2])), add(mul(M[2], N[1]), mul(M[3], N[3]))];
const series = (z) => [[1, 0], z, [0, 0], [1, 0]], shunt = (y) => [[1, 0], [0, 0], y, [1, 0]], line = (z, th) => [[Math.cos(th), 0], [0, z * Math.sin(th)], [0, Math.sin(th) / z], [Math.cos(th), 0]];
const fromABCD = ([A, B, G, D]) => { const b = B.map((v) => v / Z0), c = G.map((v) => v * Z0), den = add(A, b, c, D); return { s11: div(add(A, b, [-c[0], -c[1]], [-D[0], -D[1]]), den), s21: div([2, 0], den), s12: div([2, 0], den), s22: div(add([-A[0], -A[1]], b, [-c[0], -c[1]], D), den) }; };
const DEV = {
  low: ['Low-pass filter', (f) => fromABCD([series([0, Z0 * f]), shunt([0, (2 * f) / Z0]), series([0, Z0 * f])].reduce(chain))],
  line: ['100 Ω line in a 50 Ω system', (f) => fromABCD(line(100, (Math.PI / 2) * f))],
  pad: ['6 dB pad', () => ({ s11: [0, 0], s22: [0, 0], s21: [10 ** -0.3, 0], s12: [10 ** -0.3, 0] })],
  amp: ['Amplifier', (f) => { const h = div([1, 0], [1, f / 1.2]); return { s11: mul([-0.5, 0], h), s21: mul([-5, 0], h), s12: [0, 0.02 * f], s22: mul([0.35, 0], h) }; }],
};
/** S-parameters of a device at frequency f (1 = corner, quarter wave or design frequency), 50 Ω reference. */
export const params = (dev, f) => DEV[dev][1](f);
const dB = (z) => 20 * Math.log10(Math.max(abs(z), 1e-4)), ring = (cx, r) => Array.from({ length: 91 }, (_, i) => [cx + r * Math.cos((i * Math.PI) / 45), r * Math.sin((i * Math.PI) / 45)]);

export default flat([{ id: 'dev', label: 'In the box', value: 'low', options: Object.entries(DEV).map(([k, v]) => [k, v[0]]) }, { id: 'f', label: 'Frequency', value: 0.5, min: 0, max: 3, step: 0.02 }], [{ title: 'One wave in, two waves out', x: [-5, 5], y: [-1.7, 1.7], square: true, axes: false, hover: false }, { title: 'S₂₁ through, S₁₁ back (dB)', x: [0, 3], y: [-40, 18], xLabel: 'frequency' }, { title: 'S₁₁ on the Smith chart', x: [-1.05, 1.05], y: [-1.05, 1.05], square: true, axes: false, hover: false }], ({ dev, f }, n) => {
  const s = params(dev, f), r = abs(s.s11), t = abs(s.s21), lost = 1 - r * r - t * t, fs = Array.from({ length: 301 }, (_, i) => i / 100), q = (v, d = 2) => n(tidy(v, d)).replace('-', '−'), w = (a) => Math.min(26, 14 * a), arrow = (from, to, a, color) => (a > 0.02 ? [{ type: 'arrow', from, to, color, width: Math.max(1.5, w(a)) }] : []);
  return {
    draw: [[{ type: 'line', pts: [[-1.5, -1.3], [1.5, -1.3], [1.5, 1.3], [-1.5, 1.3], [-1.5, -1.3]], color: C.ink, width: 3 }, { type: 'text', at: [0, 0], text: DEV[dev][0], size: 14 }, { type: 'arrow', from: [-4.4, 0.6], to: [-1.6, 0.6], color: C.blue, width: 14 }, { type: 'text', at: [-3.1, 1.15], text: 'a₁ = 1 in', size: 15 }, ...arrow([-1.6, -0.6], [-4.4, -0.6], r, C.red), { type: 'text', at: [-3.1, -1.2], text: `b₁ = S₁₁ = ${q(r)}`, size: 15 }, ...arrow([1.6, 0.6], [4.4, 0.6], t, C.green), { type: 'text', at: [3.1, 1.25], text: `b₂ = S₂₁ = ${q(t)}`, size: 15 }, { type: 'text', at: [3.1, -0.6], text: 'nothing comes in here: 50 Ω', size: 13, color: C.muted }], [{ type: 'line', name: 'S₂₁', pts: fs.map((x) => [x, dB(params(dev, x).s21)]), color: C.green, width: 3 }, { type: 'line', name: 'S₁₁', pts: fs.map((x) => [x, dB(params(dev, x).s11)]), color: C.red, width: 3 }, { type: 'mark', x: f }], [{ type: 'line', quiet: true, pts: ring(0, 1), color: C.ink, width: 2 }, ...[0.5, 1, 2].map((g) => ({ type: 'line', quiet: true, pts: ring(g / (1 + g), 1 / (1 + g)), color: C.pale, width: 1.5 })), { type: 'line', quiet: true, pts: [[-1, 0], [1, 0]], color: C.pale, width: 1.5 }, { type: 'line', quiet: true, pts: fs.map((x) => params(dev, x).s11), color: C.red, width: 2.5 }, { type: 'dots', pts: [s.s11], color: C.ink, r: 6 }]],
    read: [['Comes back', `${q(100 * r * r, 1)}% of the power`], ['Goes through', `${q(100 * t * t, 1)}%`], [lost < -1e-6 ? 'Added from the supply' : 'Turned to heat', Math.abs(lost) < 1e-6 ? 'nothing: |S₁₁|² + |S₂₁|² = 1' : `${q(100 * Math.abs(lost), 1)}%`], ['S₁₂ and S₂₁', dev === 'amp' ? `different: ${q(abs(s.s12))} and ${q(t)}` : 'equal: it works both ways'], ['S₂₁', `${q(dB(s.s21), 1)} dB`]],
  };
});
