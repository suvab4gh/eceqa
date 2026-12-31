import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { VDD, vtc } from './lab-vtc.js';

const X = Array.from({ length: 181 }, (_, i) => (i * VDD) / 180), Y = X.map((v) => vtc(v, 1)), f = (v) => { const u = Math.min(180, Math.max(0, (v / VDD) * 180)), i = Math.min(179, Math.floor(u)); return Y[i] + (Y[i + 1] - Y[i]) * (u - i); };
/** Rest points of two inverters in a ring with a disturbance vn (V) added at both inputs, in the way that hurts most. */
export function rests(vn) {
  const g = (q) => f(f(q + vn) - vn) - q, out = [];
  for (let q = -0.0505; q < VDD + 0.05; q += 0.001) if (g(q) * g(q + 0.001) <= 0) out.push(q);
  return out;
}

export default flat([{ id: 'vn', label: 'Noise at both inputs', value: 0, min: 0, max: 0.8, step: 0.01, unit: 'V' }], [{ title: 'Two inverters, each driving the other (V)', x: [0, VDD], y: [0, VDD], square: true, xLabel: 'one side' }], ({ vn }, n) => {
  const r = rests(vn), ok = r.length >= 3;
  return {
    draw: [[{ type: 'line', name: 'inverter 1', pts: X.map((v) => [v, f(v + vn)]), color: C.red, width: 3 }, { type: 'line', name: 'inverter 2, turned over', pts: X.map((v) => [f(v - vn), v]), color: C.blue, width: 3 }, { type: 'dots', pts: r.map((q) => [Math.max(0, Math.min(VDD, q)), f(q + vn)]), color: C.ink, r: 7 }]],
    read: [['Rest points', String(r.length)], ['Meaning', ok ? 'two safe ones, and a ridge between' : 'only one left: the bit has flipped'], ['Smallest eye', 'the largest square that fits inside is the noise margin'], ['Noise now', `${n(tidy(vn, 2))} V`]],
  };
});
