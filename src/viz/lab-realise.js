import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { step } from './lib/poly.js';

const w = (...pts) => ({ k: 'wire', pts }), b = (x, y, label, color, width = 1.3) => ({ k: 'block', at: [x, y], w: width, h: 0.8, label, color });

export default circuitPage([{ id: 'a1', label: 'a₁', value: 1, min: 0, max: 5, step: 0.1 }, { id: 'a0', label: 'a₀', value: 2, min: 0.5, max: 9, step: 0.1 }, { id: 'b1', label: 'b₁', value: 0, min: -2, max: 4, step: 0.1 }, { id: 'b0', label: 'b₀', value: 2, min: 0.5, max: 9, step: 0.1 }], [12, 6.4], [{ title: 'Output after a step', x: [0, 12], y: [-0.5, 2.5], xLabel: 'time (s)' }], ({ a1, a0, b1, b0 }, n) => {
  const m = (v) => n(tidy(v, 2)).replace('-', '−');
  return {
    parts: [
      { k: 'text', at: [0.5, 3], text: 'u', bold: true }, w([0.8, 3], [1.5, 3]), b(1.8, 3, 'Σ', C.ink, 0.6), w([2.1, 3], [3.4, 3]), b(4.1, 3, '∫', C.red), w([4.75, 3], [6.6, 3]), b(7.3, 3, '∫', C.red), w([7.95, 3], [9.4, 3]),
      { k: 'text', at: [5.4, 2.65], text: 'x₂', bold: true, color: C.red }, { k: 'text', at: [8.4, 2.65], text: 'x₁', bold: true, color: C.red }, { k: 'dot', at: [5.7, 3] }, { k: 'dot', at: [8.4, 3] },
      w([5.7, 3], [5.7, 4.3], [4.8, 4.3]), b(4.1, 4.3, `−a₁ = ${m(-a1)}`, C.blue, 1.9), w([3.15, 4.3], [2.1, 4.3], [2.1, 3.3], [1.95, 3.3]), w([8.4, 3], [8.4, 5.5], [5.1, 5.5]), b(4.1, 5.5, `−a₀ = ${m(-a0)}`, C.blue, 1.9), w([3.15, 5.5], [1.65, 5.5], [1.65, 3.3]),
      w([5.7, 3], [5.7, 1.2], [6.2, 1.2]), b(7.3, 1.2, `b₁ = ${m(b1)}`, C.green, 1.9), w([8.25, 1.2], [10.2, 1.2], [10.2, 1.8]), w([9.4, 3], [9.4, 2.1], [9.9, 2.1]), { k: 'text', at: [9.05, 2.4], text: `× ${m(b0)}`, bold: true, color: C.green }, b(10.2, 2.1, 'Σ', C.ink, 0.6), w([10.5, 2.1], [11.3, 2.1]), { k: 'text', at: [11.6, 2.1], text: 'y', bold: true }, { k: 'flow', pts: [[0.8, 3], [9.4, 3]], i: 1 },
    ],
    draw: [[{ type: 'line', pts: step([b0, b1], [a0, a1, 1], 12), color: C.red, width: 3 }, { type: 'mark', y: b0 / a0, label: 'b₀/a₀' }]],
    read: [['Transfer function', `(${m(b1)}s + ${m(b0)}) ÷ (s² + ${m(a1)}s + ${m(a0)})`], ['A', `[0, 1; ${m(-a0)}, ${m(-a1)}]`], ['B', '[0; 1]'], ['C', `[${m(b0)}, ${m(b1)}]`], ['A state is', 'whatever an integrator holds']],
  };
});
