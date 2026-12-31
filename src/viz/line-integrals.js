import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const FIELDS = { whirl: (x, y) => [-y, x], slope: (x, y) => [y, x] };

// From (0, 0) to (3, 0): straight, or along the arch y = h sin(pi x / 3).
export default flat([
  { id: 'field', label: 'Force field', value: 'whirl', options: [['whirl', '(−y, x), it whirls'], ['slope', '(y, x), a pure slope']] },
  { id: 'h', label: 'Height of the arch', value: 1.2, min: -1.6, max: 1.6, step: 0.05 },
], [
  { title: 'Two ways from A to B', x: [-0.4, 3.4], y: [-1.8, 1.8], square: true, hover: false },
  { title: 'Work done so far', x: [0, 3], y: [-7, 7], xLabel: 'x reached' },
], ({ field, h }, n) => {
  const F = FIELDS[field], arch = (x) => h * Math.sin((Math.PI * x) / 3), slope = (x) => ((h * Math.PI) / 3) * Math.cos((Math.PI * x) / 3), arrows = [];
  for (let x = 0; x <= 3.01; x += 0.5) for (let y = -1.5; y <= 1.51; y += 0.5) {
    const [u, v] = F(x, y), k = 0.11;
    if (u || v) arrows.push({ type: 'arrow', from: [x, y], to: [x + k * u, y + k * v], color: C.axis, width: 1.5 });
  }
  const run = (path, dy) => { let s = 0; const N = 600, d = 3 / N, pts = [[0, 0]]; for (let i = 0; i < N; i++) { const x = (i + 0.5) * d, [u, v] = F(x, path(x)); s += (u + v * dy(x)) * d; pts.push([x + d / 2, s]); } return pts; };
  const up = run(arch, slope), flatRun = run(() => 0, () => 0), W = up.at(-1)[1], area = (6 * h) / Math.PI;
  return {
    draw: [[
      { type: 'line', quiet: true, pts: curve(arch, 0, 3), color: C.amber, fill: 0.18, width: 1 }, ...arrows,
      { type: 'line', name: 'arch', pts: curve(arch, 0, 3), color: C.red, width: 3 }, { type: 'line', name: 'straight', pts: [[0, 0], [3, 0]], color: C.blue, width: 3 },
      { type: 'text', at: [0, 0], dx: -14, text: 'A' }, { type: 'text', at: [3, 0], dx: 14, text: 'B' },
    ], [{ type: 'line', name: 'arch', pts: up, color: C.red }, { type: 'line', name: 'straight', pts: flatRun, color: C.blue }]],
    read: [['Work along the arch', n(tidy(W))], ['Work along the straight path', n(tidy(flatRun.at(-1)[1]))], ['Area between them', n(tidy(Math.abs(area)))], ['Curl × area', n(tidy((field === 'whirl' ? 2 : 0) * Math.abs(area)))]],
  };
});
