import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const S = { // signals on -4..4 s
  pulse: (t, w) => (Math.abs(t) <= w / 2 ? 1 : 0), burst: (t, w) => (Math.abs(t) <= w / 2 ? Math.cos(4 * Math.PI * t) : 0),
  bell: (t, w) => Math.exp((-Math.PI * t * t) / (w * w)), decay: (t, w) => (t >= 0 ? Math.exp(-t / w) : 0),
};

export default flat([
  { id: 's', label: 'Signal', value: 'pulse', options: [['pulse', 'Pulse'], ['burst', 'Burst of a 2 Hz tone'], ['bell', 'Bell'], ['decay', 'Decay']] },
  { id: 'w', label: 'Width', value: 1, min: 0.2, max: 4, step: 0.05, unit: 's' },
  { id: 'f', label: 'Winding frequency f', value: 0.4, min: -4, max: 4, step: 0.02, unit: 'Hz' },
], [
  { title: 'The signal wound round the origin', x: [-1.1, 1.1], y: [-1.1, 1.1], square: true, hover: false },
  { title: 'Signal', x: [-4, 4], y: [-1.1, 1.1], xLabel: 'time (s)' },
  { title: 'Fourier transform', x: [-4, 4], y: [-1, 4], xLabel: 'frequency (Hz)' },
], ({ s, w, f }, n) => {
  const g = (t) => S[s](t, w), end = s === 'decay' ? 7 * w : s === 'bell' ? 2.6 * w : w / 2, from = s === 'decay' ? 0 : -end, N = 1200, d = (end - from) / N;
  const X = (u, m = N) => { let re = 0, im = 0; const h = (end - from) / m; for (let k = 0; k < m; k++) { const t = from + (k + 0.5) * h, a = 2 * Math.PI * u * t, v = g(t) * h; re += v * Math.cos(a); im -= v * Math.sin(a); } return [re, im]; };
  const wound = Array.from({ length: N + 1 }, (_, k) => { const t = from + k * d * 0.9999 + 1e-9, a = -2 * Math.PI * f * t, v = g(t); return [v * Math.cos(a), v * Math.sin(a)]; });
  const [re, im] = X(f), size = Math.hypot(re, im), mean = [re / (end - from), im / (end - from)], spec = Array.from({ length: 321 }, (_, k) => { const u = -4 + k / 40; return [u, X(u, 300)]; }), top = Math.max(0.6, ...spec.map((q) => Math.hypot(...q[1]))) * 1.15;
  return {
    draw: [
      [{ type: 'line', quiet: true, pts: wound, color: C.blue }, { type: 'arrow', from: [0, 0], to: mean, color: C.red }, { type: 'dots', name: 'centre of mass', pts: [mean], color: C.red, r: 8 }],
      [{ type: 'line', pts: curve(g, -4, 4, 1600), color: C.blue }],
      { series: [{ type: 'line', name: 'size', pts: spec.map(([u, q]) => [u, Math.hypot(...q)]), color: C.red, width: 3 }, { type: 'line', name: 'real part', pts: spec.map(([u, q]) => [u, q[0]]), color: C.green }, { type: 'dots', pts: [[f, size]], color: C.ink, r: 6 }], x: [-4, 4], y: [-top * 0.4, top] },
    ],
    read: [['X(f), real part', n(tidy(re))], ['X(f), imaginary part', n(tidy(im))], ['Size |X(f)|', n(tidy(size))], ['Total area = X(0)', n(tidy(X(0)[0]))]],
  };
});
