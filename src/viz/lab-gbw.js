import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const GBW = 1e6, A0 = 1e5;

export default flat([{ id: 'G', label: 'Gain you build', value: 100, min: 1, max: 10000, step: 0.1, log: true }, { id: 'v', label: 'Output swing, peak', value: 5, min: 0.1, max: 10, step: 0.1, unit: 'V' }], [{ title: 'Gain against frequency, op-amp with 1 MHz gain–bandwidth', x: [1, 1e7], y: [0.1, 1e6], xlog: true, ylog: true, xLabel: 'frequency (Hz)' }], ({ G, v }, n) => {
  const bw = GBW / G, pts = (f) => curve((u) => u, 0, 7, 250).map(([u]) => [10 ** u, f(10 ** u)]), slew = 5e5 / (2 * Math.PI * v), t = (f) => (f >= 1e6 ? `${n(tidy(f / 1e6, 2))} MHz` : f >= 1000 ? `${n(tidy(f / 1000, 2))} kHz` : `${n(tidy(f, 1))} Hz`);
  return {
    draw: [[{ type: 'line', name: 'op-amp alone', pts: pts((f) => A0 / Math.hypot(1, (f * A0) / GBW)), color: C.muted, width: 2 }, { type: 'line', name: 'your amplifier', pts: pts((f) => G / Math.hypot(1, f / bw)), color: C.red, width: 3 }, { type: 'dots', pts: [[bw, G / Math.SQRT2]], color: C.ink, r: 6 }]],
    read: [['Bandwidth', t(bw)], ['Gain × bandwidth', 'always 1 MHz'], ['Spare loop gain at DC', `${n(tidy(A0 / G, 1))}×: this is what fixes errors`], ['Largest sine at this swing, 0.5 V/µs slew rate', t(slew)]],
  };
});
