import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 'w', label: 'Bar length ÷ diffusion length', value: 0.3, min: 0.1, max: 6, step: 0.05 }], [{ title: 'Extra carriers along a bar, put in at the left', x: [0, 1], y: [0, 1.1], xLabel: 'position along the bar', hover: false }], ({ w }, n) => {
  const f = (x) => Math.sinh(w * (1 - x)) / Math.sinh(w), arrive = 1 / Math.cosh(w), s = 1 / Math.tanh(w), t = (v) => n(tidy(v));
  return {
    draw: [[{ type: 'line', name: 'a straight line', pts: [[0, 1], [1, 0]], color: C.pale }, { type: 'line', name: 'carriers', pts: curve(f, 0, 1), color: C.blue, width: 3, fill: 0.2 }, { type: 'line', name: 'slope at the start = current', pts: [[0, 1], [Math.min(1, 1 / (w * s)), 0]], color: C.amber }]],
    read: [['Share that reaches the far end', `${t(100 * arrive)}%`], ['Kind of bar', w < 0.5 ? 'short: a straight line, like a transistor base' : w > 3 ? 'long: an exponential, like a thick diode' : 'in between'], ['Current grows as', w < 0.5 ? '1/(bar length)' : w > 3 ? '1/(diffusion length)' : 'coth']],
  };
});
