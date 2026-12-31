import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { add, step } from './lib/poly.js';

const LOOP = { 0: { num: [1], den: [1, 1] }, 1: { num: [1], den: [0, 1, 0.3] }, 2: { num: [1, 1.5], den: [0, 0, 1] } };
/** What the closed loop leaves as error for a step (0), ramp (1) or parabola (2) with a loop of the given type and gain K. */
export const left = (type, input, K) => (input < type ? 0 : input > type ? Infinity : input === 0 ? 1 / (1 + K) : 1 / K);

export default flat([{ id: 'type', label: 'Integrators in the loop', value: '1', options: [['0', 'None'], ['1', 'One'], ['2', 'Two']] }, { id: 'u', label: 'Target moves like a', value: '1', options: [['0', 'Step'], ['1', 'Ramp'], ['2', 'Parabola']] }, { id: 'K', label: 'Gain', value: 3, min: 1, max: 20, step: 0.5 }], [{ title: 'Target and output', x: [0, 6], y: [0, 6], xLabel: 'time (s)' }, { title: 'Error', x: [0, 6], y: [0, 1], xLabel: 'time (s)' }], ({ type, u, K }, n) => {
  const L = LOOP[type], num = L.num.map((v) => v * K), T = 6, den = [...Array(+u).fill(0), ...add(L.den, num)], y = step(num, den, T, 400), r = y.map(([t]) => [t, [1, t, (t * t) / 2][u]]), e = y.map(([t, v], i) => [t, r[i][1] - v]), top = Math.max(1.4, ...r.map((q) => q[1])), big = Math.max(0.2, ...e.map((q) => Math.abs(q[1]))), end = left(+type, +u, K);
  return {
    draw: [{ x: [0, T], y: [0, top * 1.05], series: [{ type: 'line', name: 'target', pts: r, color: C.muted, width: 2, dash: [6, 4] }, { type: 'line', name: 'output', pts: y, color: C.red, width: 3 }] }, { x: [0, T], y: [-0.3 * big, big * 1.1], series: [{ type: 'line', pts: e, color: C.blue, width: 3 }, { type: 'mark', y: 0 }] }],
    read: [['Error in the end', end === 0 ? 'none' : end === Infinity ? 'grows for ever' : n(tidy(end, 3))], ['Formula', end === 0 ? 'an integrator to spare' : end === Infinity ? 'one integrator too few' : u === '0' ? '1 ÷ (1 + K)' : '1 ÷ K'], ['Why', 'an integrator’s output keeps moving until its input is zero']],
  };
});
