import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { ripple } from './arithmetic-blocks.js';

const OPS = [['add', 'A + B'], ['sub', 'A − B'], ['and', 'A AND B'], ['or', 'A OR B'], ['xor', 'A XOR B'], ['slt', 'A < B?']];
/** 4-bit ALU: result and the flags Z, N, C and V. */
export function alu(op, A, B) {
  const s = ripple(A, B, op !== 'add'), r = { add: s.sum, sub: s.sum, and: A & B, or: A | B, xor: A ^ B, slt: +((s.sum > 7) !== s.over) }[op], arith = op === 'add' || op === 'sub';
  return { r, Z: +(r === 0), N: r >> 3, C: arith ? s.c[4] : 0, V: arith ? +s.over : 0 };
}

export default circuitPage([{ id: 'op', label: 'Operation', value: 'sub', options: OPS }, { id: 'A', label: 'A', value: 5, min: 0, max: 15, step: 1, jump: true }, { id: 'B', label: 'B', value: 7, min: 0, max: 15, step: 1, jump: true }], [10.6, 5.6], [], ({ op, A, B }) => {
  const s = alu(op, A, B), bin = (v) => v.toString(2).padStart(4, '0'), sg = (v) => String(v > 7 ? v - 16 : v).replace('-', '−'), row = { add: 0, sub: 0, slt: 0, and: 1, or: 2, xor: 3 }[op], names = [op === 'add' ? 'adder' : op === 'slt' || op === 'sub' ? 'adder,\nB inverted' : 'adder', 'AND', 'OR', 'XOR'];
  return {
    parts: [{ k: 'text', at: [0.3, 1.4], text: `A = ${bin(A)}`, align: 'start', bold: true, color: C.blue }, { k: 'text', at: [0.3, 3.8], text: `B = ${bin(B)}`, align: 'start', bold: true, color: C.red }, { k: 'wire', pts: [[2.4, 1.4], [2.8, 1.4]] }, { k: 'wire', pts: [[2.4, 3.8], [2.8, 3.8]] }, { k: 'wire', pts: [[2.8, 0.8], [2.8, 4.4]] }, ...names.flatMap((t, i) => { const y = 0.8 + 1.2 * i, on = i === row, color = on ? C.red : C.muted; return [{ k: 'wire', pts: [[2.8, y], [3.6, y]], color }, { k: 'block', at: [4.6, y], w: 2, h: 0.9, label: t, color, ink: color }, { k: 'wire', pts: [[5.6, y], [6.6, y]], color }]; }), { k: 'block', at: [7.2, 2.6], w: 1.2, h: 4.4, label: 'pick\none' }, { k: 'wire', pts: [[7.8, 2.6], [8.6, 2.6]], color: C.red }, { k: 'text', at: [8.8, 2.6], text: bin(s.r), align: 'start', bold: true, color: C.red }, { k: 'text', at: [7.2, 5.2], text: 'operation code', color: C.muted }, { k: 'wire', pts: [[7.2, 4.8], [7.2, 5]] }, { k: 'flow', pts: [[2.8, 2.6], [2.8, 0.8 + 1.2 * row], [6.6, 0.8 + 1.2 * row]], i: 1.5 }],
    draw: [], read: [['Result', `${bin(s.r)} = ${s.r}, or ${sg(s.r)} signed`], ['Zero', String(s.Z)], ['Negative', String(s.N)], ['Carry', op === 'sub' ? `${s.C}${s.C ? ': no borrow' : ': borrow, A < B unsigned'}` : String(s.C)], ['Overflow', String(s.V)]],
  };
});
