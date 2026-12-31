import { core } from '../core/index.js';
import { C } from './lib/colors.js';

export default {
  controls: [
    { id: 'f', label: 'Signal frequency f', value: 3, min: 1, max: 20, step: 0.1, unit: 'Hz' },
    { id: 'fs', label: 'Sampling rate fs', value: 20, min: 4, max: 40, step: 0.5, unit: 'Hz' },
    { id: 'phase', label: 'Phase', value: 0, min: -180, max: 180, step: 5, unit: '°' },
    { id: 'rebuilt', label: 'Show the rebuilt signal', value: true },
  ],

  create(stage) {
    const time = stage.big({ title: 'One second of the signal', x: [0, 1], y: [-1.5, 1.5], yTicks: [-1, 0, 1], xLabel: 'time (s)' });
    const spec = stage.plot({ title: 'Spectrum after sampling', x: [-45, 45], y: [0, 1.5], yTicks: [], xLabel: 'frequency (Hz)', hover: false });
    const fold = stage.plot({ title: 'Which frequency comes back out', x: [0, 20], y: [0, 20], xLabel: 'frequency in (Hz)', yLabel: 'frequency out (Hz)' });

    return {
      update({ f, fs, phase, rebuilt }) {
        const ph = (phase * Math.PI) / 180, real = [], copy = [], dots = [];
        for (let i = 0; i <= 600; i++) {
          const t = i / 600;
          real.push([t, Math.cos(2 * Math.PI * f * t + ph)]);
          if (rebuilt) copy.push([t, core.reconstruct(f, ph, fs, t, 200)]);
        }
        for (let n = 0; n / fs <= 1 + 1e-9; n++) dots.push([n / fs, Math.cos((2 * Math.PI * f * n) / fs + ph)]);
        time.draw([
          { type: 'line', name: 'signal', pts: real, color: C.blue },
          rebuilt && { type: 'line', name: 'rebuilt from samples', pts: copy, color: C.red, width: 3 },
          { type: 'dots', name: 'samples', pts: dots, color: C.ink, r: 5 },
        ]);

        const own = [[-f, 1], [f, 1]], images = [];
        for (let k = -12; k <= 12; k++) if (k) images.push([k * fs - f, 1], [k * fs + f, 1]);
        spec.draw([
          { type: 'band', x: [-fs / 2, fs / 2], color: C.green, alpha: 0.14, label: 'the filter keeps this' },
          { type: 'stem', name: 'copies', pts: images, color: C.amber },
          { type: 'stem', name: 'original', pts: own, color: C.blue },
        ]);

        const back = core.alias_freq(f, fs), zig = [];
        for (let u = 0; u <= 20.001; u += 0.05) zig.push([u, core.alias_freq(u, fs)]);
        fold.draw([
          fs / 2 < 20 && { type: 'mark', x: fs / 2, label: 'fs/2' },
          { type: 'line', pts: zig, color: C.red },
          { type: 'dots', pts: [[f, back]], color: C.ink, r: 6 },
        ]);
        const edge = Math.abs(fs - 2 * f) < 1e-9;
        stage.read([
          ['Nyquist rate, 2f', `${stage.number(2 * f)} Hz`],
          ['Frequency that comes back', `${stage.number(+back.toFixed(3))} Hz`],
          ['Samples per cycle', (fs / f).toFixed(2)],
          ['Verdict', edge ? 'right on the edge' : fs > 2 * f ? 'fast enough' : 'too slow: aliased'],
        ]);
      },
    };
  },
};
