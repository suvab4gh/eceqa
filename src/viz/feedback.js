import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

/** Output of y' = -y + g u + d for a target of 1, with u = K(1 - y) or, without feedback, u = 1. A load d hits at t = 5. */
export function run(K, g, d, closed) {
  const pts = [], a = closed ? 1 + g * K : 1, drive = closed ? g * K : g;
  for (let i = 0; i <= 500; i++) { const t = i / 50, y1 = (drive / a) * (1 - Math.exp(-a * t)), y2 = t > 5 ? (-d / a) * (1 - Math.exp(-a * (t - 5))) : 0; pts.push([t, y1 + y2]); }
  return { pts, before: drive / a, after: (drive - d) / a };
}

const sum = (x, y) => ({ k: 'block', at: [x, y], w: 0.7, h: 0.7, label: 'Σ' }), w = (...pts) => ({ k: 'wire', pts });

export default circuitPage([
  { id: 'closed', label: 'Feedback connected', value: true }, { id: 'K', label: 'Controller gain K', value: 10, min: 0.5, max: 100, step: 0.1, log: true }, { id: 'g', label: 'The real plant is stronger by', value: 1, min: 0.5, max: 2, step: 0.05, unit: '×' }, { id: 'd', label: 'Load that comes on at 5 s', value: 0.5, min: 0, max: 1, step: 0.05 },
], [12.4, 4.8], [{ title: 'Output (target 1)', x: [0, 10], y: [0, 2.2], xLabel: 'time (s)' }, { title: 'What is left of any error', x: [0.5, 100], y: [0.005, 1.2], xlog: true, ylog: true, xLabel: 'loop gain' }], ({ closed, K, g, d }, n) => {
  const on = run(K, g, d, true), off = run(K, g, d, false), s = closed ? on : off, t = (v) => n(tidy(v, 3)), L = g * K;
  return {
    parts: [{ k: 'text', at: [0.7, 2], text: 'target', bold: true }, w([1.3, 2], [2, 2]), sum(2.35, 2), w([2.7, 2], [3.6, 2]), { k: 'block', at: [4.7, 2], w: 2.2, h: 1.1, label: closed ? `controller\nK = ${n(tidy(K, 1))}` : 'controller\nfixed setting' }, w([5.8, 2], [6.8, 2]), { k: 'block', at: [7.7, 2], w: 1.8, h: 1.1, label: `plant\n× ${n(g)}` }, w([8.6, 2], [9.35, 2]), sum(9.7, 2), w([10.05, 2], [11.6, 2]), { k: 'text', at: [11.8, 2], text: 'out', align: 'start', bold: true }, w([9.7, 0.7], [9.7, 1.65]), { k: 'text', at: [9.7, 0.45], text: 'load', color: C.muted }, { k: 'wire', pts: closed ? [[10.9, 2], [10.9, 4], [2.35, 4], [2.35, 2.35]] : [[10.9, 2], [10.9, 4], [6.4, 4]], color: closed ? C.red : C.pale }, { k: 'text', at: [2.75, 2.75], text: '−', bold: true }, { k: 'text', at: [6.6, 4.4], text: closed ? 'sensor: what really happened' : 'nobody looks at the output', color: closed ? C.red : C.muted, bold: true }, { k: 'dot', at: [10.9, 2] }, { k: 'flow', pts: closed ? [[1.3, 2], [10.9, 2], [10.9, 4], [2.35, 4], [2.35, 2.35]] : [[1.3, 2], [11.6, 2]], i: 1.5 }],
    draw: [[{ type: 'mark', y: 1, label: 'target' }, { type: 'line', name: 'without feedback', pts: off.pts, color: closed ? C.pale : C.red, width: 3 }, { type: 'line', name: 'with feedback', pts: on.pts, color: closed ? C.red : C.pale, width: 3 }], [{ type: 'line', pts: Array.from({ length: 81 }, (_, i) => { const x = 0.5 * 200 ** (i / 80); return [x, 1 / (1 + x)]; }), color: C.blue, width: 3 }, { type: 'dots', pts: [[Math.min(100, L), 1 / (1 + Math.min(100, L))]], color: C.ink, r: 6 }]],
    read: [['Settles at', t(s.before)], ['After the load', t(s.after)], ['Loop gain', closed ? t(L) : 'no loop'], ['Errors are divided by', closed ? `1 + ${t(L)}` : '1: they all get through'], ['Speed', closed ? `${n(tidy(1 + L, 1))}× faster too` : 'the plant’s own']],
  };
});
