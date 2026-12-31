import { C } from './lib/colors.js';
import { flat } from './lib/flat.js';

export default flat([{ id: 'k', label: 'Address bits', value: 10, min: 4, max: 20, step: 1, jump: true }, { id: 'r', label: 'of which pick the row', value: 5, min: 0, max: 20, step: 1, jump: true }], [{ title: 'Shape of the array', x: [0, 1.8], y: [0, 1], square: true, axes: false, hover: false }, { title: 'Decoder outputs needed', x: [0, 20], y: [1, 2e6], ylog: true, xLabel: 'bits given to the row decoder' }], ({ k, r: r0 }, n) => {
  const r = Math.min(r0, k), c = k - r, ratio = 2 ** Math.max(-7, Math.min(7, r - c)), h = ratio >= 1 ? 0.8 : 0.8 * ratio ** 0.5, w = ratio >= 1 ? 0.8 / ratio ** 0.5 : 0.8, total = (x) => 2 ** x + 2 ** (k - x), x0 = 0.9 - w / 2, y0 = 0.5 - h / 2, grid = [];
  for (let i = 1; i < Math.min(2 ** r, 24); i++) grid.push([[x0, y0 + (h * i) / Math.min(2 ** r, 24)], [x0 + w, y0 + (h * i) / Math.min(2 ** r, 24)]]);
  return {
    draw: [[{ type: 'band', x: [x0, x0 + w], y: [y0, y0 + h], color: C.blue, alpha: 0.25 }, ...grid.map((pts) => ({ type: 'line', pts, color: C.blue, width: 0.7 })), { type: 'text', at: [x0 - 0.04, 0.5], text: `${n(2 ** r)} rows`, align: 'right' }, { type: 'text', at: [0.9, y0 - 0.06], text: `${n(2 ** c)} words side by side`, align: 'center' }], { x: [0, k], y: [1, 2 ** (k + 1)], series: [{ type: 'line', pts: Array.from({ length: k + 1 }, (_, i) => [i, total(i)]), color: C.red, width: 3 }, { type: 'dots', pts: [[r, total(r)]], color: C.ink, r: 6 }] }],
    read: [['Words', `2^${k} = ${n(2 ** k)}`], ['Row and column decoders', `${n(2 ** r)} + ${n(2 ** c)} = ${n(total(r))} lines`], ['One decoder would need', `${n(2 ** k)} lines`], ['Best split', 'half and half: a square array']],
  };
});
