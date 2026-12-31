import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

/** 4-bit adder or subtractor. Gives sum bits, carries, when each becomes final (in carry delays) and the flags. */
export function ripple(A, B, sub) {
  const b = sub ? ~B & 15 : B, c = [+sub], at = [0], s = [], when = [];
  for (let i = 0; i < 4; i++) {
    const x = (A >> i) & 1, y = (b >> i) & 1;
    s.push(x ^ y ^ c[i]); when.push(at[i] + 1);
    c.push((x & y) | (x & c[i]) | (y & c[i]));
    at.push(x === y ? 1 : at[i] + 1); // equal bits decide the carry on their own
  }
  return { b, c, s, when, at, sum: s.reduce((v, k, i) => v + (k << i), 0), over: c[3] !== c[4] };
}

export default circuitPage([{ id: 'A', label: 'A', value: 6, min: 0, max: 15, step: 1, jump: true }, { id: 'B', label: 'B', value: 3, min: 0, max: 15, step: 1, jump: true }, { id: 'sub', label: 'Subtract', value: false }], [11, 5.4], [{ title: 'When each output is final (carry delays)', x: [-0.6, 4.6], y: [0, 5], hover: false, xLabel: 'bit 0 to 3, then the carry out' }], ({ A, B, sub }, n) => {
  const r = ripple(A, B, sub), x = (i) => 9 - 2.2 * i, col = (v) => (v ? C.red : C.blue), parts = [];
  for (let i = 0; i < 4; i++) parts.push(
    { k: 'wire', pts: [[x(i) - 0.4, 1.4], [x(i) - 0.4, 2.2]] }, { k: 'wire', pts: [[x(i) + 0.4, 1.4], [x(i) + 0.4, 2.2]] }, { k: 'text', at: [x(i) - 0.4, 1.1], text: (A >> i) & 1, bold: true, color: col((A >> i) & 1) }, { k: 'text', at: [x(i) + 0.4, 1.1], text: (r.b >> i) & 1, bold: true, color: col((r.b >> i) & 1) },
    { k: 'block', at: [x(i), 2.8], w: 1.5, h: 1.2, label: 'full\nadder' }, { k: 'wire', pts: [[x(i), 3.4], [x(i), 4.1]] }, { k: 'text', at: [x(i), 4.4], text: r.s[i], bold: true, color: col(r.s[i]) },
    { k: 'wire', pts: [[x(i) + 1.45, 2.8], [x(i) + 0.75, 2.8]], color: col(r.c[i]) }, { k: 'text', at: [x(i) + 1.1, 2.5], text: r.c[i], bold: true, color: col(r.c[i]) },
  );
  parts.push({ k: 'wire', pts: [[x(3) - 0.75, 2.8], [x(3) - 1.3, 2.8]], color: col(r.c[4]) }, { k: 'text', at: [x(3) - 1.6, 2.8], text: r.c[4], bold: true, color: col(r.c[4]) }, { k: 'text', at: [0.5, 0.45], text: sub ? 'A, and B turned over' : 'A and B', align: 'start' }, { k: 'text', at: [0.5, 4.4], text: 'sum', align: 'start' }, { k: 'text', at: [5.6, 5], text: 'carries run from right to left', color: C.muted });
  const sign = (v) => String(v > 7 ? v - 16 : v).replace('-', '−'), worst = Math.max(...r.when, r.at[4]);
  return {
    parts, draw: [[{ type: 'stem', pts: [...r.when, r.at[4]].map((t, i) => [i, t]), color: C.red }, { type: 'mark', y: 4, label: 'worst case of 4 bits' }]],
    read: [['Unsigned', sub ? `${A} − ${B} = ${r.c[4] ? r.sum : `${r.sum}, with a borrow`}` : `${A} + ${B} = ${r.c[4] ? `16 + ${r.sum}` : r.sum}`], ['Signed', `${sign(A)} ${sub ? '−' : '+'} ${sign(B)} → ${sign(r.sum)}${r.over ? ': overflow' : ''}`], ['Final after', `${worst} carry delays`], ['Overflow flag', `last two carries differ: ${r.over ? 'yes' : 'no'}`]],
  };
});
