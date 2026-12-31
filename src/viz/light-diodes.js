import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const VT = 0.02585;
/** Current (mA) of a solar cell or photodiode: photocurrent iph (mA), saturation current 1e-9 mA. */
export const lit = (v, iph) => 1e-9 * (Math.exp(v / VT) - 1) - iph;
const hue = (nm) => { // a rough visible colour for the LED's light
  const [r, g, b] = nm < 440 ? [0.5, 0, 1] : nm < 490 ? [0, (nm - 440) / 50, 1] : nm < 580 ? [Math.max(0, (nm - 510) / 70), 1, Math.max(0, (510 - nm) / 20)] : nm < 645 ? [1, (645 - nm) / 65, 0] : [0.85, 0, 0];
  return nm > 720 ? C.axis : `rgb(${[r, g, b].map((x) => Math.round(200 * Math.min(1, x) + 10)).join()})`;
};

export default flat([
  { id: 'dev', label: 'Device', value: 'solar', options: [['solar', 'Solar cell'], ['photo', 'Photodiode'], ['led', 'LED'], ['zener', 'Zener']] },
  { id: 'sun', label: 'Light', value: 100, min: 0, max: 100, step: 1, unit: '% of full sun', when: (p) => p.dev === 'solar' || p.dev === 'photo' },
  { id: 'r', label: 'Load', value: 16, min: 1, max: 100, step: 0.5, unit: 'Ω', when: (p) => p.dev === 'solar' },
  { id: 'vr', label: 'Reverse bias', value: 5, min: 0, max: 8, step: 0.1, unit: 'V', when: (p) => p.dev === 'photo' },
  { id: 'eg', label: 'Band gap', value: 1.97, min: 1.4, max: 3, step: 0.01, unit: 'eV', when: (p) => p.dev === 'led' },
  { id: 'vs', label: 'Supply', value: 9, min: 0, max: 15, step: 0.1, unit: 'V', when: (p) => p.dev === 'zener' },
  { id: 'rl', label: 'Load', value: 500, min: 50, max: 2000, step: 10, unit: 'Ω', when: (p) => p.dev === 'zener' },
], [
  { title: 'Current against voltage', x: [-0.2, 0.7], y: [-40, 20], xLabel: 'voltage (V)', yLabel: 'current (mA)' },
  { title: 'What you get', x: [0, 0.7], y: [0, 25], xLabel: 'voltage (V)' },
], ({ dev, sun, r, vr, eg, vs, rl }, n) => {
  const t = (v, d = 2) => n(tidy(v, d));
  if (dev === 'solar') {
    const iph = 0.35 * sun, i = (v) => lit(v, iph), voc = VT * Math.log(1 + iph / 1e-9), P = (v) => -v * i(v);
    let a = 0, b = voc; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (-i(m) > (1000 * m) / r) a = m; else b = m; }
    let best = 0; for (let k = 0; k <= 700; k++) if (P((k / 700) * voc) > P(best)) best = (k / 700) * voc;
    return {
      draw: [
        { series: [{ type: 'band', x: [0, 0.7], y: [-40, 0], color: C.green, alpha: 0.1, label: 'gives power' }, { type: 'line', name: 'in the dark', pts: curve((v) => lit(v, 0), -0.2, 0.7), color: C.pale }, { type: 'line', name: 'lit', pts: curve(i, -0.2, 0.7), color: C.blue, width: 3 }, { type: 'line', name: 'the load', pts: [[0, 0], [0.7, -700 / r]], color: C.red }, { type: 'dots', pts: [[a, i(a)]], color: C.ink, r: 6 }], x: [-0.2, 0.7], y: [-40, 20], xLabel: 'voltage (V)' },
        { series: [{ type: 'line', pts: curve(P, 0, 0.7), color: C.amber, width: 3 }, { type: 'mark', x: best, label: 'best point' }, { type: 'dots', pts: [[a, P(a)]], color: C.ink, r: 6 }], x: [0, 0.7], y: [0, 22], xLabel: 'voltage (V)', yLabel: 'power (mW)' },
      ],
      read: [['Short-circuit current', `${t(iph)} mA`], ['Open-circuit voltage', `${t(voc, 3)} V`], ['Power to the load', `${t(P(a))} mW`], ['Most it could give', `${t(P(best))} mW`], ['Fill factor', iph ? t(P(best) / (voc * iph), 3) : '–']],
    };
  }
  if (dev === 'photo') {
    const iph = 0.005 * sun, i = (v) => lit(Math.min(v, 0.75), iph);
    return {
      draw: [
        { series: [{ type: 'band', x: [-8, 0], y: [-0.7, 0.4], color: C.green, alpha: 0.08, label: 'used here' }, ...[0, 25, 50, 75, 100].map((s) => ({ type: 'line', quiet: true, pts: curve((v) => lit(Math.min(v, 0.75), 0.005 * s), -8, 0.7, 500), color: C.pale })), { type: 'line', pts: curve(i, -8, 0.7, 500), color: C.blue, width: 3 }, { type: 'dots', pts: [[-vr, i(-vr)]], color: C.ink, r: 6 }], x: [-8, 1], y: [-0.7, 0.4], xLabel: 'voltage (V)' },
        { series: [{ type: 'line', name: 'silicon', pts: curve((w) => (w < 1107 ? (0.8 * w) / 1239.8 : 0), 400, 1700), color: C.blue }, { type: 'line', name: 'InGaAs', pts: curve((w) => (w > 900 && w < 1650 ? (0.8 * w) / 1239.8 : 0), 400, 1700), color: C.red }], x: [400, 1700], y: [0, 1.3], xLabel: 'wavelength (nm)', yLabel: 'amps per watt' },
      ],
      read: [['Photocurrent', `${t(iph, 3)} mA`], ['Changes with bias?', 'hardly: light sets the current'], ['Depletion width', `${t(Math.sqrt((0.7 + vr) / 0.7))} times that at 0 V`], ['Why reverse bias', 'wider, faster, less capacitance']],
    };
  }
  if (dev === 'led') {
    const nm = 1239.8 / eg, von = eg - 0.1, i = (v) => 20 * Math.exp((v - von) / 0.06), spec = (w) => { const E = 1239.8 / w - eg; return E > 0 ? Math.sqrt(E) * Math.exp(-E / VT) * 14.3 : 0; };
    return {
      draw: [
        { series: [{ type: 'line', pts: curve((v) => Math.min(i(v), 60), 0, 3.5, 600), color: hue(nm), width: 4 }, { type: 'mark', y: 20, label: '20 mA' }, { type: 'dots', pts: [[von, 20]], color: C.ink, r: 6 }], x: [0, 3.5], y: [0, 40], xLabel: 'voltage (V)' },
        { series: [{ type: 'line', pts: curve(spec, 380, 920, 800), color: hue(nm), width: 3, fill: 0.3 }, { type: 'mark', x: nm, label: 'band gap' }], x: [380, 920], y: [0, 1.15], xLabel: 'wavelength (nm)', yLabel: 'light' },
      ],
      read: [['Wavelength of the gap', `${t(nm, 0)} nm`], ['Voltage at 20 mA, about', `${t(von)} V`], ['Series resistor from 5 V', `${t((5 - von) / 0.02, 0)} Ω`]],
    };
  }
  const RS = 100, VZ = 5.1, RZ = 5, open = (vs * rl) / (RS + rl), on = open > VZ, vo = on ? (vs / RS + VZ / RZ) / (1 / RS + 1 / RZ + 1 / rl) : open, iz = on ? (1000 * (vo - VZ)) / RZ : 0;
  const out = (u) => { const o = (u * rl) / (RS + rl); return o > VZ ? (u / RS + VZ / RZ) / (1 / RS + 1 / RZ + 1 / rl) : o; };
  return {
    draw: [
      { series: [{ type: 'line', name: 'Zener', pts: [...curve((v) => (1000 * (v + VZ)) / RZ, -5.7, -VZ, 20), [-VZ, 0], ...curve((v) => lit(Math.min(v, 0.8), 0), 0, 0.8, 200)], color: C.blue, width: 3 }, { type: 'line', name: 'supply, resistor and load', pts: curve((v) => (-1000 * (vs + v)) / RS - (1000 * v) / rl, -6, 0, 20), color: C.red }, { type: 'dots', pts: [[-vo, -iz]], color: C.ink, r: 6 }], x: [-6.5, 1], y: [-100, 40], xLabel: 'voltage (V)' },
      { series: [{ type: 'line', name: 'without Zener', pts: curve((u) => (u * rl) / (RS + rl), 0, 15), color: C.pale }, { type: 'line', name: 'output', pts: curve(out, 0, 15), color: C.red, width: 3 }, { type: 'dots', pts: [[vs, vo]], color: C.ink, r: 6 }], x: [0, 15], y: [0, 10], xLabel: 'supply (V)', yLabel: 'output (V)' },
    ],
    read: [['Output', `${t(vo, 3)} V`], ['Zener current', `${t(iz)} mA`], ['Load current', `${t((1000 * vo) / rl)} mA`], ['Power in the Zener', `${t(iz * vo, 0)} mW`], ['Regulating?', on ? 'yes' : 'no: the supply is too low']],
  };
});
