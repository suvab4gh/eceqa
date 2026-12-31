import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'f', label: 'Tone frequency, in cycles per sample', value: 0.25, min: 0.02, max: 0.48, step: 0.0025 },
  { id: 'n', label: 'Samples taken N', value: 16, min: 4, max: 64, step: 1, jump: true },
  { id: 'pad', label: 'Zeros added', value: '1', options: [['1', 'None'], ['2', 'To 2N'], ['4', 'To 4N']] },
  { id: 'win', label: 'Window', value: 'rect', options: [['rect', 'None'], ['hann', 'Hann']] },
], [
  { title: 'Spectrum of the samples', x: [0, 1], y: [0, 10], xLabel: 'frequency (cycles per sample)' },
  { title: 'Samples', x: [0, 16], y: [-1.15, 1.15], xLabel: 'sample number', hover: false },
], ({ f, n, pad, win }, num) => {
  const N = Math.round(n), M = N * pad, x = Array.from({ length: N }, (_, k) => Math.cos(2 * Math.PI * f * k) * (win === 'hann' ? 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / N) : 1));
  const X = (u) => { let re = 0, im = 0; x.forEach((v, k) => { re += v * Math.cos(2 * Math.PI * u * k); im -= v * Math.sin(2 * Math.PI * u * k); }); return Math.hypot(re, im); };
  const smooth = Array.from({ length: 1001 }, (_, k) => [k / 1000, X(k / 1000)]), bins = Array.from({ length: M }, (_, k) => [k / M, X(k / M)]), top = Math.max(...smooth.map((q) => q[1])) * 1.12;
  const best = bins.slice(0, Math.floor(M / 2) + 1).reduce((a, b) => (b[1] > a[1] + 1e-9 ? b : a)), cycles = f * N, whole = Math.abs(cycles - Math.round(cycles)) < 1e-6;
  return {
    draw: [
      { series: [{ type: 'band', x: [0.5, 1], color: C.axis, label: 'mirror image' }, { type: 'line', name: 'DTFT, every frequency', pts: smooth, color: C.blue }, { type: 'stem', name: 'DFT, the bins', pts: bins, color: C.red, r: M > 80 ? 2.5 : 4.5 }], x: [0, 1], y: [0, top] },
      { series: [{ type: 'stem', pts: [...x.map((v, k) => [k, v]), ...Array.from({ length: M - N }, (_, k) => [N + k, 0])], color: C.ink, r: M > 80 ? 2 : 3.5 }], x: [-0.5, M], y: [-1.15, 1.15] },
    ],
    read: [['Cycles in the record, f × N', num(tidy(cycles))], ['Bins', num(M)], ['Bin spacing 1/M', num(tidy(1 / M, 4))], ['Tallest bin says f =', num(tidy(best[0], 4))], ['Leakage', whole && win === 'rect' ? 'none: a whole number of cycles' : 'yes: energy spreads into other bins']],
  };
});
