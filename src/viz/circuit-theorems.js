import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const R1 = 2, R2 = 3; // kilohms; currents come out in milliamps

export default circuitPage([
  { id: 'show', label: 'Draw', value: 'full', options: [['full', 'The real circuit'], ['thevenin', 'Its Thevenin twin'], ['norton', 'Its Norton twin']] },
  { id: 'on', label: 'Sources on', value: 'both', options: [['both', 'Both'], ['one', 'Only V₁'], ['two', 'Only V₂']], when: (p) => p.show === 'full' },
  { id: 'v1', label: 'V₁', value: 10, min: -12, max: 12, step: 0.5, unit: 'V' },
  { id: 'v2', label: 'V₂', value: 5, min: -12, max: 12, step: 0.5, unit: 'V' },
  { id: 'rl', label: 'Load R', value: 2.8, min: 0, max: 10, step: 0.1, unit: 'kΩ' },
], [10, 6], [
  { title: 'What the load sees', x: [-12, 12], y: [-10, 10], xLabel: 'voltage across the load (V)', yLabel: 'current (mA)' },
], ({ show, on, v1, v2, rl }, n) => {
  const a = on === 'two' && show === 'full' ? 0 : v1, b = on === 'one' && show === 'full' ? 0 : v2, Rt = (R1 * R2) / (R1 + R2), Vt = (a / R1 + b / R2) * Rt, I = Vt / (Rt + rl), v = I * rl;
  const i1 = (a - v) / R1, i2 = (b - v) / R2, f = (x) => x * 0.8, V = (x) => `${n(tidy(x, 2))} V`;
  const src = (x, volts, name, off) => (off ? { k: 'wire', pts: [[x, 1.5], [x, 4.5]] } : { k: 'V', a: [x, 1.5], b: [x, 4.5], label: `${name} ${V(volts)}`, side: x < 5 ? -1 : 1 });
  const load = (x) => [{ k: 'R', a: [x, 1.5], b: [x, 4.5], label: `R ${n(rl)} kΩ`, color: C.red }, { k: 'dot', at: [x, 1.5] }, { k: 'gnd', at: [x, 4.5] }, { k: 'text', at: [x, 0.9], text: V(v), bold: true, color: C.red }, { k: 'flow', pts: [[x, 1.5], [x, 4.5]], i: f(I) }];
  const parts = show === 'full' ? [
    { k: 'wire', pts: [[2, 4.5], [8, 4.5]] }, src(2, a, 'V₁', on === 'two'), src(8, b, 'V₂', on === 'one'),
    { k: 'R', a: [2, 1.5], b: [5, 1.5], label: '2 kΩ' }, { k: 'R', a: [5, 1.5], b: [8, 1.5], label: '3 kΩ' }, ...load(5),
    { k: 'flow', pts: [[5, 4.5], [2, 4.5], [2, 1.5], [5, 1.5]], i: f(i1) }, { k: 'flow', pts: [[5, 4.5], [8, 4.5], [8, 1.5], [5, 1.5]], i: f(i2) },
  ] : show === 'thevenin' ? [
    { k: 'wire', pts: [[3, 4.5], [7, 4.5]] }, src(3, Vt, 'Vth'), { k: 'R', a: [3, 1.5], b: [7, 1.5], label: '1.2 kΩ' }, ...load(7), { k: 'flow', pts: [[7, 4.5], [3, 4.5], [3, 1.5], [7, 1.5]], i: f(I) },
  ] : [
    { k: 'wire', pts: [[2.5, 4.5], [7, 4.5]] }, { k: 'wire', pts: [[2.5, 1.5], [7, 1.5]] }, { k: 'I', a: [2.5, 4.5], b: [2.5, 1.5], label: `${n(tidy(Vt / Rt, 2))} mA`, side: -1 },
    { k: 'R', a: [4.7, 1.5], b: [4.7, 4.5], label: '1.2 kΩ' }, ...load(7),
    { k: 'flow', pts: [[4.7, 4.5], [2.5, 4.5], [2.5, 1.5], [4.7, 1.5]], i: f(Vt / Rt) }, { k: 'flow', pts: [[4.7, 1.5], [4.7, 4.5]], i: f(v / Rt) }, { k: 'flow', pts: [[4.7, 1.5], [7, 1.5]], i: f(I) }, { k: 'flow', pts: [[7, 4.5], [4.7, 4.5]], i: f(I) },
  ];
  return {
    parts,
    draw: [[
      { type: 'line', name: 'the circuit allows', pts: [[-12, (Vt + 12) / Rt], [12, (Vt - 12) / Rt]], color: C.blue }, rl > 0 ? { type: 'line', name: 'the load needs', pts: [[-12, -12 / rl], [12, 12 / rl]], color: C.red } : { type: 'line', name: 'the load needs', pts: [[0, -10], [0.001, 10]], color: C.red },
      { type: 'dots', pts: [[v, I]], color: C.ink, r: 6 },
    ]],
    read: [['Load voltage', V(v)], ['Load current', `${n(tidy(I, 2))} mA`], ['Open-circuit voltage, Vth', V(Vt)], ['Short-circuit current', `${n(tidy(Vt / Rt, 2))} mA`], ['Rth', '1.2 kΩ']],
  };
});
