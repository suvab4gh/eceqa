import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export const VDD = 1.8, VT = 0.4;
const id = (vgs, vds) => { const o = vgs - VT; return o <= 0 || vds <= 0 ? 0 : vds < o ? o * vds - (vds * vds) / 2 : ((o * o) / 2) * (1 + 0.02 * (vds - o)); };
/** Output of a CMOS inverter whose PMOS is r times as strong as its NMOS. */
export function vtc(vin, r) {
  let a = 0, b = VDD;
  for (let i = 0; i < 45; i++) { const m = (a + b) / 2; if (id(vin, m) > r * id(VDD - vin, VDD - m)) b = m; else a = m; }
  return (a + b) / 2;
}
/** Switching point and noise margins (V). */
export function margins(r) {
  let vil = null, vih = null, vm = null;
  for (let v = 0.2; v < 1.7; v += 0.001) { const y = vtc(v, r), slope = (vtc(v + 0.001, r) - y) / 0.001; if (vil === null && slope < -1) vil = [v, y]; if (vil && slope < -1) vih = [v, y]; if (vm === null && y <= v) vm = v; }
  return { vm, low: vil[0] - vih[1], high: vil[1] - vih[0], vil, vih };
}

export default flat([{ id: 'r', label: 'PMOS strength ÷ NMOS strength', value: 1, min: 0.1, max: 10, step: 0.1, log: true }], [{ title: 'Output against input of a CMOS inverter (V)', x: [0, VDD], y: [0, 1.9], xLabel: 'input (V)', square: true }, { title: 'Current drawn while it switches', x: [0, VDD], y: [0, 0.4], xLabel: 'input (V)' }], ({ r }, n) => {
  const m = margins(r), t = (v) => n(tidy(v, 2)), i = curve((v) => id(v, vtc(v, r)), 0, VDD, 150);
  return {
    draw: [[{ type: 'line', pts: [[0, 0], [VDD, VDD]], color: C.pale }, { type: 'line', pts: curve((v) => vtc(v, r), 0, VDD, 300), color: C.red, width: 3 }, { type: 'mark', x: m.vm }, { type: 'dots', pts: [m.vil, m.vih], color: C.blue, r: 6 }, { type: 'dots', pts: [[m.vm, m.vm]], color: C.ink, r: 6 }], { x: [0, VDD], y: [0, Math.max(...i.map((p) => p[1])) * 1.2], series: [{ type: 'line', pts: i, color: C.amber, width: 3 }] }],
    read: [['Flips at', `${t(m.vm)} V`], ['Noise a 0 can stand', `${t(m.low)} V`], ['Noise a 1 can stand', `${t(m.high)} V`], ['Current at rest', 'none: one transistor is always off']],
  };
});
