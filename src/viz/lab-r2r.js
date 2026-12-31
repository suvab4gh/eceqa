import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

/** Node voltages of a 4-bit R-2R ladder with a 1 V reference, from the lowest bit's node to the output. */
export function ladder(code) {
  // Seen from each node towards the end, the ladder is always 2R with some voltage behind it.
  const bit = [0, 1, 2, 3].map((i) => (code >> i) & 1), behind = [];
  let v = 0;
  for (const b of bit) { v = (v + b) / 2; behind.push(v); }
  const node = [0, 0, 0, behind[3]];
  for (let i = 2; i >= 0; i--) node[i] = (behind[i] * 1 + node[i + 1] * 1) / 2; // R behind, R ahead
  return node;
}

export default circuitPage([{ id: 'code', label: 'Code', value: 10, min: 0, max: 15, step: 1, jump: true }], [11, 5.4], [{ title: 'Output for every code (V)', x: [-0.6, 15.6], y: [0, 1], xLabel: 'code', hover: false }], ({ code }, n) => {
  const v = ladder(code), x = (i) => 2.6 + 2.2 * i, parts = [{ k: 'R', a: [0.8, 1.2], b: [2.6, 1.2], label: '2R' }, { k: 'gnd', at: [0.8, 1.2] }, { k: 'open', at: [10.2, 1.2] }, { k: 'wire', pts: [[x(3), 1.2], [10.2, 1.2]] }];
  for (let i = 0; i < 4; i++) {
    const on = (code >> i) & 1;
    parts.push({ k: 'R', a: [x(i), 1.2], b: [x(i), 3], label: '2R', color: on ? C.red : C.ink }, { k: 'text', at: [x(i), 3.35], text: on ? '1 V' : '0 V', bold: true, color: on ? C.red : C.blue }, { k: 'text', at: [x(i), 4], text: `bit ${i} = ${on}`, bold: true }, { k: 'text', at: [x(i), 4.5], text: `worth 1/${16 >> i}`, color: C.muted }, { k: 'dot', at: [x(i), 1.2] }, { k: 'text', at: [x(i), 5], text: `node ${n(tidy(v[i], 3))} V`, color: C.muted });
    if (i < 3) parts.push({ k: 'R', a: [x(i), 1.2], b: [x(i + 1), 1.2], label: 'R' });
  }
  return {
    parts, draw: [[{ type: 'stem', pts: Array.from({ length: 16 }, (_, i) => [i, i / 16]), color: C.blue }, { type: 'dots', pts: [[code, code / 16]], color: C.red, r: 7 }]],
    read: [['Output', `${code}/16 V = ${n(code / 16)} V`], ['Looking back from any node', 'always 2R ∥ 2R = R'], ['So each step to the left', 'counts half as much'], ['Resistor values needed', 'two, however many bits']],
  };
});
