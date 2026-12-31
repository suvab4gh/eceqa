import { core } from '../core/index.js';
import { C } from './lib/colors.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

const VDD = 5, VTH = 1, KN = 1e-3, LAMBDA = 0.02;
const N = 48;

export default {
  controls: [
    { id: 'vb', label: 'Bias at the gate', value: 1.8, min: 0.6, max: 3, step: 0.01, unit: 'V' },
    { id: 'amp', label: 'Input signal, peak', value: 0.05, min: 0, max: 0.5, step: 0.01, unit: 'V' },
    { id: 'rd', label: 'Load resistor', value: 7, min: 1, max: 20, step: 0.5, unit: 'kΩ' },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [-6.5, 5, 8], at: [0, 0.9, 0], label: 'Whole surface' },
      load: { from: [9, 3.2, 3], at: [0, 0.9, 0], label: 'Along the load line' },
    });
    // Axes: gate voltage 0..3 -> x, output voltage 0..5 -> -z, current -> y.
    const X = (v) => (v - 1.5) * 2, Z = (v) => (2.5 - v) * 1.1, TOP = 2.2; // mA at the top
    const Y = (i) => Math.min(i, TOP) * 1.25;
    const surface = gridSurface(N, N);
    const sheet = s.mesh(surface, '#ffffff', { opacity: 0.72, side: THREE.DoubleSide });
    sheet.material.vertexColors = true;
    surface.shape((i, j) => {
      const g = (3 * i) / N, d = (VDD * j) / N;
      return [X(g), Y(1000 * core.mos_id(g, d, VTH, KN, LAMBDA)), Z(d)];
    }, (v) => blues(v[1] / 2.9));
    const wall = gridSurface(1, 1), plane = s.mesh(wall, C.amber, { opacity: 0.45, side: THREE.DoubleSide });
    const cut = s.line(C.ink, 4), swing = s.line(C.red, 8);
    const ball = s.mesh(new THREE.SphereGeometry(0.12, 20, 14), C.red);
    for (const [a, b] of [[[-3, 0, 2.75], [3, 0, 2.75]], [[-3, 0, 2.75], [-3, 0, -2.75]], [[-3, 0, -2.75], [-3, 2.75, -2.75]]]) s.line(C.axis, 1.5).set([a, b]);
    s.label('gate voltage', 0, -0.35, 3, 'axis'); s.label('output voltage', -3.7, -0.1, 0, 'axis'); s.label('current', -3.1, 3, -2.75, 'axis');
    s.label('load resistor’s plane', 3.1, 2.4, 1.6);

    const vtc = stage.plot({ title: 'Output against input', x: [0, 3], y: [0, 5], xLabel: 'gate voltage (V)', yLabel: 'output (V)' });
    const wave = stage.plot({ title: 'Change from bias, two cycles', x: [0, 2], y: [-1, 1], xLabel: 'time (cycles)', yLabel: 'volts' });
    const vo = (v, rd) => core.cs_vout(v, VDD, rd * 1000, VTH, KN, LAMBDA);

    return {
      update({ vb, amp, rd }) {
        const Imax = VDD / rd; // mA through the resistor when the output is at 0 V
        const vCut = Math.max(0, VDD - TOP * rd);
        wall.shape((i, j) => { const v = j ? VDD : vCut; return [X(i * 3), Y((VDD - v) / rd), Z(v)]; });
        const pts = [], line = [], hot = [];
        for (let i = 0; i <= 150; i++) {
          const g = (3 * i) / 150, v = vo(g, rd);
          pts.push([g, v]);
          line.push([X(g), Y((VDD - v) / rd) + 0.02, Z(v)]);
        }
        for (let i = 0; i <= 40; i++) { const g = vb - amp + (2 * amp * i) / 40, v = vo(g, rd); hot.push([X(g), Y((VDD - v) / rd) + 0.03, Z(v)]); }
        cut.set(line);
        swing.set(amp > 0 ? hot : []);

        const q = vo(vb, rd), I = (VDD - q) / rd, vov = vb - VTH;
        const sat = vov > 0 && q >= vov, gm = 1000 * core.mos_gm(vb, q, VTH, KN, LAMBDA); // mA/V
        const ro = sat ? 1 / (LAMBDA * (KN / 2) * vov * vov * 1000) : Infinity; // kohm
        const gain = sat ? -gm / (1 / rd + 1 / ro) : (vo(vb + 1e-4, rd) - vo(vb - 1e-4, rd)) / 2e-4;
        const hi = vo(vb - amp, rd) - q, lo = q - vo(vb + amp, rd);
        const inp = [], outp = [];
        for (let i = 0; i <= 200; i++) { const t = i / 100, v = amp * Math.sin(2 * Math.PI * t); inp.push([t, v]); outp.push([t, vo(vb + v, rd) - q]); }
        const m = Math.max(0.2, hi, lo) * 1.15;
        vtc.draw([
          { type: 'band', x: [vb - amp, vb + amp], color: C.blue },
          { type: 'line', pts, color: C.red },
          { type: 'line', pts: [[vb - 0.6, q - gain * 0.6], [vb + 0.6, q + gain * 0.6]], color: C.muted, dash: [6, 4], width: 1.5 },
          { type: 'dots', pts: [[vb, q]], color: C.ink, r: 6 },
        ]);
        wave.draw([{ type: 'line', name: 'input', pts: inp, color: C.blue }, { type: 'line', name: 'output', pts: outp, color: C.red }], { y: [-m, m] });
        const uneven = hi + lo > 0 ? Math.abs(hi - lo) / (hi + lo) : 0;
        stage.read([
          ['Region at bias', vov <= 0 ? 'off' : sat ? 'saturation' : 'linear (triode)'],
          ['Bias current', `${I.toFixed(2)} mA`],
          ['Small-signal gain', stage.number(+gain.toFixed(1) || 0)],
          ['Gain you actually get', amp ? stage.number(+(-(hi + lo) / (2 * amp)).toFixed(1) || 0) : 'no signal'],
          ['Top and bottom halves differ by', `${(100 * uneven).toFixed(0)}%`],
        ]);
      },
      tick(t, { vb, amp, rd }) {
        const g = vb + amp * Math.sin(2.4 * t), v = vo(g, rd);
        ball.position.set(X(g), Y((VDD - v) / rd) + 0.03, Z(v));
      },
    };
  },
};
