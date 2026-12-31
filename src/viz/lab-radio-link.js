import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Free-space path loss in dB at f GHz over d km. */
export const pathLoss = (f, d) => 20 * Math.log10((4 * Math.PI * d * 1e3 * f) / 0.299792458);

export default flat([{ id: 'p', label: 'Transmit power', value: 20, min: 0, max: 70, step: 1, unit: 'dBm' }, { id: 'g', label: 'Both antenna gains, added', value: 10, min: 0, max: 130, step: 1, unit: 'dB' }, { id: 'f', label: 'Frequency', value: 2.4, min: 0.1, max: 60, log: true, unit: 'GHz' }, { id: 'd', label: 'Distance', value: 1, min: 0.01, max: 4e8, log: true, unit: 'km' }, { id: 'b', label: 'Bandwidth', value: 20, min: 0.001, max: 1000, log: true, unit: 'MHz' }], [{ title: 'Power that arrives (dBm)', x: [0.01, 4e8], y: [-260, 40], xlog: true, xLabel: 'distance (km)' }], ({ p, g, f, d, b }, n) => {
  const D = d, got = (x) => p + g - pathLoss(f, x), noise = -174 + 10 * Math.log10(b * 1e6) + 5, r = got(D), q = (v) => n(tidy(v, 1)).replace('-', '−'), max = 10 ** ((p + g - noise - 10) / 20) / 10 ** (pathLoss(f, 1) / 20), S = 10 ** ((r - noise) / 10);
  return {
    draw: [[{ type: 'band', x: [0.01, 4e8], y: [-260, noise], color: C.ink, alpha: 0.1 }, { type: 'mark', y: noise, label: 'noise floor' }, { type: 'line', pts: Array.from({ length: 107 }, (_, i) => 10 ** (-2 + i / 10)).map((x) => [x, got(x)]), color: C.blue, width: 3 }, { type: 'dots', pts: [[D, r]], color: C.red, r: 6 }]],
    read: [['Path loss', `${q(pathLoss(f, D))} dB`], ['Arrives', `${q(r)} dBm`], ['Above the noise', `${q(r - noise)} dB`], ['Shannon allows', `${n(+(b * Math.log2(1 + S)).toPrecision(3))} Mbit/s`], ['Reach, with 10 dB to spare', `${n(+max.toPrecision(2))} km`]],
  };
});
