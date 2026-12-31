import { C } from './lib/colors.js';
import { curve } from './lib/flat.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

const R = 3, N = 70;
let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pairs = Array.from({ length: 400 }, () => { const r = Math.sqrt(-2 * Math.log(rand() || 0.5)), t = 2 * Math.PI * rand(); return [r * Math.cos(t), r * Math.sin(t)]; });

export default {
  controls: [
    { id: 'r', label: 'Correlation ρ', value: 0.7, min: -0.95, max: 0.95, step: 0.05 },
    { id: 'x', label: 'You learn that X equals', value: 1, min: -2.5, max: 2.5, step: 0.1 },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [5.6, 5.4, 9], at: [0, 0.5, 0], label: 'Tilted view' },
      top: { from: [0, 9.5, 0.01], label: 'From above' },
    });
    const g = gridSurface(N, N), sheet = s.mesh(g, '#ffffff', { side: THREE.DoubleSide, opacity: 0.88 }), cut = s.line(C.red, 5), wall = gridSurface(N, 1);
    sheet.material.vertexColors = true;
    s.mesh(wall, C.red, { opacity: 0.25, side: THREE.DoubleSide });
    s.label('X', 3.3, 0, 0, 'axis'); s.label('Y', 0, 0, -3.3, 'axis');
    const cond = stage.plot({ title: 'Y, before and after you learn X', x: [-3, 3], y: [0, 1.4], xLabel: 'Y' });
    const cloud = stage.plot({ title: '400 pairs and the best line', x: [-3, 3], y: [-3, 3], square: true, hover: false, xLabel: 'X' });
    return {
      update({ r, x }) {
        const v = 1 - r * r, joint = (a, b) => Math.exp(-(a * a - 2 * r * a * b + b * b) / (2 * v)) / (2 * Math.PI * Math.sqrt(v)), normal = (u, m, w) => Math.exp(-((u - m) ** 2) / (2 * w)) / Math.sqrt(2 * Math.PI * w);
        const K = 8, P = (i) => -R + (2 * R * i) / N, top = joint(0, 0);
        g.shape((i, j) => [P(i), K * joint(P(i), P(j)), -P(j)], (q) => blues(q[1] / (K * top)));
        cut.set(curve((u) => joint(x, u), -R, R, 80).map(([u, h]) => [x, K * h + 0.02, -u]));
        wall.shape((i, j) => [x, j ? K * joint(x, P(i)) : 0, -P(i)]);
        cond.draw([{ type: 'line', name: 'before', pts: curve((u) => normal(u, 0, 1), -3, 3), color: C.blue }, { type: 'line', name: 'after', pts: curve((u) => normal(u, r * x, v), -3, 3), color: C.red }]);
        cloud.draw([{ type: 'dots', pts: pairs.map(([a, b]) => [a, r * a + Math.sqrt(v) * b]), color: C.axis, r: 1.6 }, { type: 'line', pts: [[-3, -3 * r], [3, 3 * r]], color: C.red }, { type: 'dots', pts: [[x, r * x]], color: C.ink, r: 6 }]);
        const f = (u) => stage.number(+u.toFixed(3) || 0);
        stage.read([['Best guess for Y', f(r * x)], ['Spread of Y before', '1'], ['Spread of Y after', f(Math.sqrt(v))], ['Variance explained, ρ²', `${(100 * r * r).toFixed(0)}%`]]);
      },
    };
  },
};
