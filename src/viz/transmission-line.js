import { core, out } from '../core/index.js';
import { C } from './lib/colors.js';
import { scene3d, THREE } from './lib/scene3d.js';

const Z0 = 50, SPAN = 1.5, N = 160; // the line drawn is 1.5 wavelengths long

export default {
  controls: [
    { id: 'r', label: 'Load resistance', value: 150, min: 0, max: 300, step: 1, unit: 'Ω' },
    { id: 'x', label: 'Load reactance', value: 0, min: -200, max: 200, step: 1, unit: 'Ω' },
    { id: 'd', label: 'Distance from the load', value: 0, min: 0, max: 0.5, step: 0.005, unit: 'λ' },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [-2.4, 5, 10.4], at: [-0.35, 0.1, 0], label: 'All three waves' },
      side: { from: [0, 0.6, 11], at: [0, 0.2, 0], label: 'From the side' },
    });
    const X = (d) => 3.6 - (d / SPAN) * 7.2; // the load is on the right
    const lanes = { sum: 1.3, out: -0.4, back: -1.7 };
    const sum = s.line(C.ink, 5), out1 = s.line(C.blue, 3), back = s.line(C.red, 3), hi = s.line(C.amber, 2), lo = s.line(C.amber, 2);
    for (const z of Object.values(lanes)) s.line(C.pale, 1.5).set([[X(SPAN), 0, z], [X(0), 0, z]]);
    s.label('total', X(SPAN) - 0.4, 0, lanes.sum); s.label('incident', X(SPAN) - 0.5, 0, lanes.out); s.label('reflected', X(SPAN) - 0.6, 0, lanes.back);
    const load = s.mesh(new THREE.BoxGeometry(0.25, 1, 3.6), C.axis); load.position.set(X(0) + 0.13, 0, -0.2);
    s.label('load', X(0) + 0.15, 0.8, -0.2);
    const probe = s.line(C.green, 3), tag = s.label('you', 0, 0, lanes.sum);

    // Smith chart: every impedance r + jx, folded into one disc.
    const circle = (cx, cy, r) => Array.from({ length: 145 }, (_, i) => [cx + r * Math.cos((i * Math.PI) / 72), cy + r * Math.sin((i * Math.PI) / 72)]);
    const paper = [];
    for (const r of [0.2, 0.5, 1, 2, 5]) paper.push(...circle(r / (r + 1), 0, 1 / (r + 1)), null);
    for (const x of [0.2, 0.5, 1, 2, 5]) for (const k of [1, -1]) paper.push(...circle(1, k / x, 1 / x).map((q) => (Math.hypot(...q) <= 1.0001 ? q : null)), null);
    paper.push([-1, 0], [1, 0]);
    const smith = stage.plot({
      title: 'Smith chart. Drag the load', x: [-1.08, 1.08], y: [-1.08, 1.08], square: true, axes: false, hover: false,
      drag(a, b) {
        const k = Math.min(1, 0.995 / Math.hypot(a, b)), gr = a * k, gi = b * k, q = (1 - gr) ** 2 + gi * gi;
        const r = (Z0 * (1 - gr * gr - gi * gi)) / q, x = (Z0 * 2 * gi) / q;
        stage.user({ r: Math.round(Math.min(300, Math.max(0, r))), x: Math.round(Math.max(-200, Math.min(200, x))) });
      },
    });
    const env = stage.plot({ title: 'Voltage along the line, peak', x: [0, 1], y: [0, 2.1], xLabel: 'distance from the load (wavelengths)', yLabel: '|V| ÷ incident' });
    let gr = 0, gi = 0;
    const size = (d) => { const a = 4 * Math.PI * d; return Math.hypot(1 + gr * Math.cos(a) + gi * Math.sin(a), gi * Math.cos(a) - gr * Math.sin(a)); };

    return {
      update({ r, x, d }) {
        core.line(r, x, Z0, 2 * Math.PI * d);
        let zr, zx;
        [gr, gi, zr, zx] = out(4);
        const mag = Math.hypot(gr, gi), a = 4 * Math.PI * d, here = [gr * Math.cos(a) + gi * Math.sin(a), gi * Math.cos(a) - gr * Math.sin(a)];
        const path = [];
        for (let i = 0; i <= 60; i++) { const b = (a * i) / 60; path.push([gr * Math.cos(b) + gi * Math.sin(b), gi * Math.cos(b) - gr * Math.sin(b)]); }
        smith.draw([
          { type: 'line', pts: paper, color: C.pale, width: 1 },
          { type: 'line', pts: circle(0, 0, 1), color: C.axis, width: 1.5 },
          { type: 'line', pts: circle(0, 0, mag), color: C.amber, dash: [6, 4], width: 1.5 },
          d > 0 && { type: 'line', pts: path, color: C.green, width: 3 },
          { type: 'dots', name: 'load', pts: [[gr, gi]], color: C.red, r: 7 },
          { type: 'dots', name: 'you', pts: [here], color: C.green, r: 6 },
        ]);
        const pts = [], top = [], low = [];
        for (let i = 0; i <= 200; i++) pts.push([i / 200, size(i / 200)]);
        for (let i = 0; i <= N; i++) { const q = (SPAN * i) / N; top.push([X(q), size(q) * 0.6, lanes.sum]); low.push([X(q), -size(q) * 0.6, lanes.sum]); }
        hi.set(top); lo.set(low);
        env.draw([
          { type: 'mark', y: 1 + mag, label: 'largest' }, mag > 0.03 && { type: 'mark', y: 1 - mag, label: 'smallest' },
          { type: 'line', pts, color: C.amber }, { type: 'dots', pts: [[d, size(d)]], color: C.green, r: 6 },
        ]);
        probe.set([[X(d), -1.4, lanes.sum], [X(d), 1.4, lanes.sum]]);
        tag.position.set(X(d), 1.6, lanes.sum);
        const n = stage.number, big = Math.abs(zr) > 1e5 || Math.abs(zx) > 1e5;
        const z = `${n(+zr.toFixed(1) || 0)} ${zx < 0 ? '−' : '+'} j${n(+Math.abs(zx).toFixed(1))} Ω`;
        stage.read([
          ['Reflection |Γ|', mag.toFixed(3)],
          ['VSWR', mag > 0.999 ? 'infinite' : ((1 + mag) / (1 - mag)).toFixed(2)],
          ['Power into the load', `${(100 * (1 - mag * mag)).toFixed(1)}%`],
          ['Impedance seen from here', big ? 'open circuit' : z],
        ]);
      },
      tick(t) {
        const w = 2.6 * t, A = [], B = [], S = [];
        for (let i = 0; i <= N; i++) {
          const d = (SPAN * i) / N, b = 2 * Math.PI * d;
          const f = Math.cos(w + b), g = gr * Math.cos(w - b) - gi * Math.sin(w - b);
          A.push([X(d), 0.6 * f, lanes.out]); B.push([X(d), 0.6 * g, lanes.back]); S.push([X(d), 0.6 * (f + g), lanes.sum]);
        }
        out1.set(A); back.set(B); sum.set(S);
      },
    };
  },
};
