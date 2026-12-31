import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

let seed = 3;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, crowd = Array.from({ length: 700 }, () => [rand(), -Math.log(rand() || 0.5)]);
const W = { diode: ['Diode', 'forward voltage', 1, 'current'], bjt: ['Bipolar transistor', 'VBE', 1, 'collector current'], mos: ['MOSFET below threshold', 'gate voltage', 1.3, 'drain current'], solar: ['Solar cell', 'open-circuit voltage', 1, 'current it must balance'] };

export default flat([
  { id: 'w', label: 'Where', value: 'diode', options: Object.entries(W).map(([k, v]) => [k, v[0]]) },
  { id: 'v', label: 'Voltage that lowers the hill', value: 0.08, min: 0, max: 0.2, step: 0.002, unit: 'V' },
  { id: 'T', label: 'Temperature', value: 300, min: 200, max: 450, step: 5, unit: 'K' },
], [
  { title: 'Each dot is a carrier at the height heat has thrown it', x: [0, 1], y: [0, 0.26], yLabel: 'energy (eV)', hover: false }, { title: 'How many get over (log scale)', x: [0, 0.2], y: [1e-5, 1], ylog: true, xLabel: 'voltage (V)' },
], ({ w, v, T }, n) => {
  const [, volt, m, cur] = W[w], kT = 8.617e-5 * T, H = 0.22 - v / m, share = (u, k = kT) => Math.exp(-(0.22 - u / m) / k), t = (x, d = 1) => n(tidy(x, d));
  const top = (x) => (x < 0.55 ? 0 : x < 0.65 ? (H * (x - 0.55)) / 0.1 : H);
  return {
    draw: [
      [{ type: 'line', name: 'the hill', pts: curve(top, 0, 1, 200), color: C.ink, width: 4, fill: 0.12 }, { type: 'dots', pts: crowd.filter((c) => c[1] * kT < H).map(([x, e]) => [0.53 * x + 0.01, e * kT]), color: C.blue, r: 2 }, { type: 'dots', name: 'high enough to cross', pts: crowd.filter((c) => c[1] * kT >= H).map(([x, e]) => [0.66 + 0.33 * x, Math.min(0.255, e * kT)]), color: C.amber, r: 4 }],
      [{ type: 'line', name: '300 K', pts: curve((u) => share(u, 0.02585), 0, 0.2), color: C.pale }, { type: 'line', name: `${T} K`, pts: curve((u) => share(u), 0, 0.2), color: C.red, width: 3 }, { type: 'dots', pts: [[v, share(v)]], color: C.ink, r: 6 }],
    ],
    read: [['The hill is lowered by', volt], ['Share that crosses', `${n(+(100 * share(v)).toPrecision(2))}%`], [`Volts for 10× the ${cur}`, `${t(m * kT * Math.LN10 * 1000)} mV`], ['Volts to double it', `${t(m * kT * Math.LN2 * 1000)} mV`]],
  };
});
