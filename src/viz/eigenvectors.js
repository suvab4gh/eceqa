import { core, out } from '../core/index.js';
import { C } from './lib/colors.js';

const deg = (x, y) => ((Math.atan2(y, x) * 180) / Math.PI + 360) % 180;

export default {
  controls: [
    { id: 'a', label: 'a (row 1, col 1)', value: 2, min: -3, max: 3, step: 0.1 },
    { id: 'b', label: 'b (row 1, col 2)', value: 1, min: -3, max: 3, step: 0.1 },
    { id: 'c', label: 'c (row 2, col 1)', value: 1, min: -3, max: 3, step: 0.1 },
    { id: 'd', label: 'd (row 2, col 2)', value: 2, min: -3, max: 3, step: 0.1 },
    { id: 't', label: 'Apply the matrix', value: 1, min: 0, max: 1, step: 0.01 },
    { id: 'dir', label: 'Direction of v', value: 15, min: 0, max: 180, step: 1, unit: '°' },
  ],

  create(stage) {
    const plane = stage.big({
      x: [-5, 5], y: [-5, 5], square: true, hover: false,
      drag: (x, y) => stage.user({ dir: Math.round(deg(x, y)) }),
    });
    const turn = stage.plot({
      title: 'How far A turns v, for every direction of v', x: [0, 180], y: [-180, 180],
      xTicks: [0, 45, 90, 135, 180], yTicks: [-180, -90, 0, 90, 180],
      xLabel: 'direction of v (degrees)', yLabel: 'turn (degrees)',
    });

    return {
      update({ a, b, c, d, t, dir }) {
        const count = core.eig2(a, b, c, d);
        const [r1, i1, r2, , v1x, v1y, v2x, v2y] = out(8);
        const m = [1 + t * (a - 1), t * b, t * c, 1 + t * (d - 1)];
        const go = (x, y) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];

        const grid = [];
        for (let k = -8; k <= 8; k++) grid.push(go(k, -8), go(k, 8), null, go(-8, k), go(8, k), null);
        const circle = Array.from({ length: 97 }, (_, i) => go(Math.cos((i * Math.PI) / 48), Math.sin((i * Math.PI) / 48)));

        const own = [];
        const add = (x, y, l, name) => {
          const s = y < 0 ? 1 : -1; // the lower half, away from the arrows
          own.push(
            { type: 'line', color: C.amber, width: 2.5, pts: [[-9 * x, -9 * y], [9 * x, 9 * y]] },
            { type: 'text', at: [s * 4.6 * x, s * 4.6 * y], dx: 14, align: 'left', text: `${name} = ${stage.number(+l.toFixed(3))}` },
          );
        };
        if (count > 0) add(v1x, v1y, r1, 'λ₁');
        if (count > 1) add(v2x, v2y, r2, 'λ₂');

        const q = (dir * Math.PI) / 180, v = [1.6 * Math.cos(q), 1.6 * Math.sin(q)];
        const w = go(...v), same = Math.hypot(w[0] - v[0], w[1] - v[1]) < 0.3;
        plane.draw([
          { type: 'line', pts: grid, color: C.pale, width: 1 },
          ...own,
          { type: 'line', pts: circle, color: C.green },
          { type: 'arrow', from: [0, 0], to: w, color: C.red, label: same ? 'Av = v' : 'Av' },
          { type: 'arrow', from: [0, 0], to: v, color: C.blue, label: same ? '' : 'v' },
        ]);

        const angle = (k) => {
          const x = Math.cos((k * Math.PI) / 180), y = Math.sin((k * Math.PI) / 180), X = a * x + b * y, Y = c * x + d * y;
          return (Math.atan2(x * Y - y * X, x * X + y * Y) * 180) / Math.PI;
        };
        const curve = [];
        for (let k = 0; k <= 180; k++) {
          const s = angle(k);
          if (curve.at(-1) && Math.abs(s - curve.at(-1)[1]) > 200) curve.push(null);
          curve.push([k, s]);
        }
        const still = [];
        if (count > 0) still.push([deg(v1x, v1y), r1 < 0 ? 180 : 0]);
        if (count > 1) still.push([deg(v2x, v2y), r2 < 0 ? 180 : 0]);
        turn.draw([
          { type: 'line', pts: curve, color: C.red },
          { type: 'dots', pts: still, color: C.amber, r: 6 },
          { type: 'dots', pts: [[dir, angle(dir)]], color: C.blue, r: 5 },
        ]);

        const f = (x) => stage.number(+x.toFixed(3) || 0);
        const everywhere = count === 2 && Math.abs(r1 - r2) < 1e-6;
        stage.read([
          ['Eigenvalues', !count ? `${f(r1)} ± j${f(i1)}` : Math.abs(r1 - r2) < 1e-6 ? `${f(r1)}, twice` : `${f(r1)} and ${f(r2)}`],
          ['Directions that hold', everywhere ? 'every direction' : ['none that are real', 'only one', 'two'][count]],
          ['Determinant', f(a * d - b * c)],
          ['A turns v by', `${stage.number(Math.round(angle(dir)) || 0)}°`],
        ]);
      },
    };
  },
};
