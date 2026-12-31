import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Raised-cosine pulse at t (in symbol times) with roll-off a. */
export function rc(t, a) {
  const s = Math.abs(t) < 1e-9 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t), q = 1 - (2 * a * t) ** 2;
  return Math.abs(q) < 1e-6 ? (Math.PI / 4) * (Math.abs(1 / (2 * a)) < 1e-9 ? 1 : (Math.sin(Math.PI / (2 * a)) * 2 * a) / Math.PI) : (s * Math.cos(Math.PI * a * t)) / q;
}
/** The pulse after a channel that adds an echo e, half a symbol late. */
export const pulse = (t, a, e) => rc(t, a) + e * rc(t - 0.5, a);
const M = 90, SYM = Array.from({ length: M + 14 }, (_, i) => (((i * i * 11 + i * 5 + 3) % 101) % 2 ? 1 : -1)), JIT = Array.from({ length: 4000 }, (_, i) => Math.sin(i * 12.9898) * 43758.5453 % 1 + Math.sin(i * 78.233) * 12543.123 % 1);
/** Opening of the eye at time t: worst 1 above worst 0, as a share of a clean pulse. */
export function eye(t, a, e) { let isi = 0; for (let k = -12; k <= 12; k++) if (k) isi += Math.abs(pulse(t - k, a, e)); return Math.abs(pulse(t, a, e)) - isi; }

export default flat([{ id: 'a', label: 'Roll-off α', value: 0.5, min: 0, max: 1, step: 0.05 }, { id: 'e', label: 'Echo from the channel', value: 0, min: -0.6, max: 0.6, step: 0.02 }, { id: 's', label: 'Noise', value: 0, min: 0, max: 0.4, step: 0.01 }, { id: 't', label: 'Sample at', value: 0, min: -0.5, max: 0.5, step: 0.01, unit: 'T' }], [{ title: 'Eye diagram: ninety symbols laid over each other', x: [-1, 1], y: [-2.4, 2.4], xLabel: 'time ÷ symbol time', hover: false }, { title: 'One pulse, and where its neighbours look', x: [-4, 4], y: [-0.5, 1.4], xLabel: 'time ÷ symbol time' }, { title: 'Its spectrum', x: [0, 1.2], y: [0, 1.1], xLabel: 'frequency × symbol time' }], ({ a, e, s, t }, n) => {
  const near = Array.from({ length: 41 }, (_, i) => { const u = i / 20 - 1; return [u, Array.from({ length: 15 }, (_, k) => pulse(u - (k - 7), a, e))]; }), traces = [];
  for (let m = 0; m < M; m += 1) traces.push({ type: 'line', quiet: true, pts: near.map(([u, w], i) => [u, w.reduce((v, g, k) => v + g * SYM[m + k], 0) + (s ? s * 1.6 * JIT[(m * 41 + i) % 4000] : 0)]), color: SYM[m + 7] > 0 ? C.red : C.blue, width: 1, alpha: 0.35 });
  const open = eye(t, a, e), spec = (f) => (f <= (1 - a) / 2 ? 1 : f >= (1 + a) / 2 ? 0 : 0.5 * (1 + Math.cos((Math.PI / a) * (f - (1 - a) / 2)))), v = (x, d = 2) => n(tidy(x, d)).replace('-', '−');
  return {
    draw: [[...traces, { type: 'mark', x: t, label: 'sample here' }], [{ type: 'line', pts: Array.from({ length: 321 }, (_, i) => [i / 40 - 4, pulse(i / 40 - 4, a, e)]), color: C.red, width: 2.5 }, { type: 'dots', pts: Array.from({ length: 9 }, (_, k) => [t + k - 4, pulse(t + k - 4, a, e)]).filter((p) => Math.abs(p[0]) <= 4), color: C.ink, r: 4 }], [{ type: 'line', pts: Array.from({ length: 121 }, (_, i) => [i / 100, spec(i / 100)]), color: C.green, width: 3 }, { type: 'mark', x: 0.5, label: '1/(2T)' }]],
    read: [['Bandwidth', `(1 + α)/2T = ${v((1 + a) / 2)}/T`], ['Neighbours leak in', v(Math.abs(pulse(t, a, e)) - open)], ['Eye opening', open > 0 ? `${v(100 * open, 0)}%` : 'closed: errors even without noise'], ['Choice', a < 0.15 ? 'narrow, but timing must be perfect' : a > 0.8 ? 'forgiving, but twice the bandwidth' : 'a fair compromise']],
  };
});
