import { C } from './lib/colors.js';
import { curve } from './lib/flat.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

const NX = 60, NT = 90;
const coef = (n) => (n % 2 ? ((n % 4 === 1 ? 1 : -1) * 8) / (Math.PI * n) ** 2 : 0); // a triangle, pulled up in the middle

export default {
  controls: [
    { id: 'eq', label: 'Equation', value: 'wave', options: [['wave', 'Wave: a plucked string'], ['heat', 'Heat: a warm rod']] },
    { id: 't', label: 'Time', value: 0, min: 0, max: 2, step: 0.01 },
    { id: 'n', label: 'Highest mode used', value: 15, min: 1, max: 31, step: 2, jump: true },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [-6, 4.6, 7.8], at: [0, 0, 0], label: 'Place and time' },
      now: { from: [0, 0.6, 9], at: [0, 0, 0], label: 'Place only' },
    });
    const g = gridSurface(NX, NT), sheet = s.mesh(g, '#ffffff', { side: THREE.DoubleSide, opacity: 0.9 }), now = s.line(C.red, 6);
    sheet.material.vertexColors = true;
    const X = (x) => (x - 0.5) * 5, Z = (t) => 2.6 - t * 2.6;
    s.label('place x', 0, -1.1, 3.1, 'axis'); s.label('time t', -3.2, 0, 0, 'axis');
    const shape = stage.plot({ title: 'Shape at this moment', x: [0, 1], y: [-1.1, 1.1], xLabel: 'place x' });
    const modes = stage.plot({ title: 'How much of each mode is left', x: [0, 12], y: [-0.9, 0.9], xLabel: 'mode n', hover: false });
    return {
      update({ eq, t, n }) {
        const N = Math.round(n), T = (k, u) => (eq === 'wave' ? Math.cos(k * Math.PI * u) : Math.exp(-((k * Math.PI) ** 2) * u * 0.25)), u = (x, w) => { let v = 0; for (let k = 1; k <= N; k += 2) v += coef(k) * T(k, w) * Math.sin(k * Math.PI * x); return v; };
        g.shape((i, j) => { const x = i / NX, w = (2 * j) / NT; return [X(x), 1.3 * u(x, w), Z(w)]; }, (v) => blues(0.5 + v[1] / 2.6));
        now.set(curve((x) => u(x, t), 0, 1, 80).map(([x, v]) => [X(x), 1.3 * v + 0.02, Z(t)]));
        shape.draw([{ type: 'line', pts: curve((x) => u(x, 0), 0, 1), color: C.pale, quiet: true }, { type: 'line', pts: curve((x) => u(x, t), 0, 1), color: C.red, width: 3 }]);
        modes.draw([{ type: 'stem', pts: Array.from({ length: Math.min(N, 11) }, (_, k) => [k + 1, coef(k + 1) * T(k + 1, t)]).filter((q) => q[0] % 2), color: C.amber }]);
        const f = (v) => stage.number(+v.toFixed(3) || 0);
        stage.read([['Height in the middle', f(u(0.5, t))], ['Mode 1 is at', `${f(100 * T(1, t))}%`], ['Mode 3 is at', `${f(100 * T(3, t))}%`]]);
      },
    };
  },
};
