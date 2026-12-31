import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

const VT = 0.7, VOV = 0.2, LAM = 0.1, IREF = 100; // µA
/** Output current in µA of a mirror with width ratio r at an output voltage v. */
export function mirror(kind, r, v) {
  const pinch = kind === 'plain' ? VOV : VT + 2 * VOV, lam = kind === 'plain' ? LAM : LAM / 100, x = Math.min(1, v / pinch);
  return (IREF * r * (2 * x - x * x) * (1 + lam * v)) / (1 + lam * (kind === 'plain' ? VT + VOV : 2 * (VT + VOV)));
}

export default circuitPage([{ id: 'kind', label: 'Mirror', value: 'plain', options: [['plain', 'Two transistors'], ['cascode', 'Cascode']] }, { id: 'r', label: 'Second one is wider by', value: 1, min: 0.5, max: 4, step: 0.5, unit: '×' }, { id: 'v', label: 'Voltage at the output', value: 1.5, min: 0, max: 5, step: 0.05, unit: 'V' }], [9, 6.6], [{ title: 'Output current (µA)', x: [0, 5], y: [0, 400], xLabel: 'output voltage (V)' }], ({ kind, r, v }, n) => {
  const i = mirror(kind, r, v), t = (x) => n(tidy(x, 1)), two = kind === 'cascode', need = two ? VT + 2 * VOV : VOV;
  const pair = (y) => [{ k: 'nmos', at: [6, y] }, { k: 'wire', pts: [[2.6, y], [5, y]] }, { k: 'nmos', at: [3.4, y], color: C.ink }, { k: 'wire', pts: [[2.4, y], [2.4, y - 1], [3.4, y - 1]] }];
  return {
    parts: [{ k: 'supply', at: [3.4, 0.9], label: '100 µA in' }, { k: 'I', a: [3.4, 0.9], b: [3.4, 2.2] }, ...(two ? pair(3.2) : [{ k: 'wire', pts: [[3.4, 2.2], [3.4, 4.2]] }, { k: 'wire', pts: [[6, 2.2], [6, 4.2]] }]), ...pair(5.2), { k: 'gnd', at: [3.4, 6.1] }, { k: 'gnd', at: [6, 6.1] }, { k: 'wire', pts: [[6, 2.2], [6, 1.4], [7.4, 1.4]] }, { k: 'open', at: [7.4, 1.4] }, { k: 'text', at: [7.7, 1.4], text: `${n(v)} V`, align: 'start', bold: true }, { k: 'flow', pts: [[3.4, 0.9], [3.4, 6]], i: 1 }, { k: 'flow', pts: [[7.4, 1.4], [6, 1.4], [6, 6]], i: i / IREF }],
    draw: [{ x: [0, 5], y: [0, Math.max(200, 160 * r)], series: [{ type: 'line', name: 'two transistors', pts: curve((x) => mirror('plain', r, x), 0, 5), color: two ? C.pale : C.red, width: 3 }, { type: 'line', name: 'cascode', pts: curve((x) => mirror('cascode', r, x), 0, 5), color: two ? C.red : C.pale, width: 3 }, { type: 'mark', y: IREF * r, label: 'wanted' }, { type: 'dots', pts: [[v, i]], color: C.ink, r: 6 }] }],
    read: [['Output', `${t(i)} µA`], ['Wanted', `${t(IREF * r)} µA`], ['Needs at least', `${n(tidy(need, 2))} V at the output`], ['State', v < need ? 'out of saturation: not a mirror' : two ? 'nearly perfect' : 'drifts with voltage']],
  };
});
