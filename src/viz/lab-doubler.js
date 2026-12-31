import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

/** A clamp feeding a peak detector, two equal capacitors of 100 µF, 50 Hz. load in kΩ. */
export function doubler(vm, load, cycles) {
  const n = 200, dt = 0.02 / n, keep = Math.exp(-dt / (load * 0.1)), mid = [], out = [];
  let c = 0, v = 0;
  for (let i = 0; i <= cycles * n; i++) {
    const x = vm * Math.sin((2 * Math.PI * i) / n), t = i / n;
    if (x + c < -0.7) c = -0.7 - x;
    const extra = x + c - v - 0.7;
    if (extra > 0) { c -= extra / 2; v += extra / 2; }
    v *= keep;
    mid.push([t, x + c]); out.push([t, v]);
  }
  return { mid, out, c, v };
}

const parts = [
  { k: 'AC', a: [1, 1.2], b: [1, 4], label: 'in', side: -1 }, { k: 'C', a: [1, 1.2], b: [3.6, 1.2], label: 'C1' }, { k: 'D', a: [3.6, 4], b: [3.6, 1.2], label: 'D1' }, { k: 'D', a: [3.6, 1.2], b: [6.4, 1.2], label: 'D2' }, { k: 'C', a: [6.4, 1.2], b: [6.4, 4], label: 'C2' }, { k: 'R', a: [8.4, 1.2], b: [8.4, 4], label: 'load' }, { k: 'wire', pts: [[6.4, 1.2], [8.4, 1.2]] }, { k: 'wire', pts: [[1, 4], [8.4, 4]] }, { k: 'dot', at: [3.6, 1.2], color: C.blue }, { k: 'dot', at: [6.4, 1.2], color: C.red }, { k: 'gnd', at: [3.6, 4] },
];

export default circuitPage([{ id: 'n', label: 'Mains cycles so far', value: 5, min: 1, max: 12, step: 1, jump: true }, { id: 'vm', label: 'Peak input', value: 10, min: 3, max: 20, step: 0.5, unit: 'V' }, { id: 'load', label: 'Load', value: 100, min: 1, max: 100, step: 1, unit: 'kΩ' }], [10, 5], [{ title: 'Pumping up', x: [0, 12], y: [0, 40], xLabel: 'cycles' }], ({ n: cycles, vm, load }, n) => {
  const s = doubler(vm, load, cycles), t = (v) => n(tidy(v, 2));
  return {
    parts,
    draw: [{ x: [0, 12], y: [-2, 2.2 * vm], series: [{ type: 'line', name: 'after the clamp', pts: s.mid, color: C.blue, width: 1.5 }, { type: 'line', name: 'output', pts: s.out, color: C.red, width: 3 }, { type: 'mark', y: 2 * vm - 1.4, label: '2Vm − 1.4' }] }],
    read: [['Output now', `${t(s.v)} V`], ['The most it can reach', `2 × ${t(vm)} − 1.4 = ${t(2 * vm - 1.4)} V`], ['C1 and D1', 'a clamp: lift the wave above zero'], ['D2 and C2', 'a rectifier: hold its peak']],
  };
});
