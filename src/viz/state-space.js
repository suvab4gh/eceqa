import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { expm } from './lib/poly.js';

/** Trajectory of x' = Ax from [x0, y0]: [t, x, y] every dt. */
export function path(A, x0, y0, T, n = 600) {
  const E = expm(A.map((r) => r.map((v) => (v * T) / n))), pts = [];
  let [x, y] = [x0, y0];
  for (let i = 0; i <= n; i++) { pts.push([(i * T) / n, x, y]); [x, y] = [E[0][0] * x + E[0][1] * y, E[1][0] * x + E[1][1] * y]; }
  return pts;
}
export function eig([[a, b], [c, d]]) { const m = (a + d) / 2, p = a * d - b * c, D = m * m - p; return D >= 0 ? { real: true, l: [m + Math.sqrt(D), m - Math.sqrt(D)] } : { real: false, l: [m, Math.sqrt(-D)] }; }
const dir = ([[a, b], [c, d]], l) => { const v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1], h = Math.hypot(...v); return v.map((k) => k / h); };

export default flat([
  { id: 'a', label: 'a₁₁', value: 0, min: -3, max: 2, step: 0.1 }, { id: 'b', label: 'a₁₂', value: 1, min: -3, max: 3, step: 0.1 }, { id: 'c', label: 'a₂₁', value: -2, min: -5, max: 3, step: 0.1 }, { id: 'd', label: 'a₂₂', value: -0.6, min: -4, max: 2, step: 0.1 },
  { id: 'th', label: 'Start direction', value: 0, min: 0, max: 360, step: 5, unit: '°' }, { id: 't', label: 'Time', value: 4, min: 0, max: 10, step: 0.05, unit: 's' },
], [{ title: 'The state moves through its plane', x: [-3, 3], y: [-2.4, 2.4], square: true, xLabel: 'x₁' }, { title: 'x₁ and x₂ against time', x: [0, 10], y: [-2.5, 2.5], xLabel: 'time (s)' }], ({ a, b, c, d, th, t }, n) => {
  const A = [[a, b], [c, d]], s = path(A, 2 * Math.cos((th * Math.PI) / 180), 2 * Math.sin((th * Math.PI) / 180), 10), e = eig(A), now = s[Math.round(t * 60)], k = (v, q = 2) => n(tidy(v, q)).replace('-', '−'), field = [];
  for (let x = -3.6; x <= 3.7; x += 0.8) for (let y = -2.4; y <= 2.5; y += 0.8) { const u = a * x + b * y, v = c * x + d * y, m = Math.hypot(u, v); if (m > 1e-6) { const g = 0.13 + 0.18 * Math.min(1, m / 5); field.push({ type: 'arrow', from: [x, y], to: [x + (u / m) * g * 1.6, y + (v / m) * g * 1.6], color: C.pale }); } }
  const lines = e.real ? e.l.map((l, i) => { const v = dir(A, l); return { type: 'line', pts: [[-9 * v[0], -9 * v[1]], [9 * v[0], 9 * v[1]]], color: i ? C.green : C.amber, width: 2 }; }) : [], keep = (p) => p.filter((q) => Math.abs(q[1]) < 50), stable = e.real ? e.l[0] < 0 : e.l[0] < 0;
  return {
    draw: [[...field, ...lines, { type: 'line', pts: keep(s).map((p) => [p[1], p[2]]), color: C.pale, width: 2 }, { type: 'line', pts: keep(s.slice(0, Math.round(t * 60) + 1)).map((p) => [p[1], p[2]]), color: C.red, width: 3 }, { type: 'dots', pts: [[s[0][1], s[0][2]]], color: C.blue, r: 6 }, { type: 'dots', pts: [[now[1], now[2]]], color: C.ink, r: 6 }], [{ type: 'line', name: 'x₁', pts: keep(s).map((p) => [p[0], p[1]]), color: C.red, width: 3 }, { type: 'line', name: 'x₂', pts: keep(s).map((p) => [p[0], p[2]]), color: C.blue, width: 3 }, { type: 'mark', x: t }]],
    read: [['Eigenvalues', e.real ? `${k(e.l[0])} and ${k(e.l[1])}` : `${k(e.l[0])} ± j${k(e.l[1])}`], ['State now', `(${k(now[1])}, ${k(now[2])})`], ['Shape', !e.real ? (Math.abs(e.l[0]) < 1e-9 ? 'circles for ever' : stable ? 'spirals in' : 'spirals out') : e.l[0] * e.l[1] < 0 ? 'saddle: in along one line, out along the other' : stable ? 'slides in, the slow line last' : 'runs away'], ['Stable', stable ? 'yes' : Math.abs(e.l[0]) < 1e-9 ? 'just' : 'no']],
  };
});
