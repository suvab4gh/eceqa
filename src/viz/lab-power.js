import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'r', label: 'Second eigenvalue ÷ first', value: 0.6, min: 0, max: 0.98, step: 0.01 }, { id: 'k', label: 'Times multiplied by A', value: 3, min: 0, max: 20, step: 1, jump: true }, { id: 'a', label: 'Start direction', value: 110, min: 0, max: 180, step: 1, unit: '°' },
], [
  { title: 'Multiply by A again and again, keeping the length at 1', x: [-2.4, 2.4], y: [-0.3, 1.2], square: true, hover: false }, { title: 'Angle still to go (log scale)', x: [0, 20], y: [1e-4, 100], ylog: true, xLabel: 'times multiplied', yLabel: 'degrees' },
], ({ r, k, a }, n) => {
  const e = Math.PI / 6, off = (a * Math.PI) / 180 - e, K = Math.round(k), dir = (j) => { const x = Math.cos(off), y = Math.sin(off) * r ** j, h = Math.hypot(x, y) || 1, s = x < 0 ? -1 : 1; return Math.atan2((s * y) / h, (s * x) / h); };
  const v = (j) => { const t = e + dir(j); return [Math.cos(t), Math.sin(t)]; }, left = Array.from({ length: 21 }, (_, j) => [j, Math.max(1e-4, (Math.abs(dir(j)) * 180) / Math.PI)]);
  return {
    draw: [[{ type: 'line', name: 'top eigenvector', pts: [[-0.4 * Math.cos(e), -0.4 * Math.sin(e)], [1.4 * Math.cos(e), 1.4 * Math.sin(e)]], color: C.amber, width: 6 }, ...Array.from({ length: K }, (_, j) => ({ type: 'arrow', from: [0, 0], to: v(j), color: C.pale, width: 2 })), { type: 'arrow', from: [0, 0], to: v(K), color: C.blue, width: 4, label: `after ${K}` }], [{ type: 'line', pts: left, color: C.red }, { type: 'dots', pts: [left[K]], color: C.ink, r: 6 }]],
    read: [['Angle to the eigenvector', `${n(+((Math.abs(dir(K)) * 180) / Math.PI).toPrecision(2))}°`], ['Each step shrinks it by', `${n(tidy(r, 2))}×`], ['Steps for 10× closer', r > 0 ? n(tidy(-1 / Math.log10(r), 1)) : '1']],
  };
});
