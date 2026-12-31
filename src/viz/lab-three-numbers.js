import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 'a', label: 'Start value', value: 2, min: -10, max: 10, step: 0.5 }, { id: 'b', label: 'Final value', value: 8, min: -10, max: 10, step: 0.5 }, { id: 't', label: 'Time constant', value: 1, min: 0.2, max: 3, step: 0.05, unit: 'ms' }, { id: 'v', label: 'When does it reach', value: 5, min: -10, max: 10, step: 0.5 }], [
  { title: 'Three numbers fix the whole curve', x: [0, 8], y: [-11, 11], xLabel: 'time (ms)' },
], ({ a, b, t, v }, n) => {
  const f = (u) => b + (a - b) * Math.exp(-u / t), k = (a - b) / (v - b), T = k > 1 - 1e-9 ? t * Math.log(k) : NaN, s = (x) => n(tidy(x));
  return {
    draw: [[{ type: 'mark', y: b, label: 'final' }, { type: 'line', name: 'first tangent', pts: [[0, a], [t, b]], color: C.amber }, { type: 'line', pts: curve(f, 0, 8), color: C.red, width: 3 }, { type: 'dots', pts: [[0, a]], color: C.blue, r: 7 }, T < 8 && { type: 'dots', pts: [[T, v]], color: C.ink, r: 7 }, T < 8 && { type: 'line', pts: [[T, -11], [T, v], [0, v]], color: C.axis, dash: [4, 4] }]],
    read: [['x(t)', `${s(b)} ${a - b < 0 ? '−' : '+'} ${s(Math.abs(a - b))} e^(−t/${s(t)})`], ['Reaches it at', Number.isFinite(T) ? `${s(t)} × ln(${s(k)}) = ${s(T)} ms` : 'never: it is not on the way']],
  };
});
