import { C } from './lib/colors.js';
import { flat } from './lib/flat.js';

const E = { and: ['A·B', (a, b) => a && b], or: ['A + B', (a, b) => a || b], nand: ['(A·B)′', (a, b) => !(a && b)], notor: ['A′ + B′', (a, b) => !a || !b], nor: ['(A + B)′', (a, b) => !(a || b)], notand: ['A′·B′', (a, b) => !a && !b], xor: ['A ⊕ B', (a, b) => a !== b], absorb: ['A + A′·B', (a, b) => a || (!a && b)] }, SAME = { nand: 'notor', notor: 'nand', nor: 'notand', notand: 'nor', absorb: 'or', or: 'absorb' };
const inA = (x, y) => (x + 0.55) ** 2 + y * y < 1, inB = (x, y) => (x - 0.55) ** 2 + y * y < 1, ring = (c) => Array.from({ length: 73 }, (_, i) => [c + Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)]);

export default flat([{ id: 'e', label: 'Expression', value: 'nand', options: Object.entries(E).map(([k, v]) => [k, v[0]]) }], [{ title: 'Where the expression is 1', x: [-2.6, 2.6], y: [-1.3, 1.3], square: true, hover: false }], ({ e }) => {
  const [, f] = E[e], on = [], off = [];
  for (let x = -2.5; x <= 2.51; x += 0.1) for (let y = -1.2; y <= 1.21; y += 0.1) (f(inA(x, y), inB(x, y)) ? on : off).push([x, y]);
  return {
    draw: [[{ type: 'dots', pts: on, color: C.amber, r: 4.2 }, { type: 'dots', pts: off, color: C.pale, r: 1.5 }, { type: 'line', pts: ring(-0.55), color: C.blue, width: 3 }, { type: 'line', pts: ring(0.55), color: C.red, width: 3 }, { type: 'text', at: [-1.7, 0.95], text: 'A' }, { type: 'text', at: [1.7, 0.95], text: 'B' }]],
    read: [...[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [`A = ${a}, B = ${b}`, f(!!a, !!b) ? '1' : '0']), ['Same picture as', SAME[e] ? E[SAME[e]][0] : 'nothing shorter']],
  };
});
