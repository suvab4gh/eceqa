import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

const F = { maj: ['Majority of three', (a, b, c) => a + b + c > 1], xor: ['A ⊕ B ⊕ C', (a, b, c) => (a + b + c) % 2 === 1], mix: ['A·B + C', (a, b, c) => (a && b) || c], imp: ['A·B′ + B·C', (a, b, c) => (a && !b) || (b && c)] };
/** What to wire to each data input of a 4-to-1 multiplexer with A and B as its select lines. */
export const feeds = (f) => [0, 1, 2, 3].map((k) => { const z = +F[f][1](k >> 1, k & 1, 0), o = +F[f][1](k >> 1, k & 1, 1); return z === o ? String(z) : o ? 'C' : 'C′'; });

export default circuitPage([{ id: 'f', label: 'Function', value: 'maj', options: Object.entries(F).map(([k, v]) => [k, v[0]]) }, { id: 'A', label: 'A', value: true }, { id: 'B', label: 'B', value: false }, { id: 'C', label: 'C', value: true }], [10, 5.6], [{ title: 'Its whole truth table: rows ABC = 000 to 111', x: [-0.6, 7.6], y: [0, 1.25], hover: false }], (p) => {
  const w = feeds(p.f), k = 2 * p.A + 1 * p.B, val = (s) => (s === 'C' ? +p.C : s === 'C′' ? +!p.C : +s), out = val(w[k]), row = 4 * p.A + 2 * p.B + 1 * p.C;
  return {
    parts: [{ k: 'block', at: [5.2, 2.5], w: 2, h: 4, label: '4 to 1\nmultiplexer' }, ...w.flatMap((s, i) => { const y = 1 + i, on = i === k, color = on ? C.red : C.muted; return [{ k: 'wire', pts: [[2.6, y], [4.2, y]], color }, { k: 'text', at: [2.3, y], text: s, align: 'end', bold: true, color }, { k: 'text', at: [3.4, y - 0.25], text: `${i >> 1}${i & 1}`, color: C.muted }]; }), { k: 'flow', pts: [[2.6, 1 + k], [6.2, 1 + k], [6.2, 2.5], [8, 2.5]], i: 1.5 }, { k: 'wire', pts: [[6.2, 2.5], [8, 2.5]], color: C.red }, { k: 'text', at: [8.3, 2.5], text: `out = ${out}`, align: 'start', bold: true, color: out ? C.red : C.blue }, { k: 'wire', pts: [[4.8, 4.5], [4.8, 5]] }, { k: 'wire', pts: [[5.6, 4.5], [5.6, 5]] }, { k: 'text', at: [4.8, 5.25], text: `A = ${+p.A}`, bold: true, align: 'end' }, { k: 'text', at: [5.6, 5.25], text: `B = ${+p.B}`, bold: true, align: 'start' }],
    draw: [[{ type: 'stem', pts: Array.from({ length: 8 }, (_, i) => [i, +F[p.f][1](i >> 2, (i >> 1) & 1, i & 1)]), color: C.blue }, { type: 'dots', pts: [[row, out]], color: C.red, r: 8 }]],
    read: [['A and B pick line', `${+p.A}${+p.B}`], ['That line carries', `${w[k]} = ${val(w[k])}`], ['Wire the four lines to', w.join(', ')], ['Gates needed', 'at most one inverter']],
  };
});
