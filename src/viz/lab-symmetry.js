import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const W = { square: ['Square', (u) => (u < 0.5 ? 1 : -1)], tri: ['Triangle', (u) => 1 - 4 * Math.abs(((u + 0.25) % 1) - 0.5)], saw: ['Sawtooth', (u) => 1 - 2 * u], half: ['Rectified half', (u) => Math.max(0, Math.sin(2 * Math.PI * u))] };

export default flat([{ id: 'w', label: 'Wave', value: 'square', options: Object.entries(W).map(([k, v]) => [k, v[0]]) }, { id: 's', label: 'Slide it by', value: 0, min: 0, max: 0.5, step: 0.01, unit: 'period' }], [
  { title: 'The wave', x: [-1, 1], y: [-1.2, 1.2], xLabel: 'periods', hover: false }, { title: 'Sine part bₙ', x: [0, 9.5], y: [-1.4, 1.4], hover: false }, { title: 'Cosine part aₙ', x: [0, 9.5], y: [-1.4, 1.4], hover: false },
], ({ w, s }, n) => {
  const g = (t) => W[w][1]((((t + s) % 1) + 1) % 1), N = 720, co = (k, h) => { let v = 0; for (let i = 0; i < N; i++) { const t = (i + 0.5) / N; v += (2 / N) * g(t) * h(2 * Math.PI * k * t); } return Math.abs(v) < 0.004 ? 0 : v; }, ks = [1, 2, 3, 4, 5, 6, 7, 8, 9], a = ks.map((k) => [k, co(k, Math.cos)]), b = ks.map((k) => [k, co(k, Math.sin)]), none = (q) => q.every((p) => !p[1]);
  const even = [1, 3, 5, 7].every((i) => !a[i][1] && !b[i][1]);
  return {
    draw: [[{ type: 'mark', x: 0 }, { type: 'line', pts: curve(g, -1, 1, 800), color: C.blue, width: 3 }], [{ type: 'stem', pts: b, color: C.red }], [{ type: 'stem', pts: a, color: C.green }]],
    read: [['Odd: f(−t) = −f(t)', none(a) ? 'yes, so sines only' : 'no'], ['Even: f(−t) = f(t)', none(b) ? 'yes, so cosines only' : 'no'], ['Half-wave: second half is minus the first', even ? 'yes, so odd harmonics only' : 'no'], ['Size of harmonic 1', n(tidy(Math.hypot(a[0][1], b[0][1])))]],
  };
});
