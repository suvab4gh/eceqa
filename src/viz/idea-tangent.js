import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const VT = 0.02585;
const W = { // curve, slope, range, where the slider rests, size of the largest wiggle
  diode: { name: 'Diode or BJT', f: (v) => Math.exp((v - 0.7) / VT), d: (v) => Math.exp((v - 0.7) / VT) / VT, x: [0.6, 0.75], y: [0, 7], a: 0.03, unit: 'V', slope: 'gm', xl: 'voltage (V)', yl: 'current (mA)' },
  mos: { name: 'MOSFET', f: (v) => (v > 0.7 ? 2 * (v - 0.7) ** 2 : 0), d: (v) => (v > 0.7 ? 4 * (v - 0.7) : 0), x: [0.5, 2], y: [0, 3.4], a: 0.5, unit: 'V', slope: 'gm', xl: 'VGS (V)', yl: 'current (mA)' },
  pair: { name: 'Differential pair', f: (v) => Math.tanh(v / (2 * VT)), d: (v) => (1 - Math.tanh(v / (2 * VT)) ** 2) / (2 * VT), x: [-0.15, 0.15], y: [-1.2, 1.2], a: 0.06, unit: 'V', slope: 'gm', xl: 'input difference (V)', yl: 'output (mA)' },
  sine: { name: 'Pendulum: sin θ', f: Math.sin, d: Math.cos, x: [-1.6, 1.6], y: [-1.3, 1.3], a: 1.2, unit: 'rad', slope: 'slope', xl: 'angle (rad)', yl: 'pull' },
};

export default flat([
  { id: 'w', label: 'Where', value: 'diode', options: Object.entries(W).map(([k, v]) => [k, v.name]) },
  { id: 'q', label: 'Resting point', value: 0.65, min: 0.1, max: 0.9, step: 0.01 },
  { id: 's', label: 'Size of the wiggle', value: 0.3, min: 0.02, max: 1, step: 0.01 },
], [
  { title: 'The curve and its tangent', x: [0, 1], y: [0, 1] }, { title: 'What comes out', x: [0, 2], y: [0, 1], xLabel: 'cycles' },
], ({ w, q, s }, n) => {
  const o = W[w], x0 = o.x[0] + (o.x[1] - o.x[0]) * q, a = o.a * s, y0 = o.f(x0), m = o.d(x0), T = (x) => y0 + m * (x - x0), out = curve((t) => o.f(x0 + a * Math.sin(2 * Math.PI * t)), 0, 2), lin = curve((t) => T(x0 + a * Math.sin(2 * Math.PI * t)), 0, 2), ys = [...out, ...lin].map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.12 + 1e-6;
  const err = (Math.max(Math.abs(o.f(x0 + a) - T(x0 + a)), Math.abs(o.f(x0 - a) - T(x0 - a))) / (Math.abs(m) * a || 1)) * 100;
  return {
    draw: [
      { series: [{ type: 'band', x: [x0 - a, x0 + a], color: C.amber, alpha: 0.18, label: 'wiggle' }, { type: 'line', name: 'tangent', pts: [[o.x[0], T(o.x[0])], [o.x[1], T(o.x[1])]], color: C.red }, { type: 'line', name: 'real curve', pts: curve(o.f, o.x[0], o.x[1]), color: C.blue, width: 3 }, { type: 'dots', pts: [[x0, y0]], color: C.ink, r: 6 }], x: o.x, y: o.y, xLabel: o.xl, yLabel: o.yl },
      { series: [{ type: 'line', name: 'tangent says', pts: lin, color: C.red }, { type: 'line', name: 'really', pts: out, color: C.blue, width: 3 }], x: [0, 2], y: [lo - pad, hi + pad], xLabel: 'cycles' },
    ],
    read: [[`The slope, called ${o.slope}`, n(+m.toPrecision(3))], ['Wiggle', `±${n(+a.toPrecision(2))} ${o.unit}`], ['Largest error', `${n(tidy(err, 1))}%`], ['Trust the tangent?', err < 10 ? 'yes' : 'no: make the wiggle smaller']],
  };
});
