import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { add, mul, roots, step } from './lib/poly.js';

const PLANT = mul(mul([1, 1], [1, 0.5]), [1, 0.2]), TF = 0.02; // 1/((s+1)(0.5s+1)(0.2s+1)), and a small filter on the D part
/** Step response, response to a load at the plant input, and poles, for a PID controller round a three-lag plant. */
export function pid(kp, ki, kd, T = 15) {
  const c = [ki, kp + ki * TF, kd + kp * TF], cd = ki ? [0, 1, TF] : [1, TF], cn = ki ? c : [kp, kd + kp * TF], open = mul(cd, PLANT), den = add(open, cn), y = step(cn, den, T, 600), load = step(cd, den, T, 600), r = roots(den);
  return { y, load, r, stable: r.every((p) => p[0] < 0), final: ki ? 1 : kp / (1 + kp) };
}

const w = (...pts) => ({ k: 'wire', pts });

export default circuitPage([
  { id: 'kp', label: 'P: react to the error now', value: 4, min: 0, max: 20, step: 0.1 }, { id: 'ki', label: 'I: react to error that stays', value: 0, min: 0, max: 15, step: 0.1 }, { id: 'kd', label: 'D: react to where it is heading', value: 0, min: 0, max: 5, step: 0.05 },
], [12.4, 5], [{ title: 'Output after a step in the target', x: [0, 15], y: [0, 2], xLabel: 'time (s)' }, { title: 'Output after a load arrives', x: [0, 15], y: [-0.4, 0.6], xLabel: 'time (s)' }, { title: 'Closed-loop poles', x: [-8, 2], y: [-5, 5], square: true, hover: false }], ({ kp, ki, kd }, n) => {
  const s = pid(kp, ki, kd), cut = (v, m) => v.map(([t, y]) => [t, Math.max(-m, Math.min(m, y))]), peak = Math.max(...s.y.map((q) => q[1])), band = 0.02 * Math.max(0.05, s.final), late = [...s.y].reverse().find((q) => Math.abs(q[1] - s.final) > band), t = (v, d = 2) => n(tidy(v, d));
  const box = (y, label, on) => [w([3.4, y], [4.2, y]), { k: 'block', at: [5.2, y], w: 2, h: 0.9, label, color: on ? C.red : C.pale, ink: on ? C.ink : C.muted }, w([6.2, y], [7, y])];
  return {
    parts: [{ k: 'text', at: [0.6, 2.2], text: 'target', bold: true }, w([1.2, 2.2], [1.8, 2.2]), { k: 'block', at: [2.1, 2.2], w: 0.6, h: 0.6, label: 'Σ' }, w([2.4, 2.2], [3.4, 2.2]), { k: 'text', at: [2.9, 1.9], text: 'error' }, w([3.4, 0.9], [3.4, 3.5]), ...box(0.9, `P  ${n(kp)}`, kp > 0), ...box(2.2, `I  ${n(ki)}`, ki > 0), ...box(3.5, `D  ${n(kd)}`, kd > 0), w([7, 0.9], [7, 3.5]), w([7, 2.2], [8, 2.2]), { k: 'block', at: [9, 2.2], w: 2, h: 1.1, label: 'plant\n3 lags' }, w([10, 2.2], [11.6, 2.2]), { k: 'text', at: [11.7, 2.2], text: 'out', align: 'start', bold: true }, w([10.8, 2.2], [10.8, 4.6], [2.1, 4.6], [2.1, 2.5]), { k: 'text', at: [2.4, 2.8], text: '−', bold: true }, { k: 'dot', at: [10.8, 2.2] }, { k: 'flow', pts: [[1.2, 2.2], [10.8, 2.2], [10.8, 4.6], [2.1, 4.6], [2.1, 2.5]], i: 1.5 }],
    draw: [[{ type: 'mark', y: 1, label: 'target' }, { type: 'line', pts: cut(s.y, 9), color: C.red, width: 3 }], [{ type: 'mark', y: 0 }, { type: 'line', pts: cut(s.load, 9), color: C.blue, width: 3 }], [{ type: 'band', x: [0, 20], y: [-20, 20], color: C.red, alpha: 0.08 }, { type: 'cross', pts: s.r.filter((p) => p[0] > -8), color: C.red }]],
    read: s.stable ? [['Final error', t(1 - s.final, 3)], ['Overshoot', `${t(Math.max(0, 100 * (peak / Math.max(1e-9, s.final) - 1)), 0)}%`], ['Settles (2%) after', late && late[0] < 14.9 ? `${t(late[0], 1)} s` : 'more than 15 s'], ['Load leaves an error of', ki ? '0' : t(1 / (1 + kp), 3)]] : [['Verdict', 'unstable: it swings wider and wider'], ['Try', 'less P or I, or a little D']],
  };
});
