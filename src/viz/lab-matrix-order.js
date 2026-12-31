import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const F = [[0, 0], [0, 2], [1.2, 2], [1.2, 1.6], [0.4, 1.6], [0.4, 1.15], [0.95, 1.15], [0.95, 0.75], [0.4, 0.75], [0.4, 0], [0, 0]];

export default flat([
  { id: 't', label: 'R turns by', value: 45, min: 0, max: 180, step: 1, unit: '°' }, { id: 's', label: 'S stretches sideways by', value: 2, min: 0.3, max: 2.5, step: 0.05, unit: '×' },
], [{ title: 'The same two steps in both orders', x: [-6, 6], y: [-3, 3], square: true, hover: false }], ({ t, s }, n) => {
  const c = Math.cos((t * Math.PI) / 180), d = Math.sin((t * Math.PI) / 180), R = ([x, y]) => [c * x - d * y, d * x + c * y], S = ([x, y]) => [s * x, y], gap = Math.max(...F.map((p) => { const u = S(R(p)), v = R(S(p)); return Math.hypot(u[0] - v[0], u[1] - v[1]); }));
  const v = (x) => n(tidy(x, 2));
  return {
    draw: [[{ type: 'line', name: 'start', pts: F, color: C.axis }, { type: 'line', name: 'turn, then stretch: SR', pts: F.map((p) => S(R(p))), color: C.blue, width: 3 }, { type: 'line', name: 'stretch, then turn: RS', pts: F.map((p) => R(S(p))), color: C.red, width: 3 }]],
    read: [['SR', `[${v(s * c)}, ${v(-s * d)}; ${v(d)}, ${v(c)}]`], ['RS', `[${v(s * c)}, ${v(-d)}; ${v(s * d)}, ${v(c)}]`], ['Same result?', gap < 0.03 ? 'yes, here they commute' : 'no'], ['Both change area by', `${v(s)}×`]],
  };
});
