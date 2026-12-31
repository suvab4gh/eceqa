import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const CODE = {
  none: ['add r1, r2, r3', 'sub r4, r5, r6', 'and r7, r8, r9', 'or r10, r11, r12', 'add r13, r14, r15'],
  alu: ['add r1, r2, r3', 'sub r4, r1, r5', 'and r6, r7, r8', 'or r9, r10, r11', 'add r12, r13, r14'],
  load: ['load r1, 0(r2)', 'sub r4, r1, r5', 'and r6, r7, r8', 'or r9, r10, r11', 'add r12, r13, r14'],
  branch: ['add r1, r2, r3', 'branch to X', 'sub r4, r5, r6', 'X: and r7, r8, r9', 'or r10, r11, r12'],
};
const STAGE = ['IF', 'ID', 'EX', 'MEM', 'WB'], FILL = { IF: '#cfdcff', ID: '#d9f0e4', EX: '#ffe3b0', MEM: '#e6dcf5', WB: '#f8d0d5', wait: '#e3e7ea', lost: '#e3e7ea' };
/** Clock at which each instruction is in each stage of a five-stage pipeline: rows of [clock, name]. Registers are written in the first half of WB and read in the second half of ID. */
export function schedule(k, fwd) {
  const stall = k === 'alu' ? (fwd ? 0 : 2) : k === 'load' ? (fwd ? 1 : 2) : 0;
  if (k === 'branch') { // decided in EX: the two fetched after it are thrown away
    const run = (c) => STAGE.map((s, i) => [c + i, s]);
    return { rows: [run(1), run(2), [[3, 'IF'], [4, 'ID'], [5, 'lost']], run(5), run(6)], lost: 2, clocks: 10, done: 4 };
  }
  const rows = CODE[k].map((_, i) => { const late = i > 1 ? stall : 0, c = i + 1 + late; return i === 1 ? [[c, 'IF'], ...Array.from({ length: stall }, (_, j) => [c + 1 + j, 'wait']), ...STAGE.slice(1).map((s, j) => [c + 1 + stall + j, s])] : STAGE.map((s, j) => [c + j, s]); });
  return { rows, lost: stall, clocks: 9 + stall, done: 5 };
}

export default circuitPage([
  { id: 'k', label: 'Program', value: 'none', options: [['none', 'Nothing depends'], ['alu', 'Uses the last result'], ['load', 'Uses a value just loaded'], ['branch', 'Branch taken']] }, { id: 'fwd', label: 'Forwarding', value: false, when: (p) => p.k === 'alu' || p.k === 'load' }, { id: 't', label: 'Clock', value: 5, min: 1, max: 11, step: 1, jump: true },
], [14.6, 6.2], [{ title: 'Instructions finished', x: [0, 26], y: [0, 5.5], xLabel: 'clock' }], ({ k, fwd, t }, n) => {
  const s = schedule(k, fwd), x = (c) => 3.6 + c * 0.92, parts = [{ k: 'block', at: [x(t), 3.25], w: 0.9, h: 5.4, label: '', color: C.amber, fill: '#fff6e0' }];
  for (let c = 1; c <= 11; c++) parts.push({ k: 'text', at: [x(c), 0.4], text: c, color: c === t ? C.ink : C.muted, bold: c === t });
  s.rows.forEach((row, i) => { const y = 1.15 + i * 1.05; parts.push({ k: 'text', at: [3.9, y], text: CODE[k][i], align: 'end', bold: true }); row.forEach(([c, name]) => c <= t && parts.push({ k: 'block', at: [x(c), y], w: 0.86, h: 0.75, label: name, fill: FILL[name], color: c === t ? C.ink : C.muted, ink: C.ink })); });
  if (fwd && k !== 'none' && k !== 'branch') { const from = s.rows[0].find((q) => q[1] === (k === 'load' ? 'MEM' : 'EX'))[0], to = s.rows[1].find((q) => q[1] === 'EX')[0]; if (t >= to) parts.push({ k: 'wire', pts: [[x(from) + 0.43, 1.35], [x(to) - 0.43, 2]], color: C.red }); }
  const ends = s.rows.map((r) => r.at(-1)).filter((q) => q[1] === 'WB').map((q) => q[0]), stairs = (e) => [[0, 0], ...e.flatMap((c, i) => [[c, i], [c, i + 1]]), [26, e.length]];
  return {
    parts, draw: [[{ type: 'line', name: 'one after another', pts: stairs(Array.from({ length: s.done }, (_, i) => 5 * (i + 1))), color: C.pale, width: 3 }, { type: 'line', name: 'pipelined', pts: stairs(ends), color: C.red, width: 3 }, { type: 'mark', x: t }]],
    read: [['Clocks for these', `${s.clocks}, against ${5 * s.done}`], ['Clocks lost', String(s.lost)], ['Clocks per instruction', n(tidy(s.clocks / s.done, 2))], ['Why', { none: 'the first takes 5, then one finishes each clock', alu: fwd ? 'the result goes straight from EX to EX' : 'the second waits until the first has written r1', load: fwd ? 'data arrive only after MEM: one wait is left' : 'the second waits for the write', branch: 'two wrong instructions were already inside' }[k]]],
  };
});
