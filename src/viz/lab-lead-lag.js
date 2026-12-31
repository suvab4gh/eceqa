import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { bode } from './lib/poly.js';

export default flat([{ id: 'z', label: 'Zero', value: 1, min: 0.05, max: 50, step: 0.1, log: true, unit: 'rad/s' }, { id: 'p', label: 'Pole', value: 10, min: 0.05, max: 50, step: 0.1, log: true, unit: 'rad/s' }], [{ title: 'Phase it adds (degrees)', x: [0.01, 200], y: [-90, 90], xlog: true, xLabel: 'ω (rad/s)' }, { title: 'Size of (1 + s/z) / (1 + s/p)', x: [0.01, 200], y: [0.005, 200], xlog: true, ylog: true, xLabel: 'ω (rad/s)' }], ({ z, p }, n) => {
  const b = bode([1, 1 / z], [1, 1 / p], 0.01, 200), a = p / z, best = (Math.asin((a - 1) / (a + 1)) * 180) / Math.PI, wm = Math.sqrt(z * p), t = (v) => n(tidy(v, 2)).replace('-', '−');
  return {
    draw: [[{ type: 'line', pts: b.phase, color: C.blue, width: 3 }, { type: 'mark', x: wm }, { type: 'dots', pts: [[wm, best]], color: C.ink, r: 6 }], [{ type: 'line', pts: b.mag, color: C.red, width: 3 }, { type: 'mark', y: 1 }, { type: 'dots', pts: [[z, Math.hypot(1, 1) / Math.hypot(1, z / p)]], color: C.blue, r: 6 }, { type: 'cross', pts: [[p, Math.hypot(1, p / z) / Math.SQRT2]], color: C.red }]],
    read: [['Kind', a > 1.02 ? 'lead: zero first' : a < 0.98 ? 'lag: pole first' : 'nothing: they cancel'], ['Most phase', `${t(best)}° at ${t(wm)} rad/s`], ['Gain, fast ÷ slow', `${t(a)}×`], ['Use it to', a > 1 ? 'win phase margin and speed, at the crossover' : 'win accuracy, far below the crossover']],
  };
});
