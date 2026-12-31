import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const P = (r, d) => [r * Math.cos((d * Math.PI) / 180), r * Math.sin((d * Math.PI) / 180)], mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], sub = ([a, b], [c, d]) => [a - c, b - d], conj = ([a, b]) => [a, -b], abs = (z) => Math.hypot(...z), div = (x, [c, d]) => { const m = c * c + d * d; return mul(x, [c / m, -d / m]); };
const S11 = P(0.65, -95), S22 = P(0.55, -45);
/** Rollett factor, |Δ|, and the circle of loads for which |Γin| = 1. */
export function check(s12, s21) {
  const A = P(s12, 40), B = P(s21, 115), D = sub(mul(S11, S22), mul(A, B)), dd = abs(D) ** 2, m = abs(S22) ** 2 - dd, loop = mul(A, B);
  return { K: (1 - abs(S11) ** 2 - abs(S22) ** 2 + dd) / (2 * abs(loop)), delta: abs(D), centre: div(conj(sub(S22, mul(D, conj(S11)))), [m, 0]), radius: Math.abs(abs(loop) / m), gin: (g) => abs(sub(S11, div(mul(mul([-1, 0], loop), g), sub([1, 0], mul(S22, g))))) };
}
const ring = ([x, y], r) => Array.from({ length: 121 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 60), y + r * Math.sin((i * Math.PI) / 60)]);

export default flat([{ id: 'a', label: 'S₁₂, leak from output to input', value: 0.08, min: 0.01, max: 0.2, step: 0.005 }, { id: 'b', label: 'S₂₁, gain', value: 3.5, min: 1, max: 6, step: 0.1 }], [{ title: 'Loads on the Smith chart: red ones can make it oscillate', x: [-1.35, 1.35], y: [-1.15, 1.15], square: true, axes: false, hover: false }], ({ a, b }, n) => {
  const c = check(a, b), bad = [], good = []; for (let x = -1; x <= 1.001; x += 0.08) for (let y = -1; y <= 1.001; y += 0.08) if (Math.hypot(x, y) <= 1) (c.gin([x, y]) > 1 ? bad : good).push([x, y]);
  const f = (v, d = 2) => n(tidy(v, d));
  return {
    draw: [[{ type: 'dots', pts: good, color: C.pale, r: 3 }, { type: 'dots', pts: bad, color: C.red, r: 4 }, { type: 'line', pts: ring([0, 0], 1), color: C.ink, width: 3 }, { type: 'line', pts: [[-1, 0], [1, 0]], color: C.axis, width: 1.5 }, { type: 'line', pts: ring(c.centre, c.radius), color: C.amber, width: 3 }, { type: 'text', at: [-1.18, 0], text: 'short', size: 14 }, { type: 'text', at: [1.18, 0], text: 'open', size: 14 }, { type: 'text', at: [0, -0.07], text: '50 Ω', size: 14 }]],
    read: [['K', f(c.K)], ['|Δ|', f(c.delta)], ['Verdict', c.K > 1 && c.delta < 1 ? 'stable with every passive load' : 'only stable with some loads'], ['Gain in a 50 Ω system', `${f(20 * Math.log10(b), 1)} dB`], ['Cure', 'less leak, or a little loss at the port']],
  };
});
