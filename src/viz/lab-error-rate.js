import { core } from '../core/index.js';
import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Symbol error rate of square M-QAM against Eb/N0 in dB. */
export const ser = (M, db) => { const k = Math.log2(M), q = 2 * (1 - 1 / Math.sqrt(M)) * core.qfunc(Math.sqrt((3 * k * 10 ** (db / 10)) / (M - 1))); return 1 - (1 - q) ** 2; };

export default flat([{ id: 'M', label: 'Constellation', value: '16', options: [['4', '4-QAM'], ['16', '16-QAM'], ['64', '64-QAM'], ['256', '256-QAM']] }, { id: 'd', label: 'Energy per bit over noise, Eb/N₀', value: 12, min: 0, max: 26, step: 0.25, unit: 'dB' }], [{ title: 'Bit error rate (log scale)', x: [0, 26], y: [1e-7, 1], ylog: true, xLabel: 'Eb/N₀ (dB)' }], ({ M, d }, n) => {
  const m = +M, k = Math.log2(m), b = (q, u) => ser(q, u) / Math.log2(q), line = (q) => Array.from({ length: 105 }, (_, i) => [i / 4, Math.max(1e-9, b(q, i / 4))]);
  let need = 0; while (b(m, need) > 1e-5) need += 0.05;
  return {
    draw: [[{ type: 'mark', y: 1e-5, label: '1 in 100 000' }, ...[4, 16, 64, 256].filter((q) => q !== m).map((q) => ({ type: 'line', quiet: true, pts: line(q), color: C.pale })), { type: 'line', pts: line(m), color: C.red, width: 3 }, { type: 'dots', pts: [[d, Math.max(1e-7, b(m, d))]], color: C.ink, r: 6 }]],
    read: [['Bits per symbol', String(k)], ['Bit error rate', n(+b(m, d).toPrecision(2))], ['Needed for 10⁻⁵', `${n(tidy(need, 1))} dB`], ['Price of 2 more bits', 'about 4 to 5 dB each time']],
  };
});
