import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const f = (x, y) => 4 - (x * x) / 4 - y * y;

export default flat([
  { id: 'x', label: 'x', value: 1.6, min: -3, max: 3, step: 0.05 }, { id: 'y', label: 'y', value: 0.7, min: -1.6, max: 1.6, step: 0.05 }, { id: 'd', label: 'Walk in the direction', value: 90, min: 0, max: 360, step: 1, unit: '°' },
], [{ title: 'A hill as a map: each ring is one height', x: [-4, 4], y: [-2, 2], square: true, hover: false }, { title: 'Slope in each direction', x: [0, 360], y: [-4, 4], xLabel: 'direction (degrees)' }], ({ x, y, d }, n) => {
  const g = [-x / 2, -2 * y], G = Math.hypot(...g), up = ((Math.atan2(g[1], g[0]) * 180) / Math.PI + 360) % 360, r = (d * Math.PI) / 180, slope = (a) => g[0] * Math.cos((a * Math.PI) / 180) + g[1] * Math.sin((a * Math.PI) / 180), t = (v) => n(tidy(v, 2));
  const ring = (h) => { const R = Math.sqrt(4 - h); return Array.from({ length: 91 }, (_, i) => [2 * R * Math.cos((i * Math.PI) / 45), R * Math.sin((i * Math.PI) / 45)]); };
  return {
    draw: [[...[3.75, 3, 2, 1, 0].map((h) => ({ type: 'line', quiet: true, pts: ring(h), color: C.axis })), { type: 'line', name: 'your ring', pts: ring(Math.min(3.999, f(x, y))), color: C.blue, width: 3 }, { type: 'arrow', from: [x, y], to: [x + 0.45 * g[0], y + 0.45 * g[1]], color: C.red, label: 'gradient' }, { type: 'arrow', from: [x, y], to: [x + 0.9 * Math.cos(r), y + 0.9 * Math.sin(r)], color: C.amber, label: 'you' }, { type: 'dots', pts: [[x, y]], color: C.ink, r: 6 }],
      { series: [{ type: 'line', pts: curve(slope, 0, 360), color: C.amber }, { type: 'mark', x: up, label: 'gradient' }, { type: 'dots', pts: [[d, slope(d)]], color: C.ink, r: 6 }], x: [0, 360], y: [-Math.max(1, G) * 1.15, Math.max(1, G) * 1.15] }],
    read: [['Gradient', `(${t(g[0])}, ${t(g[1])})`], ['Steepest slope', t(G)], ['Slope your way = gradient · direction', t(slope(d))], ['Slope along the ring', '0: the gradient crosses rings at right angles']],
  };
});
