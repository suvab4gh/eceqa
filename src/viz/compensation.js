import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { add, bode, resp, roots, step } from './lib/poly.js';

const GM1 = 0.1, R1 = 1000, C1 = 0.2, R2 = 50; // mS, kΩ, pF: so time is in ns and w in Grad/s
/** Two-stage amplifier: loop gain num/den, crossover (Grad/s), phase margin (degrees) and poles. */
export function loop(cc, cl, gm2, beta) {
  const A = beta * GM1 * R1 * gm2 * R2, num = [A, (-A * cc) / gm2], den = [1, R1 * (C1 + cc * (1 + gm2 * R2)) + R2 * (cc + cl), R1 * R2 * (C1 * cl + C1 * cc + cc * cl)];
  let a = 1e-7, b = 1e4;
  for (let i = 0; i < 90; i++) { const m = Math.sqrt(a * b); if (Math.hypot(...resp(num, den, m)) > 1) a = m; else b = m; }
  const ph = bode(num, den, 1e-8, a, 300).phase.at(-1)[1], pole = roots(den).map((r) => -r[0]);
  return { num, den, w: a, pm: 180 + ph, p1: Math.min(...pole), p2: Math.max(...pole), z: gm2 / cc, A };
}

export default circuitPage([
  { id: 'cc', label: 'Miller capacitor CC', value: 1, min: 0, max: 5, step: 0.05, unit: 'pF' }, { id: 'cl', label: 'Load CL', value: 2, min: 0.5, max: 20, step: 0.5, unit: 'pF' },
  { id: 'gm2', label: 'gm of the second stage', value: 1, min: 0.2, max: 5, step: 0.1, unit: 'mS' }, { id: 'beta', label: 'Share fed back β', value: 1, min: 0.05, max: 1, step: 0.05 },
], [10, 4.6], [{ title: 'Size of the loop gain', x: [1e3, 1e10], y: [1e-3, 1e4], xlog: true, ylog: true }, { title: 'Phase of the loop (degrees)', x: [1e3, 1e10], y: [-280, 10], xlog: true, xLabel: 'frequency (Hz)' }, { title: 'Closed loop after a step', x: [0, 200], y: [-0.4, 2], xLabel: 'time (ns)' }], ({ cc, cl, gm2, beta }, n) => {
  const s = loop(cc, cl, gm2, beta), hz = 1e9 / (2 * Math.PI), b = bode(s.num, s.den, 1e3 / hz, 1e10 / hz), close = add(s.den, s.num), stable = s.pm > 0 && close.every((v) => v > 0), T = Math.min(2000, 30 / s.w);
  const f = (w) => { const v = w * hz; return v >= 1e6 ? `${n(tidy(v / 1e6, 1))} MHz` : `${n(tidy(v / 1e3, 1))} kHz`; };
  const y = step(s.num, close, T, 400).map(([t, v]) => [t, Math.max(-9, Math.min(9, v))]);
  return {
    parts: [{ k: 'text', at: [0.5, 2.6], text: 'in', bold: true }, { k: 'wire', pts: [[0.8, 2.6], [1.6, 2.6]] }, { k: 'block', at: [2.6, 2.6], w: 2, h: 1.3, label: 'stage 1\ngm1' }, { k: 'wire', pts: [[3.6, 2.6], [5.6, 2.6]] }, { k: 'block', at: [6.6, 2.6], w: 2, h: 1.3, label: 'stage 2\n−gm2' }, { k: 'wire', pts: [[7.6, 2.6], [9.4, 2.6]] }, { k: 'open', at: [9.4, 2.6] }, { k: 'C', a: [8.6, 2.6], b: [8.6, 4], label: 'CL' }, { k: 'gnd', at: [8.6, 4] }, { k: 'dot', at: [8.6, 2.6] }, { k: 'dot', at: [4.6, 2.6] }, { k: 'dot', at: [8.1, 2.6] }, { k: 'wire', pts: [[4.6, 2.6], [4.6, 1]], color: C.red }, { k: 'C', a: [4.6, 1], b: [8.1, 1], label: `CC = ${n(cc)} pF`, color: C.red }, { k: 'wire', pts: [[8.1, 1], [8.1, 2.6]], color: C.red }],
    draw: [[{ type: 'line', pts: b.mag.map(([w, m]) => [w * hz, m]), color: C.red, width: 3 }, { type: 'mark', y: 1 }, { type: 'mark', x: s.w * hz }, { type: 'cross', pts: [[s.p1 * hz, Math.hypot(...resp(s.num, s.den, s.p1))], [s.p2 * hz, Math.hypot(...resp(s.num, s.den, s.p2))]].filter((q) => q[0] > 1e3 && q[0] < 1e10), color: C.ink }], [{ type: 'line', pts: b.phase.map(([w, p]) => [w * hz, p]), color: C.blue, width: 3 }, { type: 'mark', y: -180, label: '−180°' }, { type: 'mark', x: s.w * hz }, { type: 'line', pts: [[s.w * hz, -180], [s.w * hz, s.pm - 180]], color: stable ? C.green : C.red, width: 5 }], { x: [0, T], y: [-0.4, 2], series: [{ type: 'line', pts: y, color: C.red, width: 2.5 }, { type: 'mark', y: 1 }] }],
    read: [['Phase margin', `${n(tidy(s.pm, 0))}°`], ['Loop gain is 1 at', f(s.w)], ['Poles', `${f(s.p1)} and ${f(s.p2)}`], ['Zero, right half plane', cc ? f(s.z) : 'none'], ['With feedback', !stable ? 'oscillates' : s.pm > 55 ? 'settles calmly' : 'rings']],
  };
});
