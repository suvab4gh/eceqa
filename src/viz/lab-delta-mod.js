import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** One-bit delta modulation of a 1 Hz sine of height 1, fs samples a second. */
export function delta(step, fs, T = 4) {
  const pts = [];
  let y = 0, err = 0;
  for (let i = 0; i < T * fs; i++) { const x = Math.sin((2 * Math.PI * i) / fs); y += x > y ? step : -step; pts.push([i / fs, y]); if (i > fs) err += (x - y) ** 2; }
  return { pts, snr: 10 * Math.log10(0.5 / (err / ((T - 1) * fs))) };
}

export default flat([{ id: 'step', label: 'Step', value: 0.05, min: 0.02, max: 0.5, step: 0.01 }, { id: 'fs', label: 'Samples per second', value: 64, min: 16, max: 128, step: 4 }], [{ title: 'One bit a sample: up or down', x: [0, 2], y: [-1.6, 1.6], xLabel: 'time (s)' }], ({ step, fs }, n) => {
  const s = delta(step, fs), can = step * fs, t = (v, d = 2) => n(tidy(v, d));
  return {
    draw: [[{ type: 'line', name: 'signal', pts: Array.from({ length: 301 }, (_, i) => [i / 150, Math.sin((2 * Math.PI * i) / 150)]), color: C.blue, width: 2 }, { type: 'line', name: 'staircase', pts: s.pts.filter((p) => p[0] < 2).flatMap((p) => [p, [p[0] + 1 / fs, p[1]]]), color: C.red, width: 2 }]],
    read: [['It can climb', `${t(can, 1)} per second`], ['The signal climbs up to', '2π = 6.28 per second'], ['Trouble', can < 6.28 ? 'slope overload: it cannot keep up' : can > 15 ? 'granular noise: steps too coarse' : 'little'], ['Signal-to-noise', `${t(s.snr, 1)} dB`.replace('-', '−')], ['Bit rate', `${n(fs)} bit/s`]],
  };
});
