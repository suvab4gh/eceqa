import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { ser } from './lab-error-rate.js';

/** Least Eb/N0 (dB) for r bits per second per Hz. */
export const floor = (r) => 10 * Math.log10((2 ** r - 1) / r);
const need = (M, target) => { let d = -2; while (ser(M, d) / Math.log2(M) > target) d += 0.02; return d; };

export default flat([{ id: 'M', label: 'Modulation', value: '16', options: [['4', '4-QAM'], ['16', '16-QAM'], ['64', '64-QAM'], ['256', '256-QAM']] }, { id: 'e', label: 'Errors allowed, 10 to the power', value: -5, min: -7, max: -2, step: 1 }], [{ title: 'Where each modulation stands', x: [-3, 26], y: [0, 9], xLabel: 'Eb/N₀ (dB)', yLabel: 'bits per second per Hz' }], ({ M, e }, n) => {
  const all = [4, 16, 64, 256].map((m) => [need(m, 10 ** e), Math.log2(m)]), k = Math.log2(+M), now = all.find((p) => p[1] === k), t = (v) => n(tidy(v, 1)).replace('-', '−');
  return {
    draw: [[{ type: 'line', name: 'Shannon’s limit', pts: Array.from({ length: 181 }, (_, i) => [floor(0.01 + i / 20), 0.01 + i / 20]), color: C.green, width: 3 }, { type: 'mark', x: -1.59, label: '−1.59 dB' }, { type: 'dots', pts: all, color: C.blue, r: 6 }, { type: 'line', pts: [[floor(k), k], now], color: C.amber, width: 4 }, { type: 'dots', pts: [now], color: C.ink, r: 7 }]],
    read: [['It needs', `${t(now[0])} dB`], ['Shannon needs', `${t(floor(k))} dB`], ['Gap', `${t(now[0] - floor(k))} dB, for coding to win back`], ['Below −1.59 dB', 'nothing works, at any speed']],
  };
});
