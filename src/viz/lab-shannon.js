import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Capacity in Mbit/s for a bandwidth b (MHz) and a signal-to-noise density ratio s = P/N0 (MHz). */
export const cap = (b, s) => (b > 0 ? b * Math.log2(1 + s / b) : 0);

export default flat([{ id: 'b', label: 'Bandwidth', value: 1, min: 0.1, max: 100, step: 0.1, log: true, unit: 'MHz' }, { id: 's', label: 'Signal power ÷ N₀', value: 10, min: 1, max: 100, step: 0.1, log: true, unit: 'MHz' }], [{ title: 'Highest possible bit rate (Mbit/s)', x: [0.1, 100], y: [0, 20], xlog: true, xLabel: 'bandwidth (MHz)' }], ({ b, s }, n) => {
  const c = cap(b, s), lim = s / Math.LN2, t = (v, d = 2) => n(tidy(v, d));
  return {
    draw: [{ x: [0.1, 100], y: [0, lim * 1.2], series: [{ type: 'line', pts: Array.from({ length: 121 }, (_, i) => { const x = 0.1 * 1000 ** (i / 120); return [x, cap(x, s)]; }), color: C.red, width: 3 }, { type: 'mark', y: lim, label: '1.44 P/N₀' }, { type: 'dots', pts: [[b, c]], color: C.ink, r: 6 }] }],
    read: [['Capacity', `${t(c)} Mbit/s`], ['Signal-to-noise', `${t(10 * Math.log10(s / b), 1)} dB`.replace('-', '−')], ['Bits per second per Hz', t(c / b)], ['Double the bandwidth', `+${t(100 * (cap(2 * b, s) / c - 1), 0)}%`], ['Double the power', `+${t(100 * (cap(b, 2 * s) / c - 1), 0)}%`]],
  };
});
