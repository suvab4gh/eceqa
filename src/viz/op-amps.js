import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const rail = (v) => Math.max(-12, Math.min(12, v)), frac = (u) => u - Math.floor(u);
const sine = (u) => Math.sin(2 * Math.PI * u), square = (u) => (frac(u) < 0.5 ? 1 : -1), tri = (u) => { const x = frac(u + 0.25); return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
/** Input and output of each circuit at u periods. r1, rf in kΩ, c in nF, f in Hz, a in V. */
export function wave(k, u, { r1, rf, c, f, a }) {
  const t1 = r1 * c * 1e-6, tf = rf * c * 1e-6, w = 2 * Math.PI * f * tf;
  if (k === 'inv') return [a * sine(u), (-rf / r1) * a * sine(u)];
  if (k === 'non') return [a * sine(u), (1 + rf / r1) * a * sine(u)];
  if (k === 'sum') return [a * sine(u), (-rf / r1) * (a * sine(u) + 1)];
  if (k === 'int') return [a * square(u), (-a / (4 * f * t1)) * tri(u - 0.25)];
  if (k === 'dif') return [a * tri(u), -tf * 4 * f * a * square(u + 0.25)];
  return [a * sine(u), ((-rf / r1) * a * Math.sin(2 * Math.PI * u - Math.atan(w))) / Math.hypot(1, w)];
}
/** Size of the gain at frequency f. */
export const gainAt = (k, f, { r1, rf, c }) => { const w = 2 * Math.PI * f * c * 1e-6; return k === 'inv' || k === 'sum' ? rf / r1 : k === 'non' ? 1 + rf / r1 : k === 'int' ? 1 / (w * r1) : k === 'dif' ? w * rf : rf / r1 / Math.hypot(1, w * rf); };

const KIND = [['inv', 'Inverting'], ['non', 'Non-inverting'], ['sum', 'Summer'], ['int', 'Integrator'], ['dif', 'Differentiator'], ['lp', 'Low-pass filter']], hasC = (p) => ['int', 'dif', 'lp'].includes(p.k);
function parts(k, { r1, rf, c }) {
  const non = k === 'non', first = k === 'dif' ? { k: 'C', label: `${c} nF` } : { k: 'R', label: `${r1} kΩ` }, back = k === 'int' ? { k: 'C', label: `${c} nF` } : { k: 'R', label: `${rf} kΩ` };
  return [
    { ...first, a: [1.4, 2.5], b: [3.8, 2.5] }, { k: 'wire', pts: [[3.8, 2.5], [4.5, 2.5]] }, { k: 'opamp', at: [6, 3] }, { k: 'wire', pts: [[4, 2.5], [4, 1]] }, { ...back, a: [4, 1], b: [8, 1] }, { k: 'wire', pts: [[8, 1], [8, 3]] }, { k: 'wire', pts: [[7.5, 3], [9.2, 3]] }, { k: 'open', at: [9.2, 3] }, { k: 'dot', at: [4, 2.5] }, { k: 'dot', at: [8, 3] },
    ...(k === 'lp' ? [{ k: 'wire', pts: [[4, 1], [4, 0.2]] }, { k: 'C', a: [4, 0.2], b: [8, 0.2], label: '' }, { k: 'wire', pts: [[8, 0.2], [8, 1]] }, { k: 'text', at: [7.2, 0.5], text: `${c} nF`, bold: true }] : []),
    ...(k === 'sum' ? [{ k: 'R', a: [1.4, 1.5], b: [3.8, 1.5], label: `${r1} kΩ` }, { k: 'wire', pts: [[3.8, 1.5], [4, 1.5]] }, { k: 'dot', at: [4, 1.5] }, { k: 'open', at: [1.4, 1.5] }, { k: 'text', at: [1.1, 1.5], text: '1 V', align: 'end', bold: true }] : []),
    ...(non ? [{ k: 'wire', pts: [[1.4, 2.5], [1.4, 2.9]] }, { k: 'gnd', at: [1.4, 2.9] }, { k: 'wire', pts: [[2.4, 3.5], [4.5, 3.5]] }, { k: 'open', at: [2.4, 3.5] }, { k: 'text', at: [2.1, 3.5], text: 'in', align: 'end', bold: true }] : [{ k: 'open', at: [1.4, 2.5] }, { k: 'text', at: [1.1, 2.5], text: 'in', align: 'end', bold: true }, { k: 'wire', pts: [[4.5, 3.5], [4.5, 4.2]] }, { k: 'gnd', at: [4.5, 4.2] }]),
    { k: 'flow', pts: [[1.4, 2.5], [4, 2.5], [4, 1], [8, 1], [8, 3]], i: non ? -1 : 1 },
  ];
}

export default circuitPage([
  { id: 'k', label: 'Circuit', value: 'inv', options: KIND }, { id: 'r1', label: 'R1', value: 10, min: 1, max: 50, step: 1, unit: 'kΩ', when: (p) => p.k !== 'dif' }, { id: 'rf', label: 'Rf', value: 50, min: 1, max: 100, step: 1, unit: 'kΩ', when: (p) => p.k !== 'int' },
  { id: 'c', label: 'C', value: 10, min: 1, max: 100, step: 1, unit: 'nF', when: hasC }, { id: 'a', label: 'Peak input', value: 1, min: 0.1, max: 5, step: 0.1, unit: 'V' }, { id: 'f', label: 'Frequency', value: 1000, min: 10, max: 1e5, step: 0.1, log: true, unit: 'Hz' },
], [10, 5], [{ title: 'In and out (V)', x: [0, 2], y: [-13, 13], xLabel: 'periods' }, { title: 'Size of the gain at each frequency', x: [10, 1e5], y: [0.01, 100], xlog: true, ylog: true, xLabel: 'frequency (Hz)' }], (p, n) => {
  const { k, r1, rf, c, f, a } = p, pts = Array.from({ length: 801 }, (_, i) => [i / 400, ...wave(k, i / 400, p)]), big = Math.max(...pts.map((q) => Math.abs(q[2]))), top = Math.min(13, Math.max(1.2 * big, 1.2 * a)), t = (v) => n(tidy(v, 2)), corner = 1e6 / (2 * Math.PI * (k === 'int' ? r1 : rf) * c);
  return {
    parts: parts(k, p),
    draw: [{ x: [0, 2], y: [-top, top], series: [{ type: 'line', name: 'in', pts: pts.map((q) => [q[0], q[1]]), color: C.blue, width: 2 }, { type: 'line', name: 'out', pts: pts.map((q) => [q[0], rail(q[2])]), color: C.red, width: 3 }] }, [{ type: 'line', pts: Array.from({ length: 121 }, (_, i) => { const x = 10 ** (1 + i / 30); return [x, gainAt(k, x, p)]; }), color: C.green, width: 3 }, { type: 'dots', pts: [[f, gainAt(k, f, p)]], color: C.ink, r: 6 }]],
    read: [['Out', { inv: `−Rf/R1 × in = −${t(rf / r1)} × in`, non: `(1 + Rf/R1) × in = ${t(1 + rf / r1)} × in`, sum: `−${t(rf / r1)} × (in + 1 V)`, int: '−(1/R1C) × running total of in', dif: '−RfC × slope of in', lp: `up to −${t(rf / r1)} × in, then falling` }[k]], ...(hasC(p) ? [[k === 'lp' ? 'Corner' : 'Gain is 1 at', `${n(tidy(corner, 0))} Hz`]] : []), ['Junction at the − input', k === 'non' ? 'follows the input' : '0 V: a virtual ground'], ['Peak output', big > 12 ? 'cut off at the 12 V supply' : `${t(big)} V`]],
  };
});
