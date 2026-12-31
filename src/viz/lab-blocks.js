import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const w = (...pts) => ({ k: 'wire', pts }), b = (x, y, label, color) => ({ k: 'block', at: [x, y], w: 1.5, h: 0.9, label, color }), sum = (x, y) => ({ k: 'block', at: [x, y], w: 0.6, h: 0.6, label: 'Σ' }), tx = (x, y, text, more) => ({ k: 'text', at: [x, y], text, bold: true, ...more });
const RULE = {
  series: ['one after another: multiply', (g, h) => g * h, (g, h) => [w([0.8, 1.2], [1.8, 1.2]), b(2.6, 1.2, `G = ${g}`), w([3.35, 1.2], [4.4, 1.2]), b(5.2, 1.2, `H = ${h}`), w([5.95, 1.2], [7.6, 1.2])], 'G H'],
  parallel: ['side by side: add', (g, h) => g + h, (g, h) => [w([0.8, 1.2], [2.8, 1.2]), b(3.6, 1.2, `G = ${g}`), w([4.35, 1.2], [5.7, 1.2]), sum(6, 1.2), w([6.3, 1.2], [7.6, 1.2]), w([1.8, 1.2], [1.8, 2.5], [2.8, 2.5]), b(3.6, 2.5, `H = ${h}`), w([4.35, 2.5], [6, 2.5], [6, 1.5]), { k: 'dot', at: [1.8, 1.2] }], 'G + H'],
  loop: ['round a loop: forward ÷ (1 + loop)', (g, h) => g / (1 + g * h), (g, h) => [w([0.8, 1.2], [1.5, 1.2]), sum(1.8, 1.2), w([2.1, 1.2], [3.6, 1.2]), b(4.4, 1.2, `G = ${g}`), w([5.15, 1.2], [7.6, 1.2]), w([6.6, 1.2], [6.6, 2.5], [5.15, 2.5]), b(4.4, 2.5, `H = ${h}`), w([3.65, 2.5], [1.8, 2.5], [1.8, 1.5]), tx(2.1, 1.75, '−'), { k: 'dot', at: [6.6, 1.2] }], 'G ÷ (1 + G H)'],
  move: ['a tap moved past G needs 1/G', (g, h) => h, (g, h) => [w([0.8, 1.2], [3.6, 1.2]), b(4.4, 1.2, `G = ${g}`), w([5.15, 1.2], [7.6, 1.2]), w([6.4, 1.2], [6.4, 2.5], [5.6, 2.5]), b(4.8, 2.5, `1/G = ${+(1 / g).toFixed(2)}`, C.red), w([4.05, 2.5], [3.3, 2.5]), b(2.5, 2.5, `H = ${h}`), w([1.75, 2.5], [0.8, 2.5]), { k: 'dot', at: [6.4, 1.2] }, tx(0.6, 2.5, 'H × input', { align: 'end', color: C.red })], 'H'],
};

export default circuitPage([{ id: 'k', label: 'Pattern', value: 'loop', options: [['series', 'Series'], ['parallel', 'Parallel'], ['loop', 'Loop'], ['move', 'Moved tap']] }, { id: 'g', label: 'G', value: 10, min: 0.5, max: 100, step: 0.5 }, { id: 'h', label: 'H', value: 0.5, min: 0.1, max: 5, step: 0.1 }], [9.4, 3.4], [{ title: 'Result as G grows', x: [0, 100], y: [0, 10], xLabel: 'G' }], ({ k, g, h }, n) => {
  const [say, f, parts, formula] = RULE[k], v = f(g, h), pts = Array.from({ length: 101 }, (_, i) => [Math.max(0.5, i), f(Math.max(0.5, i), h)]), top = Math.max(...pts.map((p) => p[1])) * 1.25;
  return {
    parts: [...parts(n(g), n(h)), ...(k === 'move' ? [] : [tx(0.6, 1.2, '1', { align: 'end' })]), tx(7.8, 1.2, n(tidy(k === 'move' ? g : v, 3)), { align: 'start' })],
    draw: [{ x: [0, 100], y: [0, top], series: [{ type: 'line', pts, color: C.red, width: 3 }, ...(k === 'loop' ? [{ type: 'mark', y: 1 / h, label: '1/H' }] : []), { type: 'dots', pts: [[g, v]], color: C.ink, r: 6 }] }],
    read: [['Rule', say], ['Formula', formula], ['Value', n(tidy(v, 3))], ...(k === 'loop' ? [['With a large G', `only H matters: 1/H = ${n(tidy(1 / h, 2))}`]] : [])],
  };
});
