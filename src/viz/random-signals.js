import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const N = 4096, FS = 100; // samples, and samples per second
/** Gaussian white noise of unit two-sided density, the same every time for the same seed. */
export function white(seed) {
  let s = seed * 7919;
  const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) + 1) / 4294967297; };
  return Array.from({ length: N }, () => Math.sqrt(FS) * Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()));
}
/** The noise after an RC low-pass of bandwidth b (Hz), or a resonator round 10 Hz of width b. */
export function filtered(kind, b, seed) {
  const x = white(seed);
  if (kind === 'white') return x;
  const a = 2 * Math.PI * (kind === 'low' ? b : b / 2), r = Math.exp(-a / FS), y = [];
  if (kind === 'low') { let v = 0; for (const u of x) { v = r * v + (1 - r) * u; y.push(v); } return y; }
  const w = (2 * Math.PI * 10) / FS, g = 2 * (1 - r); let re = 0, im = 0;
  for (const u of x) { const q = r * (re * Math.cos(w) - im * Math.sin(w)) + g * u; im = r * (re * Math.sin(w) + im * Math.cos(w)); re = q; y.push(re); }
  return y;
}
export const theory = {
  white: { r: (t) => (Math.abs(t) < 1e-9 ? 1 : 0), s: () => 1, power: () => FS },
  low: { r: (t, b) => Math.exp(-2 * Math.PI * b * Math.abs(t)), s: (f, b) => 1 / (1 + (f / b) ** 2), power: (b) => Math.PI * b },
  band: { r: (t, b) => Math.exp(-Math.PI * b * Math.abs(t)) * Math.cos(2 * Math.PI * 10 * t), s: (f, b) => 1 / (1 + ((Math.abs(f) - 10) / (b / 2)) ** 2), power: (b) => Math.PI * b },
};

export default flat([{ id: 'kind', label: 'After', value: 'low', options: [['white', 'No filter'], ['low', 'RC low-pass'], ['band', 'Band-pass at 10 Hz']] }, { id: 'b', label: 'Bandwidth', value: 2, min: 0.2, max: 10, step: 0.1, unit: 'Hz', when: (p) => p.kind !== 'white' }, { id: 'seed', label: 'Another piece of the same noise', value: 1, min: 1, max: 20, step: 1, jump: true }], [
  { title: 'The signal', x: [0, 4], y: [-1, 1], xLabel: 'time (s)' }, { title: 'How alike after a shift: autocorrelation', x: [0, 1.5], y: [-0.7, 1.1], xLabel: 'shift τ (s)' }, { title: 'Power at each frequency: spectral density', x: [0, 25], y: [0, 1.3], xLabel: 'frequency (Hz)' },
], ({ kind, b, seed }, n) => {
  const y = filtered(kind, b, seed), T = theory[kind], power = y.reduce((s, v) => s + v * v, 0) / N, top = 3.6 * Math.sqrt(T.power(b)), lags = Array.from({ length: 76 }, (_, k) => 2 * k), R = lags.map((k) => { let s = 0; for (let i = 0; i + k < N; i++) s += y[i] * y[i + k]; return [k / FS, s / (N - k) / power]; }), t = (v) => n(tidy(v, 2));
  return {
    draw: [{ x: [0, 4], y: [-top, top], series: [{ type: 'line', pts: y.slice(0, 401).map((v, i) => [i / FS, v]), color: C.blue, width: 1.5 }] }, [{ type: 'line', name: 'measured on this piece', pts: R, color: C.red, width: 3 }, { type: 'line', name: 'theory', pts: Array.from({ length: 301 }, (_, i) => [i / 200, T.r(i / 200, b)]), color: C.ink, width: 1.5, dash: [5, 4] }], [{ type: 'line', pts: Array.from({ length: 251 }, (_, i) => [i / 10, T.s(i / 10, b)]), color: C.green, width: 3 }]],
    read: [['Power of this piece', t(power)], ['Power, theory', kind === 'white' ? 'endless: here cut at 50 Hz' : `area under the density = ${t(T.power(b))}`], ['Forgets itself after', kind === 'white' ? 'no time at all' : `about ${t(1 / (kind === 'low' ? 2 * Math.PI * b : Math.PI * b))} s`], ['Narrower band', 'smoother, slower, less power']],
  };
});
