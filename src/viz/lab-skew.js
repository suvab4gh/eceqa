import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 's', label: 'Pull the tail out', value: 0.6, min: 0.05, max: 1, step: 0.01 }], [{ title: 'Three kinds of middle', x: [0, 4], y: [0, 1.6], xLabel: 'x' }], ({ s }, n) => {
  const f = (x) => (x > 0 ? Math.exp(-(Math.log(x) ** 2) / (2 * s * s)) / (x * s * Math.sqrt(2 * Math.PI)) : 0), mode = Math.exp(-s * s), mean = Math.exp((s * s) / 2), top = Math.min(3, f(mode)) * 1.25;
  return {
    draw: [{ series: [{ type: 'line', quiet: true, pts: curve(f, 0, 1), color: C.blue, fill: 0.2, width: 1 }, { type: 'line', pts: curve(f, 0, 4, 600), color: C.blue, width: 3 }, { type: 'mark', x: mode, label: 'mode' }, { type: 'mark', x: 1 }, { type: 'mark', x: mean, label: 'mean' }, { type: 'text', at: [1, top * 0.8], dx: 26, text: 'median' }], x: [0, 4], y: [0, top] }],
    read: [['Mode: the peak', n(tidy(mode))], ['Median: half each side', '1'], ['Mean: the balance point', n(tidy(mean))], ['Order', s < 0.15 ? 'nearly equal' : 'mode, median, mean: towards the tail']],
  };
});
