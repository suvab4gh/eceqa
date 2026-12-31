import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

export default circuitPage([
  { id: 'side', label: 'The source is on the', value: 'left', options: [['left', 'Left'], ['right', 'Right']] }, { id: 'a', label: 'Left resistor', value: 2, min: 0.5, max: 10, step: 0.5, unit: 'kΩ' }, { id: 'b', label: 'Right resistor', value: 6, min: 0.5, max: 10, step: 0.5, unit: 'kΩ' }, { id: 'c', label: 'Middle resistor', value: 3, min: 0.5, max: 10, step: 0.5, unit: 'kΩ' },
], [10, 4.6], [{ title: 'Meter reading, for each middle resistor', x: [0, 10], y: [0, 2], xLabel: 'middle resistor (kΩ)', yLabel: 'mA' }], ({ side, a, b, c }, n) => {
  const L = side === 'left', im = (m) => (12 * m) / (a * b + b * m + m * a), i = im(c), near = L ? a : b, far = L ? b : a, main = 12 / (near + (far * c) / (far + c)), t = (v) => n(tidy(v)), sx = L ? 1.6 : 8.4, mx = L ? 8.4 : 1.6;
  return {
    parts: [
      { k: 'V', a: [sx, 1], b: [sx, 3.8], label: '12 V', side: L ? -1 : 1, color: C.blue }, { k: 'wire', pts: [[mx, 1], [mx, 3.8]] }, { k: 'block', at: [mx, 2.4], w: 1.5, h: 0.8, label: `${t(i)} mA`, color: C.red }, { k: 'R', a: [1.6, 1], b: [5, 1], label: `${n(a)} kΩ` }, { k: 'R', a: [5, 1], b: [8.4, 1], label: `${n(b)} kΩ` }, { k: 'R', a: [5, 1], b: [5, 3.8], label: `${n(c)} kΩ` }, { k: 'wire', pts: [[1.6, 3.8], [8.4, 3.8]] },
      { k: 'flow', pts: [[5, 3.8], [sx, 3.8], [sx, 1], [5, 1]], i: main * 0.6 }, { k: 'flow', pts: [[5, 1], [5, 3.8]], i: (main - i) * 0.6 }, { k: 'flow', pts: [[5, 1], [mx, 1], [mx, 3.8], [5, 3.8]], i: i * 0.6 },
    ],
    draw: [[{ type: 'line', pts: curve(im, 0.01, 10), color: C.red, width: 3 }, { type: 'dots', pts: [[c, i]], color: C.ink, r: 6 }]],
    read: [['Meter reads', `${t(i)} mA`], ['Source gives', `${t(main)} mA`], ['Swap source and meter', 'the meter reads the same, the source does not']],
  };
});
