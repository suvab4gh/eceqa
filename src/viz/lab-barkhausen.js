import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { bode } from './lib/poly.js';

// Feedback networks with RC = 1, times the sign of their amplifier.
const NET = {
  wien: { num: [0, 1], den: [1, 3, 1], f0: 1, need: 3 },
  shift: { num: [0, 0, 0, -1], den: [1, 5, 6, 1], f0: 1 / Math.sqrt(6), need: 29 },
};

export default flat([{ id: 'k', label: 'Network', value: 'wien', options: [['wien', 'Wien bridge'], ['shift', 'Three RC sections']] }, { id: 'K', label: 'Amplifier gain', value: 3, min: 1, max: 40, step: 0.1 }], [{ title: 'Size of the loop gain', x: [0.05, 20], y: [0.01, 10], xlog: true, ylog: true, xLabel: 'frequency × 2πRC' }, { title: 'Phase round the loop (degrees)', x: [0.05, 20], y: [-180, 180], xlog: true, xLabel: 'frequency × 2πRC' }], ({ k, K }, n) => {
  const net = NET[k], b = bode(net.num, net.den, 0.05, 20), wrap = b.phase.map(([w, p]) => [w, p - 360 * Math.round(p / 360)]), loop = K / net.need, t = (v) => n(tidy(v, 3));
  return {
    draw: [[{ type: 'line', pts: b.mag.map(([w, m]) => [w, m * K]), color: C.red, width: 3 }, { type: 'mark', y: 1, label: '1' }, { type: 'mark', x: net.f0 }, { type: 'dots', pts: [[net.f0, loop]], color: C.ink, r: 6 }], [{ type: 'line', pts: wrap, color: C.blue, width: 3 }, { type: 'mark', y: 0 }, { type: 'mark', x: net.f0 }, { type: 'dots', pts: [[net.f0, 0]], color: C.ink, r: 5 }]],
    read: [['Phase is zero at', `${t(net.f0)} ÷ (2πRC)`], ['Loop gain there', t(loop)], ['Gain it needs', String(net.need)], ['So it', loop < 0.995 ? 'dies away' : loop > 1.005 ? 'grows until something limits it' : 'oscillates steadily']],
  };
});
