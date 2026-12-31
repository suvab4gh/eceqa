import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Glass (n) – air gap – glass at angle a (degrees), E across the plane. Decay rate per vacuum wavelength and power through a gap of g wavelengths. */
export function tunnel(n, a, g) {
  const s = n * Math.sin((a * Math.PI) / 180), kz = n * Math.cos((a * Math.PI) / 180), u = s * s - 1, q = Math.sqrt(Math.abs(u)) * 2 * Math.PI, x = q * g;
  if (Math.abs(u) < 1e-9) return { q: 0, T: 1 / (1 + (Math.PI * g * kz) ** 2) };
  const F = ((u > 0 ? kz * kz + u : kz * kz + u) ** 2) / (4 * kz * kz * Math.abs(u));
  return { q: u > 0 ? q : 0, T: 1 / (1 + F * (u > 0 ? Math.sinh(x) : Math.sin(x)) ** 2) };
}

export default flat([{ id: 'a', label: 'Angle of incidence', value: 50, min: 20, max: 85, step: 1, unit: '°' }, { id: 'n', label: 'Index of the glass', value: 1.5, min: 1.3, max: 3.5, step: 0.05 }, { id: 'g', label: 'Air gap', value: 0.4, min: 0, max: 2, step: 0.02, unit: 'λ' }], [{ title: 'Strength of the field in glass, gap and glass', x: [-1.5, 3.5], y: [0, 2.1], xLabel: 'distance ÷ wavelength' }, { title: 'Power that gets across (%)', x: [0, 2], y: [0.01, 100], ylog: true, xLabel: 'gap ÷ wavelength' }], ({ a, n: N, g }, n) => {
  const r = tunnel(N, a, g), kz = 2 * Math.PI * N * Math.cos((a * Math.PI) / 180), crit = (Math.asin(1 / N) * 180) / Math.PI, s2 = (N * Math.sin((a * Math.PI) / 180)) ** 2 - 1, K = 2 * Math.PI * Math.sqrt(Math.abs(s2)) || 1e-6, t = Math.sqrt(r.T);
  // Work back from the far side: there only a wave of height t leaves. E and dE/dz are unbroken at both faces.
  const gap = (z) => { const y = g - z, [c, s] = s2 > 0 ? [Math.cosh(K * y), Math.sinh(K * y) / K] : [Math.cos(K * y), Math.sin(K * y) / K]; return [t * c, -t * kz * s]; }, dgap = (y) => (s2 > 0 ? [-t * K * Math.sinh(K * y), t * kz * Math.cosh(K * y)] : [t * K * Math.sin(K * y), t * kz * Math.cos(K * y)]);
  const E0 = gap(0), D0 = dgap(g), left = (z) => { const c = Math.cos(kz * z), q = Math.sin(kz * z) / kz; return Math.hypot(E0[0] * c + D0[0] * q, E0[1] * c + D0[1] * q); };
  const pts = []; for (let z = -1.5; z <= 3.5; z += 0.02) pts.push([z, z < 0 ? left(z) : z < g ? Math.hypot(...gap(z)) : t]);
  return {
    draw: [[{ type: 'band', x: [-1.5, 0], color: C.blue, alpha: 0.12, label: 'glass' }, { type: 'band', x: [g, 3.5], color: C.blue, alpha: 0.12, label: 'glass' }, { type: 'line', pts, color: C.red, width: 3 }], [{ type: 'line', pts: Array.from({ length: 101 }, (_, i) => [i / 50, 100 * tunnel(N, a, i / 50).T]), color: C.red, width: 3 }, { type: 'dots', pts: [[g, Math.max(0.01, 100 * r.T)]], color: C.ink, r: 6 }]],
    read: [['Critical angle', `${n(tidy(crit, 1))}°`], ['In the gap', s2 > 0 ? `it fades to 1/e in ${n(tidy(1 / r.q))} λ` : 'an ordinary wave'], ['Gets across', `${n(+(100 * r.T).toPrecision(3))}%`], ['With no second glass', s2 > 0 ? 'all of it turns back' : 'some is reflected, the rest goes on']],
  };
});
