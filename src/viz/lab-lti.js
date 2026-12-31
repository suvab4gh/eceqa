import { C } from './lib/colors.js';
import { curve, flat } from './lib/flat.js';

const S = { avg: ['Average of the last second', (x) => (t) => { let s = 0; for (let k = 0; k < 40; k++) s += x(t - (k + 0.5) / 40); return s / 40; }], sq: ['x²', (x) => (t) => x(t) ** 2], ramp: ['t · x(t)', (x) => (t) => (t * x(t)) / 3], fast: ['x(2t)', (x) => (t) => x(2 * t)], add: ['x(t) + 0.5', (x) => (t) => x(t) + 0.5] };
const x = (t) => (t > 0 && t < 2 ? Math.sin((Math.PI * t) / 2) : 0);

export default flat([{ id: 's', label: 'System', value: 'avg', options: Object.entries(S).map(([k, v]) => [k, v[0]]) }, { id: 'q', label: 'Test', value: 'shift', options: [['shift', 'Delay the input'], ['scale', 'Make the input bigger']] }, { id: 'k', label: 'By', value: 1.5, min: 0.5, max: 3, step: 0.05 }], [
  { title: 'Do both orders agree?', x: [-1, 7], y: [-0.2, 3], xLabel: 't', hover: false },
], ({ s, q, k }) => {
  const [, sys] = S[s], shift = q === 'shift', first = shift ? sys((t) => x(t - k)) : sys((t) => k * x(t)), y = sys(x), after = shift ? (t) => y(t - k) : (t) => k * y(t);
  const a = curve(first, -1, 7, 500), b = curve(after, -1, 7, 500), gap = Math.max(...a.map((p, i) => Math.abs(p[1] - b[i][1]))), ok = gap < 0.03, top = Math.max(1.2, ...a.map((p) => p[1]), ...b.map((p) => p[1])) * 1.15;
  return {
    draw: [{ series: [{ type: 'line', name: 'input', pts: curve(x, -1, 7), color: C.pale }, { type: 'line', name: shift ? 'delay, then system' : 'enlarge, then system', pts: a, color: C.blue, width: 6, alpha: 0.5 }, { type: 'line', name: shift ? 'system, then delay' : 'system, then enlarge', pts: b, color: C.red, width: 2.5 }], x: [-1, 7], y: [-0.2, top] }],
    read: [['The two orders', ok ? 'agree' : 'differ'], ['So the system is', shift ? (ok ? 'time-invariant' : 'time-varying') : ok ? 'passing this test for linearity' : 'not linear']],
  };
});
