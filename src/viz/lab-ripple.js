import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Gain in dB of a perfect cable between two mismatches, at electrical length th (radians, one way). */
export const between = (g1, g2, th) => 10 * Math.log10(((1 - g1 * g1) * (1 - g2 * g2)) / (1 + (g1 * g2) ** 2 - 2 * g1 * g2 * Math.cos(2 * th)));

export default flat([{ id: 'a', label: '|Γ| at the source end', value: 0.3, min: 0, max: 0.9, step: 0.02 }, { id: 'b', label: '|Γ| at the load end', value: 0.3, min: 0, max: 0.9, step: 0.02 }, { id: 'L', label: 'Cable length', value: 1, min: 0.1, max: 5, step: 0.1, unit: 'm' }], [{ title: 'Gain through a perfect cable with two bad ends (dB)', x: [0, 1000], y: [-4, 1], xLabel: 'frequency (MHz)' }], ({ a, b, L }, n) => {
  const v = 200, pts = Array.from({ length: 1001 }, (_, i) => [i, between(a, b, (2 * Math.PI * i * L) / v)]), hi = between(a, b, 0), lo = between(a, b, Math.PI / 2), f = (q) => n(tidy(q, 2)).replace('-', '−'); // v: 200 metres per microsecond
  return {
    draw: [{ series: [{ type: 'mark', y: hi, label: 'echoes in step' }, { type: 'mark', y: lo, label: 'echoes against' }, { type: 'line', pts, color: C.red, width: 2.5 }], x: [0, 1000], y: [Math.min(-1, lo * 1.25), Math.max(0.4, hi + 0.4)] }],
    read: [['Best', `${f(hi)} dB`], ['Worst', `${f(lo)} dB`], ['Ripple', `${f(hi - lo)} dB`], ['One ripple every', `v ÷ 2L = ${n(tidy(v / 2 / L, 1))} MHz`], ['So from the ripple you can find', 'how far apart the two faults are']],
  };
});
