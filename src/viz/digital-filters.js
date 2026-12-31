import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

/** Coefficients of H(z) = B(1/z) / A(1/z). */
export function design(kind, wc, m, r) {
  if (kind === 'fir') {
    const b = Array.from({ length: m + 1 }, (_, n) => { const k = n - m / 2; return (k ? Math.sin(wc * k) / (Math.PI * k) : wc / Math.PI) * (0.54 - 0.46 * Math.cos((2 * Math.PI * n) / m)); }), s = b.reduce((a, v) => a + v, 0);
    return { b: b.map((v) => v / s), a: [1] };
  }
  if (kind === 'iir') { // second-order Butterworth through the bilinear transform
    const K = Math.tan(wc / 2), g = 1 / (1 + Math.SQRT2 * K + K * K);
    return { b: [K * K * g, 2 * K * K * g, K * K * g], a: [1, 2 * (K * K - 1) * g, (1 - Math.SQRT2 * K + K * K) * g] };
  }
  return { b: [(1 - r * r) / 2, 0, -(1 - r * r) / 2], a: [1, -2 * r * Math.cos(wc), r * r] };
}
const at = (c, x, y) => { // c0 + c1/z + c2/z² + ...
  const m = x * x + y * y, u = x / m, v = -y / m;
  let re = 0, im = 0;
  for (let k = c.length - 1; k >= 0; k--) [re, im] = [re * u - im * v + c[k], re * v + im * u];
  return [re, im];
};
export const gain = ({ a, b }, x, y) => Math.hypot(...at(b, x, y)) / Math.max(1e-9, Math.hypot(...at(a, x, y)));

export default {
  controls: [
    { id: 'kind', label: 'Filter', value: 'poles', options: [['poles', 'Two poles'], ['fir', 'FIR, windowed sinc'], ['iir', 'IIR, Butterworth']] },
    { id: 'wc', label: 'Angle of the pole, or cut-off', value: 60, min: 10, max: 170, step: 1, unit: '°' },
    { id: 'r', label: 'Distance of the poles from the centre', value: 0.9, min: 0, max: 1.1, step: 0.01, when: (p) => p.kind === 'poles' },
    { id: 'm', label: 'FIR order M', value: 20, min: 2, max: 60, step: 2, jump: true, when: (p) => p.kind === 'fir' },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [-4.2, 5, 6.4], at: [0, 0.5, 0], label: 'Tilted view' },
      top: { from: [0, 9, 0.01], at: [0, 0, 0], label: 'The z-plane from above' },
    });
    const NR = 36, NT = 120, R = 1.35, K = 1.8, cap = 2.2, g = gridSurface(NR, NT), sheet = s.mesh(g, '#ffffff', { side: THREE.DoubleSide, opacity: 0.8 });
    sheet.material.vertexColors = true;
    const ring = s.line(C.red, 6), floor = s.line(C.ink, 2), poles = [s.mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 12), C.amber), s.mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 12), C.amber)];
    s.label('ω = 0', K * 1.6, 0, 0, 'axis'); s.label('ω = π', -K * 1.6, 0, 0, 'axis');
    const freq = stage.plot({ title: 'Along the unit circle: frequency response', x: [0, 180], y: [0, 1.3], xLabel: 'ω (degrees per sample)', yLabel: 'gain' });
    const imp = stage.plot({ title: 'Impulse response h[n]', x: [-1, 50], y: [-1, 1], xLabel: 'n', hover: false });
    return {
      update({ kind, wc, m, r }) {
        const w = (wc * Math.PI) / 180, M = Math.round(m), f = design(kind, w, M, r), h = (x, y) => Math.min(cap, gain(f, x, y));
        g.shape((i, j) => { const q = 0.04 + ((R - 0.04) * i) / NR, t = (2 * Math.PI * j) / NT, x = q * Math.cos(t), y = q * Math.sin(t); return [K * x, h(x, y), -K * y]; }, (p) => blues(p[1] / cap));
        const circle = (z) => Array.from({ length: 181 }, (_, k) => { const t = (2 * Math.PI * k) / 180, x = Math.cos(t), y = Math.sin(t); return [K * x, z ? h(x, y) + 0.02 : 0, -K * y]; });
        ring.set(circle(1)); floor.set(circle(0));
        const rp = kind === 'fir' ? 0 : Math.sqrt(f.a[2]), tp = kind === 'fir' || rp < 1e-6 ? 0 : Math.acos(Math.max(-1, Math.min(1, -f.a[1] / (2 * rp))));
        poles.forEach((p, i) => { p.visible = kind !== 'fir'; p.scale.y = cap + 0.2; p.position.set(K * rp * Math.cos(tp), (cap + 0.2) / 2, (i ? 1 : -1) * K * rp * Math.sin(tp)); });
        const y = [], out = [];
        for (let n = 0; n <= 60; n++) { const v = (f.b[n] ?? 0) - (f.a[1] ?? 0) * (y[n - 1] ?? 0) - (f.a[2] ?? 0) * (y[n - 2] ?? 0); y.push(v); out.push([n, v]); }
        const resp = Array.from({ length: 361 }, (_, k) => { const t = (k * Math.PI) / 360; return [k / 2, gain(f, Math.cos(t), Math.sin(t))]; }), hi = Math.max(1.2, Math.min(4, Math.max(...resp.map((p) => p[1])) * 1.1)), big = Math.max(...y.map(Math.abs)) * 1.15;
        freq.draw([{ type: 'mark', x: wc, label: kind === 'poles' ? 'pole angle' : 'cut-off' }, { type: 'line', pts: resp, color: C.red, width: 3 }], { y: [0, hi] });
        imp.draw([{ type: 'stem', pts: out, color: C.blue }], { y: [-big, big] });
        const n = stage.number;
        stage.read([
          ['Poles at', kind === 'fir' ? `z = 0, ${M} of them` : `${n(tidy(rp))} ∠ ±${n(tidy((tp * 180) / Math.PI, 1))}°`], ['Stable?', rp < 1 - 1e-9 ? 'yes: poles inside the circle' : 'no: a pole on or outside the circle'],
          ['Gain at the marked angle', n(tidy(gain(f, Math.cos(w), Math.sin(w))))], ['Multiplications per sample', kind === 'fir' ? n(M + 1) : '5'], ['Group delay', kind === 'fir' ? `${n(M / 2)} samples at every frequency` : 'changes with frequency'],
        ]);
      },
    };
  },
};
