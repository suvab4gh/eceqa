import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

/** NOR latch: [Q, Q′] after settling, from set, reset and what it held before. */
export const settle = (s, r, old) => (s && r ? [0, 0] : s ? [1, 0] : r ? [0, 1] : [old, 1 - old]);

export default circuitPage([{ id: 'S', label: 'Set', value: false }, { id: 'R', label: 'Reset', value: false }, { id: 'old', label: 'It held a 1 before', value: true }], [9.6, 5], [{ title: 'What each input pair does', x: [-0.6, 3.6], y: [0, 1.4], hover: false, xLabel: 'SR = 00, 01, 10, 11' }], ({ S, R, old }) => {
  const [q, qn] = settle(+S, +R, +old), col = (v) => (v ? C.red : C.blue), row = 2 * S + 1 * R;
  return {
    parts: [
      { k: 'nor', at: [4.6, 1.2] }, { k: 'nor', at: [4.6, 3.8] }, { k: 'wire', pts: [[2, 0.9], [3.6, 0.9]], color: col(+R) }, { k: 'text', at: [1.8, 0.9], text: `R = ${+R}`, align: 'end', bold: true, color: col(+R) }, { k: 'wire', pts: [[2, 4.1], [3.6, 4.1]], color: col(+S) }, { k: 'text', at: [1.8, 4.1], text: `S = ${+S}`, align: 'end', bold: true, color: col(+S) },
      { k: 'wire', pts: [[5.6, 1.2], [7.6, 1.2]], color: col(q) }, { k: 'wire', pts: [[5.6, 3.8], [7.6, 3.8]], color: col(qn) }, { k: 'wire', pts: [[6.2, 1.2], [6.2, 2.1], [3, 2.9], [3, 3.5], [3.6, 3.5]], color: col(q) }, { k: 'wire', pts: [[6.2, 3.8], [6.2, 2.9], [3, 2.1], [3, 1.5], [3.6, 1.5]], color: col(qn) }, { k: 'dot', at: [6.2, 1.2], color: col(q) }, { k: 'dot', at: [6.2, 3.8], color: col(qn) },
      { k: 'text', at: [7.8, 1.2], text: `Q = ${q}`, align: 'start', bold: true, color: col(q) }, { k: 'text', at: [7.8, 3.8], text: `Q′ = ${qn}`, align: 'start', bold: true, color: col(qn) },
    ],
    draw: [[...['keep', 'Q = 0', 'Q = 1', 'forbidden'].map((s, i) => ({ type: 'text', at: [i, 0.7], text: s, align: 'center' })), { type: 'dots', pts: [[row, 0.35]], color: C.ink, r: 7 }]],
    read: [['Now', S && R ? 'both outputs 0: not a memory any more' : S ? 'set' : R ? 'reset' : `keeps the ${+old} it had`], ['Why it remembers', 'each gate holds the other in place'], ['Let go of 11', 'and nobody knows which side wins']],
  };
});
