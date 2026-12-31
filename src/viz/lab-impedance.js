import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const E = { r: ['Resistor, 100 Ω', () => 100, 0, 'in step'], l: ['Coil, 10 mH', (f) => 2 * Math.PI * f * 0.01, 90, 'current lags by 90°'], c: ['Capacitor, 1 µF', (f) => 1 / (2 * Math.PI * f * 1e-6), -90, 'current leads by 90°'] };

export default flat([{ id: 'e', label: 'Part', value: 'l', options: Object.entries(E).map(([k, v]) => [k, v[0]]) }, { id: 'f', label: 'Frequency', value: 1000, min: 50, max: 50000, log: true, unit: 'Hz' }], [
  { title: 'Voltage and current', x: [0, 2], y: [-1.2, 1.2], xLabel: 'cycles', hover: false }, { title: 'Size of the impedance', x: [50, 50000], y: [1, 10000], xlog: true, ylog: true, xLabel: 'frequency (Hz)', yLabel: 'ohms' },
], ({ e, f }, n) => {
  const [, Z, ph, say] = E[e], line = (k) => Array.from({ length: 61 }, (_, i) => { const u = 50 * 1000 ** (i / 60); return [u, E[k][1](u)]; }), big = Math.min(1, 100 / Z(f));
  return {
    draw: [[{ type: 'line', name: 'voltage', pts: curve((t) => Math.cos(2 * Math.PI * t), 0, 2), color: C.blue, width: 3 }, { type: 'line', name: 'current', pts: curve((t) => big * Math.cos(2 * Math.PI * t - (ph * Math.PI) / 180), 0, 2), color: C.red, width: 3 }], [...['r', 'l', 'c'].filter((k) => k !== e).map((k) => ({ type: 'line', quiet: true, pts: line(k), color: C.pale })), { type: 'line', pts: line(e), color: C.green, width: 3 }, { type: 'dots', pts: [[f, Z(f)]], color: C.ink, r: 6 }]],
    read: [['|Z|', `${n(+Z(f).toPrecision(3))} Ω`], ['Timing', say], ['At very low frequency it is', e === 'l' ? 'a wire' : e === 'c' ? 'a gap' : 'the same'], ['At very high frequency', e === 'l' ? 'a gap' : e === 'c' ? 'a wire' : 'the same']],
  };
});
