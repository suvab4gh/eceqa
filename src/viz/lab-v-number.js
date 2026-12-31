import { bessel } from './am-fm.js';
import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const K = (n, x) => { let s = 0; for (let t = 0.01; t < 9; t += 0.02) { const e = x * Math.cosh(t); if (e > 60) break; s += Math.exp(-e) * Math.cosh(n * t) * 0.02; } return s; };
const LP = { LP01: [0, 0, 2.4048], LP11: [1, 2.4048, 3.8317], LP21: [2, 3.8317, 5.1356], LP02: [0, 3.8317, 5.5201], LP31: [3, 5.1356, 6.3802], LP12: [1, 5.5201, 7.0156] };
/** b = 1 − u²/V² of an LP mode, from u J(l+1)/J(l) = w K(l+1)/K(l); null below cut-off. */
export function b(id, V) {
  const [l, cut, end] = LP[id]; if (V <= cut + 1e-3) return null;
  const F = (u) => { const w = Math.sqrt(Math.max(1e-9, V * V - u * u)); return u * bessel(l + 1, u) * K(l, w) - w * K(l + 1, w) * bessel(l, u); };
  let lo = cut + 1e-4, hi = Math.min(end, V) - 1e-4; const s = Math.sign(F(lo)); if (Math.sign(F(hi)) === s) return null;
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (Math.sign(F(m)) === s) lo = m; else hi = m; }
  return 1 - (lo / V) ** 2;
}
let curves = null;
const all = () => (curves ??= Object.keys(LP).map((id) => [id, Array.from({ length: 53 }, (_, i) => 0.6 + i * 0.125).map((V) => [V, b(id, V)]).filter((p) => p[1] !== null)]));

export default flat([{ id: 'a', label: 'Core radius', value: 4.1, min: 1, max: 12, step: 0.1, unit: 'μm' }, { id: 'na', label: 'Numerical aperture', value: 0.12, min: 0.08, max: 0.3, step: 0.01 }, { id: 'l', label: 'Wavelength', value: 1.55, min: 0.6, max: 1.7, step: 0.01, unit: 'μm' }], [{ title: 'How firmly the core holds each mode', x: [0, 7], y: [0, 1], xLabel: 'V' }], ({ a, na, l }, n) => {
  const V = (2 * Math.PI * a * na) / l, f = (v, d = 2) => n(tidy(v, d)), on = Object.entries(LP).filter(([, q]) => q[1] < V).map(([id]) => id);
  return {
    draw: [[{ type: 'band', x: [0, 2.405], color: C.amber, alpha: 0.2, label: 'one mode' }, ...all().map(([id, pts], i) => ({ type: 'line', name: id, pts, color: i ? C.blue : C.red, width: i ? 2 : 3 })), ...all().map(([id, pts]) => ({ type: 'text', at: [6.75, Math.max(0.03, pts.at(-1)[1] - 0.035)], text: id.slice(2), size: 12 })), { type: 'mark', x: Math.min(V, 6.98), label: V <= 7 ? 'this fibre' : 'off the chart' }]],
    read: [['V = 2πa · NA ÷ λ', f(V)], ['Modes', V > 7 ? `about V²/2 = ${f((V * V) / 2, 0)}, counting both polarisations` : on.join(', ')], ['One mode only for λ above', `${f((2 * Math.PI * a * na) / 2.405)} μm`], ['Width of the light spot', V > 0.8 && V < 2.5 ? `about ${f(2 * a * (0.65 + 1.619 / V ** 1.5 + 2.879 / V ** 6), 1)} μm` : 'no simple rule here']],
  };
});
