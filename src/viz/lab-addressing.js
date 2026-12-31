import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

const MEM = { 100: 7, 101: 103, 102: 55, 103: 9, 104: 42 }, R1 = 102, X = 3, FIELD = 101;
/** Operand, the addresses visited and a sentence, for each mode. The instruction carries 101, R1 holds 102 and X holds 3. */
export const MODES = {
  imm: ['Immediate', FIELD, [], 'the number is in the instruction itself'], dir: ['Direct', MEM[FIELD], [101], 'the instruction holds the address'], ind: ['Indirect', MEM[MEM[FIELD]], [101, 103], 'the address holds another address'],
  reg: ['Register', R1, [], 'the number is in R1'], rin: ['Register indirect', MEM[R1], [102], 'R1 holds the address, like a pointer'], idx: ['Indexed', MEM[FIELD + X], [104], 'base 101 plus index 3, like a[3]'],
};

export default circuitPage([{ id: 'm', label: 'Mode', value: 'dir', options: Object.entries(MODES).map(([k, v]) => [k, v[0]]) }], [10.6, 5.6], [], ({ m }) => {
  const [name, value, path, why] = MODES[m], y = (a) => 1.2 + (a - 100) * 0.85, reg = m === 'reg' || m === 'rin', hot = (on) => (on ? C.red : C.muted);
  const parts = [{ k: 'text', at: [2.2, 0.5], text: 'instruction', color: C.muted }, { k: 'block', at: [1.5, 1.2], w: 1.4, h: 0.8, label: 'LOAD' }, { k: 'block', at: [2.9, 1.2], w: 1.4, h: 0.8, label: reg ? 'R1' : String(FIELD), color: C.red, ink: C.red }, { k: 'block', at: [2.2, 3], w: 2.4, h: 0.8, label: `R1 = ${R1}`, color: hot(reg) }, { k: 'block', at: [2.2, 4.2], w: 2.4, h: 0.8, label: `X = ${X}`, color: hot(m === 'idx') }, { k: 'text', at: [8, 0.5], text: 'memory', color: C.muted }];
  Object.entries(MEM).forEach(([a, v]) => { const on = path.includes(+a); parts.push({ k: 'text', at: [6.9, y(a)], text: a, align: 'end', bold: on, color: on ? C.red : C.muted }, { k: 'block', at: [8, y(a)], w: 1.8, h: 0.8, label: String(v), color: on ? C.red : C.muted, fill: on ? '#f8d0d5' : undefined, ink: C.ink }); });
  const start = reg ? [3.4, 3] : [3.6, 1.2];
  if (path.length) parts.push({ k: 'wire', pts: [start, [5.2, start[1]], [5.2, y(path[0])], [6.2, y(path[0])]], color: C.red }, { k: 'flow', pts: [start, [5.2, start[1]], [5.2, y(path[0])], [6.2, y(path[0])]], i: 1.5 });
  if (m === 'idx') parts.push({ k: 'wire', pts: [[3.4, 4.2], [5.2, 4.2]], color: C.red }, { k: 'text', at: [5.2, 5.1], text: '101 + 3', bold: true, color: C.red });
  if (path.length > 1) parts.push({ k: 'wire', pts: [[8.9, y(101)], [9.8, y(101)], [9.8, y(103)], [8.9, y(103)]], color: C.red });
  if (reg && !path.length) parts.push({ k: 'wire', pts: [[2.9, 1.6], [2.9, 2.6]], color: C.red });
  return { parts, draw: [], read: [['Mode', name], ['Operand', String(value)], ['Trips to memory for it', String(path.length)], ['In words', why]] };
});
