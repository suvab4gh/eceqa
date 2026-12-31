import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const VT = 0.02585, I0 = 2e-12; // mA
/** Diode voltage and current (mA) from a source of vs volts through r kΩ. */
export function solve(vs, r) {
  let a = 0, b = Math.min(vs, 1.2);
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (I0 * (Math.exp(m / VT) - 1) > (vs - m) / r) b = m; else a = m; }
  return { v: a, i: (vs - a) / r };
}

export default flat([{ id: 'vs', label: 'Supply', value: 5, min: 0.8, max: 20, step: 0.1, unit: 'V' }, { id: 'r', label: 'Resistor', value: 1, min: 0.1, max: 10, step: 0.1, unit: 'kΩ' }], [{ title: 'The curve and the line must meet', x: [0, 1.2], y: [0, 6], xLabel: 'diode voltage (V)', yLabel: 'mA' }], ({ vs, r }, n) => {
  const s = solve(vs, r), top = (vs / r) * 1.15, t = (v) => n(tidy(v, 3)), off = (i) => `${t(i)} mA, ${n(tidy(100 * Math.abs(i / s.i - 1), 1))}% off`;
  return {
    draw: [{ x: [0, 1.2], y: [0, top], series: [{ type: 'line', name: 'diode', pts: curve((v) => I0 * (Math.exp(v / VT) - 1), 0, 0.95), color: C.blue, width: 3 }, { type: 'line', name: 'what supply and resistor allow', pts: [[0, vs / r], [1.2, (vs - 1.2) / r]], color: C.red, width: 3 }, { type: 'line', name: '0.7 V model', pts: [[0, 0], [0.7, 0], [0.7, top]], color: C.pale, width: 3 }, { type: 'dots', pts: [[s.v, s.i]], color: C.ink, r: 6 }] }],
    read: [['Real answer', `${t(s.i)} mA at ${t(s.v)} V`], ['0.7 V model', off((vs - 0.7) / r)], ['Ideal diode, 0 V', off(vs / r)], ['Verdict', vs > 15 ? 'even the ideal diode will do' : vs > 2 ? 'the 0.7 V model is good enough' : 'too close to 0.7 V: use the curve']],
  };
});
