import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 'o', label: 'Do first', value: 'y', options: [['y', 'y (upright strips)'], ['x', 'x (level strips)']] }, { id: 'p', label: 'Strips done', value: 0.6, min: 0.02, max: 1, step: 0.01 }], [
  { title: 'The region 0 ≤ y ≤ x ≤ 1', x: [-0.5, 1.5], y: [-0.08, 1.08], square: true, hover: false }, { title: 'What one strip of xy adds up to', x: [0, 1], y: [0, 0.55] },
], ({ o, p }, n) => {
  const up = o === 'y', g = up ? (u) => u ** 3 / 2 : (u) => (u * (1 - u * u)) / 2, G = up ? p ** 4 / 8 : (p * p) / 4 - p ** 4 / 8, tri = [[0, 0], [1, 0], [1, 1], [0, 0]];
  const strips = Array.from({ length: Math.ceil(p * 20) }, (_, i) => { const u = Math.min(p, (i + 0.5) / 20); return { type: 'line', quiet: true, pts: up ? [[u, 0], [u, u]] : [[u, u], [1, u]], color: C.amber, width: 5 }; });
  return {
    draw: [[...strips, { type: 'line', pts: tri, color: C.ink, width: 2 }, { type: 'arrow', from: up ? [p, 0] : [p, p], to: up ? [p, Math.max(0.03, p)] : [1, p], color: C.red, width: 4 }, { type: 'text', at: up ? [p, -0.05] : [1.04, p], align: up ? 'center' : 'left', text: up ? 'y from 0 to x' : 'x from y to 1' }], { series: [{ type: 'line', quiet: true, pts: curve(g, 0, p), color: C.amber, fill: 0.3 }, { type: 'line', pts: curve(g, 0, 1), color: C.blue, width: 3 }], x: [0, 1], y: [0, up ? 0.55 : 0.22], xLabel: up ? 'x of the strip' : 'y of the strip' }],
    read: [['Inner integral', up ? '∫ xy dy, from 0 to x = x³/2' : '∫ xy dx, from y to 1 = y(1 − y²)/2'], ['Total so far', n(tidy(G, 4))], ['Total at the end, either way', '1/8']],
  };
});
