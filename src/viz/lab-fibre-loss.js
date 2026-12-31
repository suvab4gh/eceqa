import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Loss of silica fibre in dB/km at wavelength l µm: scattering, infrared tail, and the OH peak of old fibre. */
export const loss = (l, oh = 1) => 0.8 / l ** 4 + 7.81e11 * Math.exp(-48.48 / l) + oh * 0.7 * Math.exp(-(((l - 1.383) / 0.016) ** 2));
/** Dispersion of standard single-mode fibre in ps/(nm km). */
export const disp = (l) => 1000 * (0.092 / 4) * (l - 1.31 ** 4 / l ** 3);

export default flat([{ id: 'l', label: 'Wavelength', value: 1.55, min: 0.8, max: 1.7, step: 0.01, unit: 'μm' }, { id: 'L', label: 'Length', value: 80, min: 1, max: 200, step: 1, unit: 'km' }, { id: 'B', label: 'Bit rate', value: 10, min: 1, max: 40, step: 1, unit: 'Gbit/s' }], [{ title: 'Loss of silica fibre (dB per km)', x: [0.8, 1.7], y: [0.1, 5], ylog: true, xLabel: 'wavelength (μm)' }, { title: 'Dispersion, ps per nm of colour and km', x: [0.8, 1.7], y: [-110, 40], xLabel: 'wavelength (μm)' }], ({ l, L, B }, n) => {
  const a = loss(l), xs = Array.from({ length: 451 }, (_, i) => 0.8 + i * 0.002), f = (v, d = 2) => n(tidy(v, d)).replace('-', '−'), D = disp(l), far = 28 / a, limit = Math.abs(D) < 0.5 ? Infinity : 1e5 / (Math.abs(D) * B * B);
  return {
    draw: [[{ type: 'line', name: 'scattering, 1/λ⁴', pts: xs.map((x) => [x, 0.8 / x ** 4]), color: C.blue, quiet: true, width: 2, dash: [6, 5] }, { type: 'line', name: 'silica absorbs', pts: xs.map((x) => [x, 7.81e11 * Math.exp(-48.48 / x)]), color: C.green, quiet: true, width: 2, dash: [6, 5] }, { type: 'line', name: 'total', pts: xs.map((x) => [x, loss(x)]), color: C.red, width: 3 }, { type: 'dots', pts: [[l, a]], color: C.ink, r: 6 }], [{ type: 'line', pts: xs.map((x) => [x, disp(x)]), color: C.blue, width: 3 }, { type: 'mark', x: 1.31, label: 'zero at 1.31 μm' }, { type: 'dots', pts: [[l, D]], color: C.ink, r: 6 }]],
    read: [['Loss', `${f(a, 3)} dB/km`], [`After ${n(L)} km`, `${f(a * L, 1)} dB: ${n(+(100 * 10 ** (-a * L / 10)).toPrecision(3))}% is left`], ['Reach with 28 dB to spend', `${f(far, 0)} km`], [`Reach at ${n(B)} Gbit/s before bits smear`, Number.isFinite(limit) ? `about ${f(limit, 0)} km` : 'not limited here'], ['What stops it first', limit < far ? 'dispersion' : 'loss']],
  };
});
