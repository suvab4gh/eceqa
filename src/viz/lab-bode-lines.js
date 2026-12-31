import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { bode, mul } from './lib/poly.js';

export default flat([{ id: 'K', label: 'Gain', value: 10, min: 0.1, max: 100, step: 0.1, log: true }, { id: 'p1', label: 'First pole', value: 1, min: 0.01, max: 100, step: 0.1, log: true, unit: 'rad/s' }, { id: 'p2', label: 'Second pole', value: 100, min: 0.01, max: 1000, step: 0.1, log: true, unit: 'rad/s' }, { id: 'z', label: 'Zero', value: 10, min: 0.01, max: 1000, step: 0.1, log: true, unit: 'rad/s' }, { id: 'zero', label: 'Use the zero', value: false }], [{ title: 'Size (dB)', x: [0.01, 1000], y: [-80, 60], xlog: true }, { title: 'Phase (degrees)', x: [0.01, 1000], y: [-200, 100], xlog: true, xLabel: 'ω (rad/s)' }], ({ K, p1, p2, z, zero }, n) => {
  const num = zero ? [K, K / z] : [K], b = bode(num, mul([1, 1 / p1], [1, 1 / p2]), 0.01, 1000), db = (v) => 20 * Math.log10(v), w = Array.from({ length: 301 }, (_, i) => 0.01 * 1e5 ** (i / 300));
  const line = (x) => db(K) - (x > p1 ? db(x / p1) : 0) - (x > p2 ? db(x / p2) : 0) + (zero && x > z ? db(x / z) : 0), ramp = (x, c) => 45 * Math.max(0, Math.min(2, Math.log10(x / c) + 1)), ph = (x) => -ramp(x, p1) - ramp(x, p2) + (zero ? ramp(x, z) : 0), slope = Math.round((line(1000) - line(900)) / Math.log10(1000 / 900));
  return {
    draw: [[{ type: 'line', name: 'exact', pts: b.mag.map(([x, m]) => [x, db(m)]), color: C.red, width: 3 }, { type: 'line', name: 'straight lines', pts: w.map((x) => [x, line(x)]), color: C.ink, width: 1.5, dash: [6, 4] }, { type: 'mark', x: p1, label: 'pole' }, { type: 'mark', x: p2, label: 'pole' }, ...(zero ? [{ type: 'mark', x: z, label: 'zero' }] : [])], [{ type: 'line', name: 'exact', pts: b.phase, color: C.blue, width: 3 }, { type: 'line', name: 'straight lines', pts: w.map((x) => [x, ph(x)]), color: C.ink, width: 1.5, dash: [6, 4] }]],
    read: [['Starts at', `20 log ${n(tidy(K, 2))} = ${n(tidy(db(K), 1))} dB`], ['Each pole', 'bends it down by 20 dB per decade'], ['Slope at the right end', `${String(slope).replace('-', '−')} dB per decade`], ['Largest miss', '3 dB, at a lone corner']],
  };
});
