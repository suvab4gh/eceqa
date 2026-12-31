import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

export default circuitPage([
  { id: 'r', label: 'Source resistor', value: 0.5, min: 0, max: 3, step: 0.05, unit: 'kΩ' }, { id: 'g', label: 'gm of the transistor you get', value: 4, min: 1, max: 10, step: 0.1, unit: 'mS' },
], [10, 5.6], [{ title: 'Gain against gm', x: [0, 10], y: [0, 50], xLabel: 'gm (mS)', yLabel: 'size of the gain' }], ({ r, g }, n) => {
  const A = (x) => (5 * x) / (1 + x * r), t = (v) => n(tidy(v, 2));
  return {
    parts: [{ k: 'supply', at: [5, 0.9], label: 'VDD' }, { k: 'R', a: [5, 0.9], b: [5, 2.3], label: '5 kΩ' }, { k: 'nmos', at: [5, 3.3] }, { k: 'text', at: [3.5, 3.3], text: 'in' }, { k: 'wire', pts: [[5, 2.3], [7, 2.3]] }, { k: 'text', at: [7.4, 2.3], text: 'out' }, r > 0.02 ? { k: 'R', a: [5, 4.3], b: [5, 5.1], color: C.red } : { k: 'wire', pts: [[5, 4.3], [5, 5.1]] }, { k: 'gnd', at: [5, 5.1] }, { k: 'text', at: [6.4, 4.7], text: `RS = ${t(r)} kΩ`, color: C.red, bold: true }, { k: 'flow', pts: [[5, 0.9], [5, 5.1]], i: 1 }],
    draw: [{ series: [{ type: 'line', name: 'RS = 0', pts: [[0, 0], [10, 50]], color: C.pale }, r > 0.1 && { type: 'mark', y: 5 / r, label: 'RD/RS' }, { type: 'line', name: 'with RS', pts: curve(A, 0, 10), color: C.red, width: 3 }, { type: 'dots', pts: [[g, A(g)]], color: C.ink, r: 6 }], x: [0, 10], y: [0, Math.min(50, Math.max(6, A(10) * 1.3))] }],
    read: [['Gain', `−${t(A(g))}`], ['1 + gm RS', t(1 + g * r)], ['If gm changes by 20%, the gain changes by', `${t((100 * (A(1.2 * g) - A(g))) / A(g))}%`]],
  };
});
