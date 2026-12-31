import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

// Second-order low-pass with its corner at 10 rad/s; a burst 0.8 s wide goes through it.
const W0 = 10, S = 0.8, H = (w, q) => { const a = W0 * W0 - w * w, b = (w * W0) / q, m = a * a + b * b; return [(W0 * W0 * a) / m, (-W0 * W0 * b) / m]; };
const phase = (w, q) => -Math.atan2((w * W0) / q, W0 * W0 - w * w);
const group = (w, q) => ((W0 / q) * (W0 * W0 + w * w)) / ((W0 * W0 - w * w) ** 2 + ((w * W0) / q) ** 2);

export default flat([
  { id: 'w', label: 'Frequency inside the burst', value: 6, min: 2, max: 20, step: 0.1, unit: 'rad/s' },
  { id: 'q', label: 'Filter quality Q', value: 0.7, min: 0.4, max: 5, step: 0.05 },
], [
  { title: 'A burst goes through the filter', x: [-2.5, 4], y: [-1.6, 1.6], xLabel: 'time (s)', hover: false },
  { title: 'Gain', x: [0, 20], y: [0, 2], xLabel: 'ω (rad/s)' },
  { title: 'Delays', x: [0, 20], y: [0, 0.6], xLabel: 'ω (rad/s)', yLabel: 'delay (s)' },
], ({ w, q }, n) => {
  const env = (t) => Math.exp(-(t * t) / (2 * S * S)), parts = [], N = 60, span = 5 / S;
  for (let k = 0; k <= N; k++) { const d = -span + (2 * span * k) / N, a = Math.exp((-S * S * d * d) / 2) * ((S * 2 * span) / N / Math.sqrt(2 * Math.PI)); parts.push([w + d, a, H(w + d, q)]); }
  const y = (t) => parts.reduce((s, [u, a, [re, im]]) => s + a * (re * Math.cos(u * t) - im * Math.sin(u * t)), 0);
  const e = (t) => { let r = 0, i = 0; for (const [u, a, [hr, hi]] of parts) { const c = Math.cos((u - w) * t), s = Math.sin((u - w) * t); r += a * (hr * c - hi * s); i += a * (hr * s + hi * c); } return Math.hypot(r, i); };
  const g = Math.hypot(...H(w, q)), tp = -phase(w, q) / w, tg = group(w, q), top = Math.max(1.3, g * 1.15);
  return {
    draw: [{ series: [
      { type: 'line', name: 'in', pts: curve((t) => env(t) * Math.cos(w * t), -2.5, 4, 700), color: C.blue, alpha: 0.55 }, { type: 'line', name: 'out', pts: curve(y, -2.5, 4, 700), color: C.red, width: 2.5 },
      { type: 'line', pts: curve(e, -2.5, 4), color: C.red, dash: [4, 4], alpha: 0.7 }, { type: 'line', pts: curve(env, -2.5, 4), color: C.blue, dash: [4, 4], alpha: 0.7 },
    ], x: [-2.5, 4], y: [-top, top] },
    { series: [{ type: 'line', pts: curve((u) => Math.hypot(...H(u, q)), 0, 20), color: C.green }, { type: 'dots', pts: [[w, g]], color: C.ink, r: 6 }], x: [0, 20], y: [0, Math.max(1.3, q * 1.15)] },
    { series: [{ type: 'line', name: 'phase delay', pts: curve((u) => -phase(u, q) / u, 0.05, 20), color: C.amber }, { type: 'line', name: 'group delay', pts: curve((u) => group(u, q), 0, 20), color: C.red }, { type: 'dots', pts: [[w, tp], [w, tg]], color: C.ink, r: 5 }], x: [0, 20], y: [0, Math.max(0.35, 0.22 * q)] }],
    read: [['Gain', n(tidy(g))], ['Phase shift', `${n(tidy((phase(w, q) * 180) / Math.PI, 1))}°`], ['Phase delay (the waves)', `${n(tidy(tp))} s`], ['Group delay (the burst)', `${n(tidy(tg))} s`]],
  };
});
