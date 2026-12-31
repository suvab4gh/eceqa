import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

const Vs = 10, Rs = 4, Xs = 3; // rms source behind 4 + j3 ohms

export default {
  controls: [
    { id: 'r', label: 'Load resistance R', value: 6, min: 0.5, max: 12, step: 0.1, unit: 'Ω' },
    { id: 'x', label: 'Load reactance X', value: 6, min: -10, max: 10, step: 0.1, unit: 'Ω' },
  ],
  create(stage) {
    const wheel = stage.big({ title: 'Phasors, turning', x: [-12, 12], y: [-11, 11], square: true, hover: false });
    const wave = stage.plot({ title: 'Voltage, current and power at the load', x: [0, 2], y: [-20, 20], xLabel: 'cycles' });
    const match = stage.plot({ title: 'Power for each R, at this X', x: [0, 12], y: [0, 7], xLabel: 'R (Ω)', yLabel: 'power (W)' });
    const P = (r, x) => (Vs * Vs * r) / ((Rs + r) ** 2 + (Xs + x) ** 2);
    let now = 0;
    const show = ({ r, x }) => {
      const I = Vs / Math.hypot(Rs + r, Xs + x), V = I * Math.hypot(r, x), phi = Math.atan2(x, r), k = Math.SQRT2, a = 2 * Math.PI * now, S = 3;
      const v = (t) => k * V * Math.cos(2 * Math.PI * t), i = (t) => k * I * Math.cos(2 * Math.PI * t - phi);
      const tip = (size, ang) => [size * Math.cos(ang), size * Math.sin(ang)];
      wheel.draw([
        { type: 'line', quiet: true, pts: Array.from({ length: 21 }, (_, j) => tip(1.6, a - (phi * j) / 20)), color: C.amber, width: 3 },
        { type: 'arrow', from: [0, 0], to: tip(V, a), color: C.blue, label: 'V' }, { type: 'arrow', from: [0, 0], to: tip(S * I, a - phi), color: C.red, label: 'I ×3' },
      ]);
      const p = curve((t) => v(t) * i(t), 0, 2), top = Math.max(k * V, ...p.map((q) => q[1])) * 1.1;
      wave.draw([
        { type: 'line', name: 'v (V)', pts: curve(v, 0, 2), color: C.blue }, { type: 'line', name: 'i (A)', pts: curve(i, 0, 2), color: C.red }, { type: 'line', name: 'p = vi (W)', pts: p, color: C.amber, fill: 0.2 },
        { type: 'mark', x: now % 1 }, { type: 'mark', y: P(r, x), label: 'average power' },
      ], { y: [-top, top] });
      match.draw([{ type: 'line', pts: curve((u) => P(u, x), 0, 12), color: C.amber }, { type: 'dots', pts: [[r, P(r, x)]], color: C.ink, r: 6 }, { type: 'mark', y: 6.25, label: 'the most this source can give' }]);
      const n = stage.number;
      stage.read([
        ['Real power P', `${n(tidy(I * I * r, 2))} W`], ['Reactive power Q', `${n(tidy(I * I * x, 2))} VAR`], ['Apparent power S', `${n(tidy(V * I, 2))} VA`],
        ['Power factor', `${Math.cos(phi).toFixed(3)} ${Math.abs(x) < 0.05 ? '' : x > 0 ? 'lagging' : 'leading'}`], ['Angle of V ahead of I', `${n(tidy((phi * 180) / Math.PI, 1))}°`],
      ]);
    };
    return { update: show, tick(t, p) { now = (t / 6) % 1; show(p); } };
  },
};
