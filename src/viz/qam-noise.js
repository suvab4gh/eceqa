import { core, out } from '../core/index.js';
import { C } from './lib/colors.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

const R = 1.9, N = 110, SHOW = 1500, SEND = 200000;

function points(M) {
  if (M === 2) return [[-1, 0], [1, 0]];
  const L = Math.sqrt(M), a = Math.sqrt(3 / (2 * (M - 1))), v = Array.from({ length: L }, (_, i) => (2 * i - (L - 1)) * a);
  return v.flatMap((x) => v.map((y) => [x, y]));
}

export default {
  controls: [
    { id: 'm', label: 'Symbols to choose from', value: '16', options: [['2', 'BPSK (2)'], ['4', 'QPSK (4)'], ['16', '16-QAM'], ['64', '64-QAM']] },
    { id: 'snr', label: 'Signal to noise, Es/N₀', value: 16, min: 0, max: 30, step: 0.5, unit: 'dB' },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [3.4, 5.4, 7.6], at: [0, 0.1, 0], label: 'Tilted view' },
      top: { from: [0, 9, 0.01], label: 'What the receiver sees' },
    });
    const K = 1.5, g = gridSurface(N, N), sheet = s.mesh(g, '#ffffff', { side: THREE.DoubleSide });
    sheet.material.vertexColors = true;
    const ball = new THREE.SphereGeometry(0.022, 6, 4), good = s.many(ball, C.ink, SHOW), bad = s.many(ball, C.red, SHOW);
    s.label('in phase (I)', 3.3, 0, 0, 'axis'); s.label('quadrature (Q)', 0, 0, -3.4, 'axis');
    s.label('higher: more likely to land here', 0, -0.1, 3.4);

    const scatter = stage.plot({ title: 'Received points and decision lines', x: [-1.7, 1.7], y: [-1.7, 1.7], square: true, hover: false, xLabel: 'I' });
    const curve = stage.plot({ title: 'Symbol error rate', x: [0, 30], y: [1e-6, 1], ylog: true, xLabel: 'Es/N₀ (dB)', yLabel: 'error rate' });

    return {
      update({ m, snr }) {
        const M = +m, lin = 10 ** (snr / 10), pts = points(M), v2 = 1 / lin; // 2 sigma^2 = N0
        const density = (x, y) => { let d = 0; for (const [a, b] of pts) d += Math.exp(-((x - a) ** 2 + (y - b) ** 2) / v2); return d; };
        const height = (x, y) => 1.4 * Math.min(density(x, y), 1.2);
        g.shape((i, j) => {
          const x = -R + (2 * R * i) / N, y = -R + (2 * R * j) / N;
          return [x * K, height(x, y), -y * K];
        }, (v) => blues(v[1] / 1.4));

        const wrong = core.ser_simulate(M, lin, SEND, SHOW, 20270207), b = out(3 * SHOW), ok = [], ko = [];
        for (let i = 0; i < SHOW; i++) {
          const [x, y, e] = b.slice(3 * i, 3 * i + 3), inside = Math.abs(x) < R && Math.abs(y) < R;
          (e ? ko : ok).push([x, y]);
          const h = inside ? height(x, y) + 0.02 : 0;
          good.put(i, x * K, h, -y * K, inside && !e ? 1 : 1e-4);
          bad.put(i, x * K, h, -y * K, inside && e ? 2 : 1e-4);
        }
        good.done(); bad.done();

        const lines = [], cuts = M === 2 ? [0] : [...new Set(pts.map((q) => q[0]))].sort((a, c) => a - c).slice(1).map((x) => x - Math.sqrt(3 / (2 * (M - 1))));
        for (const c of cuts) { lines.push([c, -3], [c, 3], null); if (M > 2) lines.push([-3, c], [3, c], null); }
        scatter.draw([
          { type: 'line', pts: lines, color: C.muted, width: 1 },
          { type: 'dots', name: 'right', pts: ok, color: C.axis, r: 1.3 },
          { type: 'dots', name: 'wrong', pts: ko, color: C.red, r: 2 },
          { type: 'dots', name: 'sent', pts, color: C.blue, r: M === 64 ? 3.5 : 5 },
        ]);

        const theory = core.ser_theory(M, lin), measured = wrong / SEND, curves = [];
        for (const k of [2, 4, 16, 64]) {
          const line = [];
          for (let d = 0; d <= 30; d += 0.25) { const e = core.ser_theory(k, 10 ** (d / 10)); line.push(e > 1e-9 ? [d, e] : null); }
          curves.push({ type: 'line', quiet: k !== M, pts: line, color: k === M ? C.blue : C.pale, width: k === M ? 3 : 2 });
          const at = line.findIndex((q) => !q || q[1] < 2e-5);
          if (at > 0) curves.push({ type: 'text', at: line[at - 1], dx: 4, align: 'left', text: String(k) });
        }
        curve.draw([...curves, measured > 0 && { type: 'dots', pts: [[snr, measured]], color: C.red, r: 6 }]);

        const n = stage.number, bit = Math.log2(M);
        stage.read([
          ['Bits per symbol', String(bit)],
          ['Energy per bit, Eb/N₀', `${n(+(snr - 10 * Math.log10(bit)).toFixed(1))} dB`],
          ['Error rate, theory', n(+theory.toPrecision(3))],
          ['Error rate, 200,000 sent', wrong ? n(+measured.toPrecision(3)) : 'no errors seen'],
        ]);
      },
    };
  },
};
