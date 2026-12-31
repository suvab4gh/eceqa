import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Best signal-to-noise ratio (dB) of an N-bit quantiser with noise shaping of order L, oversampled osr times. */
export const snr = (N, L, osr) => 6.02 * N + 1.76 + 10 * Math.log10((2 * L + 1) / Math.PI ** (2 * L)) + (2 * L + 1) * 10 * Math.log10(osr);

export default flat([{ id: 'L', label: 'Order of the loop', value: 1, min: 0, max: 3, step: 1, jump: true }, { id: 'o', label: 'Oversampling, 2 to the power', value: 6, min: 0, max: 8, step: 1, jump: true }], [{ title: 'Where the quantisation noise goes', x: [0.001, 0.5], y: [1e-8, 100], xlog: true, ylog: true, xLabel: 'frequency ÷ sampling rate' }, { title: 'Signal-to-noise of a 1-bit converter (dB)', x: [0, 8], y: [0, 170], xLabel: 'oversampling, 2 to the power' }], ({ L, o }, n) => {
  const osr = 2 ** o, f = Array.from({ length: 161 }, (_, i) => 0.001 * 500 ** (i / 160)), shape = (l) => f.map((x) => [x, Math.max(1e-9, (2 * Math.sin(Math.PI * x)) ** (2 * l))]), s = snr(1, L, osr);
  return {
    draw: [[{ type: 'band', x: [0.001, 0.5 / osr], y: [1e-8, 100], color: C.green, alpha: 0.12 }, { type: 'line', name: 'plain', pts: shape(0), color: C.pale, width: 2 }, { type: 'line', name: 'shaped', pts: shape(L), color: C.red, width: 3 }, { type: 'mark', x: 0.5 / osr, label: 'you keep only this side' }], [...[0, 1, 2, 3].map((l) => ({ type: 'line', pts: [[0, snr(1, l, 1)], [8, snr(1, l, 256)]], color: l === L ? C.red : C.pale, width: l === L ? 3 : 2 })), { type: 'dots', pts: [[o, s]], color: C.ink, r: 6 }]],
    read: [['Signal-to-noise', `${n(tidy(s, 1))} dB`], ['As good as', `${n(tidy((s - 1.76) / 6.02, 1))} bits, from one`], ['Each doubling of speed gives', `${n(tidy((2 * L + 1) * 3.01, 1))} dB`], ['The trick', L ? 'the loop pushes noise up, out of the band' : 'spread the noise over a wider band']],
  };
});
