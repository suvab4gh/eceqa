import { core, out } from '../core/index.js';
import { C } from './lib/colors.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

const S0 = -6, S1 = 1.5, W = 6, TOP = 3, NS = 90, NW = 120;

export default {
  controls: [
    { id: 'sys', label: 'System', value: 'second', options: [['second', 'Second order'], ['loop', 'Three poles with feedback']] },
    { id: 'zeta', label: 'Damping ratio ζ', value: 0.3, min: -0.2, max: 2, step: 0.01, when: (p) => p.sys === 'second' },
    { id: 'wn', label: 'Natural frequency ωₙ', value: 3, min: 0.5, max: 5, step: 0.05, unit: 'rad/s', when: (p) => p.sys === 'second' },
    { id: 'k', label: 'Loop gain K', value: 10, min: 0.5, max: 100, step: 0.5, when: (p) => p.sys === 'loop' },
    { id: 'cut', label: 'Cut the surface along the jω axis', value: true },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [8.8, 6.8, 8.4], at: [0, 1.1, 0], label: 'Surface' },
      cut: { from: [12, 1.4, 0.01], at: [0, 1, 0], label: 'Face on to the cut' },
      top: { from: [0.01, 12.5, 0.01], at: [0, 0, 0], label: 'From above' },
    });
    const X = (sg) => (sg + 2) * 0.95, Z = (w) => -w * 0.55;
    const g = gridSurface(NS, NW), sheet = s.mesh(g, '#ffffff', { side: THREE.DoubleSide });
    sheet.material.vertexColors = true;
    const edge = s.line(C.red, 5), axis = s.line(C.ink, 1.5), real = s.line(C.ink, 1.5);
    axis.set([[X(0), 0, Z(-W)], [X(0), 0, Z(W)]]);
    real.set([[X(S0), 0, 0], [X(S1), 0, 0]]);
    s.label('jω', X(0), 0.15, Z(W) - 0.3, 'axis'); s.label('σ', X(S1) + 0.3, 0.1, 0, 'axis');
    const flags = Array.from({ length: 3 }, () => ({ stick: s.line(C.amber, 4), name: s.label('pole', 0, 0, 0) }));

    const map = stage.plot({
      title: 'Poles. Drag one (second order)', x: [-6.5, 2], y: [-5, 5], square: true, hover: false, xLabel: 'σ',
      drag(re, im) {
        if (now.sys !== 'second') return;
        const wn = Math.max(0.5, Math.min(5, Math.hypot(re, im)));
        stage.user({ wn: +wn.toFixed(2), zeta: +Math.max(-0.2, Math.min(1, -re / Math.hypot(re, im))).toFixed(2) });
      },
    });
    const step = stage.plot({ title: 'Step response', x: [0, 10], y: [0, 2], xLabel: 'time (s)', yLabel: 'output' });
    const bode = stage.plot({ title: 'Gain along the jω axis', x: [0.1, 100], y: [-60, 20], xlog: true, xLabel: 'ω (rad/s)', yLabel: 'gain (dB)' });
    let now = {};

    return {
      update(p) {
        now = p;
        const second = p.sys === 'second', w2 = p.wn * p.wn, order = second ? 2 : 3;
        if (second) core.tf_set(2, w2, w2, 2 * p.zeta * p.wn, 0, 0);
        else core.tf_set(3, p.k, 6 + p.k, 11, 6, 0); // K / ((s+1)(s+2)(s+3) + K)

        const right = p.cut ? 0 : S1;
        g.shape((i, j) => {
          const sg = S0 + ((right - S0) * i) / NS, w = -W + (2 * W * j) / NW;
          return [X(sg), Math.min(core.tf_mag(sg, w), TOP), Z(w)];
        }, (v) => blues(v[1] / TOP));
        const rim = [], gain = [];
        for (let j = 0; j <= 240; j++) { const w = -W + (2 * W * j) / 240; rim.push([X(0) + 0.01, Math.min(core.tf_mag(0, w), TOP) + 0.01, Z(w)]); }
        edge.set(rim);
        for (let e = -1; e <= 2.001; e += 0.02) gain.push([10 ** e, 20 * Math.log10(core.tf_mag(0, 10 ** e))]);
        bode.draw([{ type: 'line', pts: gain, color: C.red }]);

        core.tf_poles();
        const f = out(2 * order), poles = Array.from({ length: order }, (_, i) => [f[2 * i], Math.abs(f[2 * i + 1]) < 1e-6 ? 0 : f[2 * i + 1]]);
        flags.forEach(({ stick, name }, i) => {
          const q = poles[i], seen = q && q[0] >= S0 && q[0] <= S1 && Math.abs(q[1]) <= W;
          stick.set(seen ? [[X(q[0]), 0, Z(q[1])], [X(q[0]), TOP + 0.35, Z(q[1])]] : []);
          name.visible = !!seen;
          if (seen) name.position.set(X(q[0]), TOP + 0.55, Z(q[1]));
        });

        const track = [];
        if (!second) for (let k = 0.5; k <= 100; k += 1) {
          core.tf_set(3, k, 6 + k, 11, 6, 0); core.tf_poles();
          const r = out(6); track.push([r[0], r[1]], [r[2], r[3]], [r[4], r[5]]);
        }
        map.draw([
          { type: 'band', x: [0, 20], color: C.red, alpha: 0.08, label: '' },
          track.length && { type: 'dots', pts: track, color: C.pale, r: 1.6 },
          { type: 'cross', pts: poles, color: C.amber },
        ]);

        // Read everything off the slowest pole.
        if (second) core.tf_set(2, w2, w2, 2 * p.zeta * p.wn, 0, 0); else core.tf_set(3, p.k, 6 + p.k, 11, 6, 0);
        const worst = Math.max(...poles.map((q) => q[0])), T = Math.min(20, Math.max(4, worst < 0 ? 6 / -worst : 10)), M = 400;
        core.tf_step(T / M, M + 1);
        const y = out(M + 1), pts = y.map((v, i) => [(i * T) / M, v]), last = second ? 1 : p.k / (6 + p.k), peak = Math.max(...y);
        step.draw([{ type: 'mark', y: last, label: worst < 0 ? 'final value' : '' }, { type: 'line', pts, color: C.red }], { x: [0, T], y: worst < -1e-6 ? [0, Math.max(1.1, peak * 1.1)] : [-3, 4] });

        const n = stage.number, pair = poles.find((q) => q[1] > 1e-6);
        stage.read([
          ['Poles', poles.filter((q) => q[1] >= -1e-6).sort((a, b) => a[0] - b[0]).map((q) => (q[1] > 1e-6 ? `${n(+q[0].toFixed(2) || 0)} ± j${n(+q[1].toFixed(2))}` : n(+q[0].toFixed(2)))).join(' and ')],
          ['Stable?', worst < -1e-6 ? 'yes' : worst < 1e-6 ? 'on the edge: rings for ever' : 'no: output grows'],
          ['Overshoot', worst >= -1e-6 ? 'not defined' : pair ? `${Math.max(0, (100 * (peak - last)) / last).toFixed(1)}%` : 'none'],
          ['Settles to 2% in about', worst < -1e-6 ? `${(4 / -worst).toFixed(2)} s` : 'never'],
        ]);
      },
    };
  },
};
