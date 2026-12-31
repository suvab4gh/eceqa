import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const W = { amp: ['Op-amp circuit', 'amplifier', 'resistors', 'input − feedback'], motor: ['Motor speed', 'drive and motor', 'speed sensor', 'speed error'], stage: ['Transistor stage', 'gm × load', 'source resistor', 'VGS'], pll: ['Phase-locked loop', 'filter and VCO', 'phase detector', 'phase error'] };

export default circuitPage([
  { id: 'w', label: 'Where', value: 'amp', options: Object.entries(W).map(([k, v]) => [k, v[0]]) },
  { id: 'A', label: 'Forward gain A', value: 1000, min: 1, max: 1e5, log: true },
  { id: 'b', label: 'Share fed back, β', value: 0.1, min: 0.01, max: 1, step: 0.01 },
], [10, 4.4], [{ title: 'Gain with the loop closed', x: [1, 1e5], y: [0.5, 200], xlog: true, ylog: true, xLabel: 'forward gain A' }], ({ w, A, b }, n) => {
  const o = W[w], G = (a) => a / (1 + a * b), t = (v) => n(+v.toPrecision(3)), L = A * b;
  return {
    parts: [
      { k: 'text', at: [0.7, 1.2], text: 'in' }, { k: 'wire', pts: [[1, 1.2], [2.3, 1.2]] }, { k: 'block', at: [2.7, 1.2], w: 0.8, h: 0.8, label: '−' }, { k: 'wire', pts: [[3.1, 1.2], [4.2, 1.2]] }, { k: 'block', at: [5.5, 1.2], w: 2.6, h: 1.1, label: `A\n${o[1]}`, color: C.blue }, { k: 'wire', pts: [[6.8, 1.2], [9, 1.2]] }, { k: 'text', at: [9.4, 1.2], text: 'out' },
      { k: 'wire', pts: [[8, 1.2], [8, 3.4], [6.8, 3.4]] }, { k: 'block', at: [5.5, 3.4], w: 2.6, h: 1.1, label: `β\n${o[2]}`, color: C.red }, { k: 'wire', pts: [[4.2, 3.4], [2.7, 3.4], [2.7, 1.6]] }, { k: 'dot', at: [8, 1.2] }, { k: 'text', at: [3.6, 0.6], text: `error 1/${t(1 + L)}` },
      { k: 'flow', pts: [[1, 1.2], [9, 1.2]], i: 1.2 }, { k: 'flow', pts: [[8, 1.2], [8, 3.4], [2.7, 3.4], [2.7, 1.6]], i: 1.2, color: C.red },
    ],
    draw: [[{ type: 'mark', y: 1 / b, label: '1/β' }, { type: 'line', name: 'no feedback', pts: [[1, 1], [200, 200]], color: C.pale }, { type: 'line', name: 'with feedback', pts: Array.from({ length: 101 }, (_, i) => { const a = 10 ** (i / 20); return [a, G(a)]; }), color: C.red, width: 3 }, { type: 'dots', pts: [[A, G(A)]], color: C.ink, r: 6 }]],
    read: [['Closed-loop gain', t(G(A))], ['The ideal, 1/β', t(1 / b)], ['Improvement factor 1 + Aβ', t(1 + L)], ['If A drops by half', `the result falls by only ${n(tidy(100 * (1 - G(A / 2) / G(A)), 2))}%`]],
  };
});
