import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const MU = 4e-7 * Math.PI, EPS = 8.854e-12;
/** Loss tangent, attenuation (1/m), phase constant (rad/m) and wave impedance of a medium with conductivity s. */
export function medium(er, s, f) {
  const w = 2 * Math.PI * f, tan = s / (w * er * EPS), k = w * Math.sqrt((MU * er * EPS) / 2), q = Math.sqrt(1 + tan * tan);
  return { tan, alpha: k * Math.sqrt((tan * tan) / (q + 1)), beta: k * Math.sqrt(q + 1), eta: Math.sqrt(MU / (er * EPS)) / Math.sqrt(q), lag: (Math.atan(tan) * 90) / Math.PI };
}

export default flat([{ id: 'er', label: 'εr', value: 81, min: 1, max: 81, step: 1 }, { id: 's', label: 'Conductivity', value: 4, min: 1e-4, max: 100, log: true, unit: 'S/m' }, { id: 'f', label: 'Frequency', value: 1e7, min: 1e3, max: 1e11, log: true, unit: 'Hz' }], [{ title: 'Loss (dB per metre)', x: [1e3, 1e11], y: [1e-3, 1e5], xlog: true, ylog: true, xLabel: 'frequency (Hz)' }, { title: 'The wave, over three wavelengths', x: [0, 3], y: [-1.05, 1.05], xLabel: 'depth ÷ wavelength in the medium' }], ({ er, s, f }, n) => {
  const m = medium(er, s, f), DB = 8.686, fs = Array.from({ length: 161 }, (_, i) => 10 ** (3 + i / 20)), turn = s / (2 * Math.PI * er * EPS), sig = (v) => n(+v.toPrecision(3)), lam = (2 * Math.PI) / m.beta;
  return {
    draw: [[{ type: 'line', name: 'as a conductor', pts: fs.map((x) => [x, DB * Math.sqrt(Math.PI * x * MU * s)]), color: C.pale, quiet: true, width: 2 }, { type: 'line', name: 'as an insulator', pts: [[1e3, 0], [1e11, 0]].map(([x]) => [x, DB * (s / 2) * Math.sqrt(MU / (er * EPS))]), color: C.pale, quiet: true, width: 2 }, { type: 'line', name: 'exact', pts: fs.map((x) => [x, DB * medium(er, s, x).alpha]), color: C.red, width: 3 }, ...(turn > 1e3 && turn < 1e11 ? [{ type: 'mark', x: turn, label: 'σ = ωε' }] : []), { type: 'dots', pts: [[f, DB * m.alpha]], color: C.ink, r: 6 }], [{ type: 'line', pts: Array.from({ length: 301 }, (_, i) => [i / 100, Math.exp((-m.alpha * lam * i) / 100) * Math.cos((2 * Math.PI * i) / 100)]), color: C.blue, width: 2.5 }]],
    read: [['Loss tangent σ/ωε', sig(m.tan)], ['It behaves as', m.tan > 10 ? 'a conductor' : m.tan < 0.1 ? 'an insulator with some loss' : 'something in between'], ['Loss', `${sig(DB * m.alpha)} dB/m`], ['Wavelength inside', lam >= 1 ? `${sig(lam)} m` : `${sig(lam * 1000)} mm`], ['H lags E by', `${n(tidy(m.lag, 1))}°, at most 45°`]],
  };
});
