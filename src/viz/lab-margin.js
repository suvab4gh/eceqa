import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { bode, step } from './lib/poly.js';

/** Loop 1/(s(1 + s/p)): crossover frequency and phase margin (degrees). */
export function margin(p) {
  let a = 0, b = 1;
  for (let i = 0; i < 60; i++) { const w = (a + b) / 2; if (1 / (w * Math.hypot(1, w / p)) > 1) a = w; else b = w; }
  return { w: a, pm: 90 - (Math.atan(a / p) * 180) / Math.PI };
}

export default flat([{ id: 'p', label: 'Second pole, compared with the first crossover', value: 1, min: 0.1, max: 10, step: 0.05, unit: '×' }], [{ title: 'Output after a step', x: [0, 20], y: [0, 1.8], xLabel: 'time' }, { title: 'Phase of the loop (degrees)', x: [0.05, 20], y: [-190, -80], xlog: true, xLabel: 'frequency' }], ({ p }, n) => {
  const { w, pm } = margin(p), y = step([1], [1, 1, 1 / p], 20), over = Math.max(0, Math.max(...y.map((q) => q[1])) - 1), t = (v, d = 1) => n(tidy(v, d));
  return {
    draw: [[{ type: 'line', pts: y, color: C.red, width: 3 }, { type: 'mark', y: 1, label: 'wanted' }], [{ type: 'line', pts: bode([1], [0, 1, 1 / p], 0.05, 20).phase, color: C.blue, width: 3 }, { type: 'mark', y: -180, label: '−180°' }, { type: 'line', pts: [[w, -180], [w, pm - 180]], color: C.amber, width: 4 }, { type: 'dots', pts: [[w, pm - 180]], color: C.ink, r: 5 }]],
    read: [['Phase margin', `${t(pm, 0)}°`], ['Overshoot', `${t(100 * over)}%`], ['ζ, roughly margin ÷ 100', t(Math.sqrt(p) / 2, 2)], ['Verdict', pm > 70 ? 'calm, a little slow' : pm > 55 ? 'just right' : pm > 35 ? 'lively' : 'rings badly']],
  };
});
