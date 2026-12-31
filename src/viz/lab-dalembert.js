import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const f = (x) => Math.exp(-(((x - 0.3) / 0.06) ** 2)), wrap = (x) => ((x % 4) + 4) % 4;

export default flat([{ id: 'e', label: 'The far end is', value: 'fixed', options: [['fixed', 'Tied (or a short)'], ['free', 'Free (or an open)']] }, { id: 't', label: 'Time', value: 0.4, min: 0, max: 1.4, step: 0.01 }], [
  { title: 'A pulse on a string that ends at x = 1', x: [0, 2], y: [-1.3, 2.2], xLabel: 'x', hover: false },
], ({ e, t }, n) => {
  const s = e === 'fixed' ? -1 : 1, go = (x) => f(x - t), back = (x) => s * f(2 - x - t);
  return {
    draw: [[{ type: 'band', x: [1, 2], color: C.axis, alpha: 0.25, label: 'imaginary half' }, { type: 'mark', x: 1, label: 'the end' }, { type: 'line', name: 'going right', pts: curve(go, 0, 2, 500), color: C.blue, dash: [5, 4] }, { type: 'line', name: 'coming back', pts: curve(back, 0, 2, 500), color: C.red, dash: [5, 4] }, { type: 'line', name: 'what you see', pts: curve((x) => go(x) + back(x), 0, 1, 400), color: C.ink, width: 3.5 }]],
    read: [['Height at the end', n(tidy(go(1) + back(1), 2))], ['The echo comes back', s < 0 ? 'upside down' : 'the right way up'], ['Reflection coefficient', s < 0 ? '−1' : '+1']],
  };
});
