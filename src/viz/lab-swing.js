import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([{ id: 'x', label: 'Oxide thickness', value: 5, min: 1, max: 20, step: 0.5, unit: 'nm' }, { id: 'vt', label: 'Threshold voltage', value: 0.45, min: 0.1, max: 0.8, step: 0.01, unit: 'V' }, { id: 'T', label: 'Temperature', value: 300, min: 250, max: 400, step: 5, unit: 'K' }], [{ title: 'Drain current (log scale)', x: [0, 1.2], y: [1e-12, 1e-3], ylog: true, xLabel: 'gate voltage (V)', yLabel: 'amps' }], ({ x, vt, T }, n) => {
  const kT = 8.617e-5 * T, m = 1 + (3 * x) / 104, I = (v) => 4e-7 * Math.log(1 + Math.exp((v - vt) / (2 * m * kT))) ** 2 * (kT / 0.02585) ** 2, S = 1000 * m * kT * Math.LN10; // Wmax = 104 nm at 1e17/cm3
  const pts = Array.from({ length: 241 }, (_, i) => [i / 200, I(i / 200)]);
  return {
    draw: [[{ type: 'band', x: [0, vt], color: C.axis, alpha: 0.2, label: 'below threshold' }, { type: 'mark', x: vt, label: 'VTH' }, { type: 'line', pts, color: C.red, width: 3 }, { type: 'dots', pts: [[0, I(0)], [1, I(1)]], color: C.ink, r: 6 }]],
    read: [['Swing, for 10× the current', `${n(tidy(S, 1))} mV`], ['Best possible at this temperature', `${n(tidy(1000 * kT * Math.LN10, 1))} mV`], ['Leak when “off”, at 0 V', `${n(+(1e9 * I(0)).toPrecision(2))} nA`], ['On ÷ off', n(+(I(1) / I(0)).toPrecision(2))]],
  };
});
