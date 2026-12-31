import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { number } from './lib/plot.js';

const VT = 0.02585, q = 1.602e-19, NI2 = 1e20, NE = 1e19, NB = 1e17, NC = 1e16, DN = 15, DP = 3, WE = 0.25, A = 1e-5; // cm, except widths in µm
/** Collector and base current (A) of the npn in the drawing. w is the base width between the junctions in µm at VCB = 0. */
export function currents(vbe, vce, w) {
  const vbc = vbe - vce, wb = Math.max(0.05, w - 0.02 * (Math.sqrt(0.75 + Math.max(0, -vbc)) - Math.sqrt(0.75)));
  const n0 = (NI2 / NB) * Math.exp(vbe / VT), nw = (NI2 / NB) * Math.exp(Math.min(vbc, 0.8) / VT);
  const jn = (q * DN * (n0 - nw)) / (wb * 1e-4), jp = (q * DP * (NI2 / NE) * Math.exp(vbe / VT)) / (WE * 1e-4), jc = (q * DP * (NI2 / NC) * Math.exp(Math.min(vbc, 0.8) / VT)) / 1e-4;
  return { ic: A * (jn - jc), ib: A * (jp + jc), n0, nw, wb };
}

export default flat([
  { id: 'vbe', label: 'Base–emitter voltage', value: 0.7, min: 0.55, max: 0.74, step: 0.005, unit: 'V' },
  { id: 'vce', label: 'Collector–emitter voltage', value: 3, min: 0, max: 10, step: 0.05, unit: 'V' },
  { id: 'w', label: 'Base width', value: 0.5, min: 0.2, max: 1, step: 0.05, unit: 'µm' },
], [
  { title: 'Minority carriers inside', x: [-0.4, 1.6], y: [0, 1.2], xLabel: 'position (µm)', hover: false },
  { title: 'Collector current', x: [0, 10], y: [0, 1], xLabel: 'VCE (V)', yLabel: 'IC (mA)' },
], ({ vbe, vce, w }) => {
  const s = currents(vbe, vce, w), top = s.n0 * 1.25, mA = (v, u) => 1000 * currents(u, v, w).ic, line = (u) => Array.from({ length: 241 }, (_, i) => { const v = 10 * (i / 240) ** 2; return [v, mA(v, u)]; });
  const mode = vce < 0.05 ? 'saturated' : vbe - vce > 0.4 ? 'saturated: both junctions on' : 'active';
  return {
    draw: [{ series: [
      { type: 'band', x: [-WE, 0], color: C.blue, alpha: 0.16, label: 'emitter, n⁺' }, { type: 'band', x: [0, w], color: C.red, alpha: 0.12, label: 'base, p' }, { type: 'band', x: [w, 1.6], color: C.blue, alpha: 0.08, label: 'collector, n' },
      s.wb < w && { type: 'band', x: [s.wb, w], color: C.axis, alpha: 0.35 },
      { type: 'line', name: 'electrons in the base', pts: [[0, s.n0], [s.wb, s.nw]], color: C.blue, width: 4, fill: 0.25 }, { type: 'line', name: 'holes in the emitter (×20)', pts: [[-WE, 0], [0, (20 * s.n0 * NB) / NE]], color: C.red, width: 3, fill: 0.2 },
      { type: 'arrow', from: [s.wb * 0.15, s.n0 * 1.05], to: [s.wb * 0.9, s.n0 * 1.05], color: C.blue },
    ], x: [-0.4, 1.6], y: [0, top] }, { series: [
      ...[-0.02, -0.01].map((d) => ({ type: 'line', quiet: true, pts: line(vbe + d), color: C.pale })), { type: 'line', pts: line(vbe), color: C.blue, width: 3 }, { type: 'dots', pts: [[vce, 1000 * s.ic]], color: C.ink, r: 6 },
    ], x: [0, 10], y: [0, Math.max(1e-6, mA(10, vbe) * 1.15)] }],
    read: [['Collector current', `${number(+(1000 * s.ic).toPrecision(3))} mA`], ['Base current', `${number(+(1e6 * s.ib).toPrecision(3))} µA`], ['Gain β = IC / IB', s.ic > 0 ? number(tidy(s.ic / s.ib, 0)) : '–'], ['gm = IC / VT', `${number(+((1000 * s.ic) / VT).toPrecision(3))} mS`], ['Mode', mode]],
  };
});
