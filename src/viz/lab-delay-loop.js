import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Frequency at which K e^(-sT)/(s + 1) has a phase of -180 degrees, and the largest stable K. */
export function edge(T) {
  let a = 1e-6, b = Math.PI / T;
  for (let i = 0; i < 80; i++) { const w = (a + b) / 2; if (Math.atan(w) + w * T < Math.PI) a = w; else b = w; }
  return { w: a, K: Math.hypot(1, a) };
}

export default flat([{ id: 'T', label: 'Delay in the loop', value: 0.5, min: 0.05, max: 3, step: 0.05, unit: 's' }, { id: 'K', label: 'Gain', value: 2, min: 0.5, max: 10, step: 0.1 }], [{ title: 'Nyquist curve of K e^(−sT) / (s + 1)', x: [-4, 4], y: [-3, 3], square: true }, { title: 'Closed loop after a step', x: [0, 15], y: [-1, 3], xLabel: 'time (s)' }], ({ T, K }, n) => {
  const g = (w) => { const m = K / Math.hypot(1, w), p = -Math.atan(w) - w * T; return [m * Math.cos(p), m * Math.sin(p)]; }, e = edge(T), h = 0.005, lag = Math.round(T / h), y = [0], R = Math.max(2, K * 0.9);
  for (let i = 0; i < 3000; i++) y.push(Math.max(-20, Math.min(20, y[i] + h * (-y[i] + (i >= lag ? K * (1 - y[i - lag]) : 0)))));
  const t = (v) => n(tidy(v, 2));
  return {
    draw: [{ x: [-R, R], y: [-R, R], series: [{ type: 'line', pts: Array.from({ length: 1500 }, (_, i) => g((i / 1500) * (40 / T))), color: K < e.K ? C.green : C.red, width: 2.5 }, { type: 'cross', pts: [[-1, 0]], color: C.ink }] }, { x: [0, 15], y: [-1, 3], series: [{ type: 'line', pts: y.filter((_, i) => i % 5 === 0).map((v, i) => [i * 5 * h, v]), color: C.red, width: 2.5 }, { type: 'mark', y: 1 }] }],
    read: [['Largest stable gain', t(e.K)], ['Without the delay', 'any gain is stable'], ['It would swing at', `${t(e.w)} rad/s, a period of ${t((2 * Math.PI) / e.w)} s`], ['Now', K < e.K * 0.999 ? 'stable' : 'unstable']],
  };
});
