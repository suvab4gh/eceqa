import { C } from './lib/colors.js';
import { curve } from './lib/flat.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

const SHAPES = {
  saddle: { f: (x, y) => 0.3 * (x * x - y * y) + 1.5, g: (x, y) => [0.6 * x, -0.6 * y], h: () => [0.6, 0, -0.6] },
  bowl: { f: (x, y) => 0.25 * (x * x + 2 * y * y) + 0.3, g: (x, y) => [0.5 * x, y], h: () => [0.5, 0, 1] },
  hill: {
    f: (x, y) => 3 * Math.exp(-(x * x + y * y) / 2), g: (x, y) => { const e = 3 * Math.exp(-(x * x + y * y) / 2); return [-x * e, -y * e]; },
    h: (x, y) => { const e = 3 * Math.exp(-(x * x + y * y) / 2); return [(x * x - 1) * e, x * y * e, (y * y - 1) * e]; },
  },
};
const R = 2, N = 60;

export default {
  controls: [
    { id: 'shape', label: 'Surface', value: 'hill', options: [['hill', 'Hill'], ['bowl', 'Bowl'], ['saddle', 'Saddle']] },
    { id: 'x', label: 'x', value: 1, min: -2, max: 2, step: 0.05 },
    { id: 'y', label: 'y', value: 0.6, min: -2, max: 2, step: 0.05 },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [5.5, 5.6, 7.6], at: [0, 0.8, 0], label: 'Tilted view' },
      top: { from: [0, 11, 0.01], label: 'From above' },
    });
    const g = gridSurface(N, N), sheet = s.mesh(g, '#ffffff', { side: THREE.DoubleSide, opacity: 0.85 });
    sheet.material.vertexColors = true;
    const K = 1.3, at = (x, y, z) => [x * K, z, -y * K], tangent = gridSurface(1, 1);
    s.mesh(tangent, C.amber, { opacity: 0.6, side: THREE.DoubleSide });
    const cutX = s.line(C.blue, 4), cutY = s.line(C.green, 4), up = s.line(C.red, 5), dot = s.mesh(new THREE.SphereGeometry(0.1, 16, 12), C.ink);
    s.label('x', 3, 0, 0, 'axis'); s.label('y', 0, 0, -3, 'axis');
    const slice = stage.plot({ title: 'The two cuts through the point', x: [-2, 2], y: [0, 3.2], xLabel: 'x, or y' });
    return {
      update({ shape, x, y }) {
        const { f, g: grad, h } = SHAPES[shape], z = f(x, y), [fx, fy] = grad(x, y), [a, b, c] = h(x, y), P = (u) => -R + (2 * R * u) / N;
        g.shape((i, j) => at(P(i), P(j), f(P(i), P(j))), (v) => blues(v[1] / 3));
        tangent.shape((i, j) => { const u = i - 0.5, v = j - 0.5; return at(x + 1.3 * u, y + 1.3 * v, z + 1.3 * (fx * u + fy * v) + 0.01); });
        cutX.set(curve((u) => f(u, y), -R, R, 60).map(([u, w]) => at(u, y, w + 0.02)));
        cutY.set(curve((u) => f(x, u), -R, R, 60).map(([u, w]) => at(x, u, w + 0.02)));
        const size = Math.hypot(fx, fy);
        up.set(size > 0.02 ? [at(x, y, 0.02), at(x + 0.6 * fx, y + 0.6 * fy, 0.02)] : []);
        dot.position.set(...at(x, y, z));
        slice.draw([{ type: 'line', name: 'moving in x', pts: curve((u) => f(u, y), -R, R), color: C.blue }, { type: 'line', name: 'moving in y', pts: curve((u) => f(x, u), -R, R), color: C.green }, { type: 'dots', pts: [[x, z], [y, z]], color: C.ink, r: 5 }]);
        let vol = 0;
        for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) vol += f(-2 + (i + 0.5) / 25, -2 + (j + 0.5) / 25) / 625;
        const n = stage.number, t = (v) => n(+v.toFixed(2) || 0), det = a * c - b * b;
        stage.read([['∂f/∂x', t(fx)], ['∂f/∂y', t(fy)], ['Steepest slope', t(size)], ['This point is', size > 0.02 ? 'on a slope' : det < 0 ? 'a saddle point' : a > 0 ? 'a minimum' : 'a maximum'], ['Volume under the sheet', t(vol)]]);
      },
    };
  },
};
