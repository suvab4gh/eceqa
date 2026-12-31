import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const f = (x) => x * x - 2 * x + 2, F = (x) => x ** 3 / 3 - x * x + 2 * x;

export default flat([
  { id: 'what', label: 'Show', value: 'mean', options: [['mean', 'Area and average'], ['tail', 'An endless tail, 1/xᵖ']] },
  { id: 'b', label: 'Right-hand end b', value: 2.4, min: 0.4, max: 3, step: 0.05, when: (p) => p.what === 'mean' },
  { id: 'p', label: 'Power p', value: 2, min: 0.5, max: 3, step: 0.05, when: (p) => p.what === 'tail' },
  { id: 'end', label: 'Add up as far as', value: 10, min: 2, max: 1000, log: true, when: (p) => p.what === 'tail' },
], [
  { title: 'The function', x: [0, 3], y: [0, 5], xLabel: 'x' },
  { title: 'Area so far', x: [0, 3], y: [0, 6], xLabel: 'x' },
], ({ what, b, p, end }, n) => {
  if (what === 'tail') {
    const g = (x) => x ** -p, area = (x) => (Math.abs(p - 1) < 1e-9 ? Math.log(x) : (x ** (1 - p) - 1) / (1 - p));
    return {
      draw: [
        { series: [{ type: 'line', pts: curve(g, 1, Math.min(end, 12)), color: C.blue, fill: 0.2 }, { type: 'line', pts: curve(g, 1, 12), color: C.blue }], x: [0, 12], y: [0, 1.1] },
        { series: [p > 1 && { type: 'mark', y: 1 / (p - 1), label: 'limit' }, { type: 'line', pts: Array.from({ length: 200 }, (_, i) => { const x = end ** (i / 199); return [x, area(x)]; }), color: C.red }], x: [1, end], y: [0, Math.max(area(end) * 1.15, p > 1 ? 1.15 / (p - 1) : 0)] },
      ],
      read: [['Area up to there', n(tidy(area(end)))], ['Area for ever', p > 1 ? n(tidy(1 / (p - 1))) : 'no limit: it diverges']],
    };
  }
  const mean = F(b) / b, root = Math.sqrt(Math.max(mean - 1, 0)), c = [1 - root, 1 + root].filter((x) => x > 0 && x < b);
  return {
    draw: [
      { series: [{ type: 'line', pts: curve(f, 0, b), color: C.blue, fill: 0.2 }, { type: 'line', name: 'f(x)', pts: curve(f, 0, 3), color: C.blue }, { type: 'line', name: 'average height', pts: [[0, mean], [b, mean]], color: C.amber }, { type: 'dots', pts: c.map((x) => [x, mean]), color: C.ink, r: 6 }], x: [0, 3], y: [0, 5] },
      { series: [{ type: 'line', name: 'area F(x)', pts: curve(F, 0, 3), color: C.red }, { type: 'line', name: 'average slope', pts: [[0, 0], [b, F(b)]], color: C.amber }, ...c.map((x) => ({ type: 'line', quiet: true, pts: [[x - 0.5, F(x) - mean / 2], [x + 0.5, F(x) + mean / 2]], color: C.ink }))], x: [0, 3], y: [0, 6] },
    ],
    read: [['Area from 0 to b', n(tidy(F(b)))], ['Average height', n(tidy(mean))], ['Where f equals its average, c', c.map((x) => n(tidy(x))).join(' and ')]],
  };
});
