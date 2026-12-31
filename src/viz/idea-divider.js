import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const W = {
  load: ['Source and load', 'inside the source, 50 Ω', (x, t) => `load ${t(50 * x)} Ω`, 'mismatch'],
  line: ['End of a cable', 'the cable, Z₀ = 50 Ω', (x, t) => `load ${t(50 * x)} Ω`, 'reflected wave Γ'],
  light: ['Light meeting glass', 'air', (x, t) => `n = ${t(1 / x)}`, 'reflected light'],
  stage: ['Amplifier stages', 'output of stage 1, 1 kΩ', (x, t) => `input of stage 2, ${t(x)} kΩ`, 'mismatch'],
};

export default circuitPage([
  { id: 'w', label: 'Where', value: 'load', options: Object.entries(W).map(([k, v]) => [k, v[0]]) },
  { id: 'x', label: 'Second part ÷ first part', value: 3, min: 0.05, max: 20, log: true, unit: '×' },
], [10, 4.6], [{ title: 'Three questions, one ratio', x: [0.05, 20], y: [0, 1.08], xlog: true, xLabel: 'second part ÷ first part' }], ({ w, x }, n) => {
  const t = (v) => n(tidy(v, 2)), v = (r) => r / (1 + r), p = (r) => (4 * r) / (1 + r) ** 2, g = (r) => Math.abs((r - 1) / (r + 1)), line = (f) => Array.from({ length: 161 }, (_, i) => { const r = 0.05 * 400 ** (i / 160); return [r, f(r)]; });
  return {
    parts: [
      { k: 'V', a: [2, 1], b: [2, 3.6], label: 'source', side: -1 }, { k: 'box', a: [2, 1], b: [6.5, 1], label: W[w][1] }, { k: 'box', a: [6.5, 1], b: [6.5, 3.6], label: W[w][2](x, t), color: C.red }, { k: 'wire', pts: [[6.5, 3.6], [2, 3.6]] },
      { k: 'flow', pts: [[2, 3.6], [2, 1], [6.5, 1], [6.5, 3.6], [2, 3.6]], i: 3 / (1 + x) },
    ],
    draw: [[{ type: 'line', name: 'share of the voltage', pts: line(v), color: C.blue }, { type: 'line', name: 'share of the possible power', pts: line(p), color: C.red, width: 3 }, { type: 'line', name: W[w][3], pts: line(g), color: C.green }, { type: 'mark', x: 1, label: 'equal' }, { type: 'dots', pts: [[x, v(x)], [x, p(x)], [x, g(x)]], color: C.ink, r: 5 }]],
    read: [['Voltage share', `${t(100 * v(x))}%`], ['Power that arrives', `${t(100 * p(x))}%`], ['|Γ|', t(g(x))], ['Check: 1 − |Γ|²', `${t(100 * (1 - g(x) ** 2))}%`]],
  };
});
