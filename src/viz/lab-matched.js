import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const NOISE = (() => { let s = 5; const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) + 1) / 4294967297; }; return Array.from({ length: 900 }, () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u())); })();
/** Peak signal-to-noise of a box filter of length w (in pulse lengths) for a box pulse, compared with the best. */
export const quality = (w) => Math.min(1, w) ** 2 / w;

export default flat([{ id: 'w', label: 'Averaging time ÷ pulse length', value: 0.2, min: 0.05, max: 3, step: 0.05 }, { id: 's', label: 'Noise', value: 1, min: 0, max: 2, step: 0.1 }], [{ title: 'Received: a pulse from 1 to 2, and noise', x: [0, 6], y: [-4, 5], xLabel: 'time ÷ pulse length', hover: false }, { title: 'After averaging', x: [0, 6], y: [-1, 1.6], xLabel: 'time ÷ pulse length' }, { title: 'Signal-to-noise, compared with the best', x: [0, 3], y: [0, 1.1], xLabel: 'averaging time ÷ pulse length' }], ({ w, s }, n) => {
  const h = 1 / 150, x = NOISE.map((v, i) => (i * h >= 1 && i * h < 2 ? 1 : 0) + s * v), L = Math.max(1, Math.round(w / h)), y = [], c = [];
  let a = 0, b = 0;
  for (let i = 0; i < 900; i++) { a += x[i] - (i >= L ? x[i - L] : 0); const p = i * h >= 1 && i * h < 2 ? 1 : 0, q = i >= L && (i - L) * h >= 1 && (i - L) * h < 2 ? 1 : 0; b += p - q; y.push([i * h, a / L]); c.push([i * h, b / L]); }
  return {
    draw: [[{ type: 'line', pts: x.map((v, i) => [i * h, v]), color: C.blue, width: 1 }, { type: 'line', pts: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 0], [6, 0]], color: C.ink, width: 2 }], [{ type: 'line', name: 'output', pts: y, color: C.red, width: 2 }, { type: 'line', name: 'pulse alone', pts: c, color: C.ink, width: 1.5, dash: [5, 4] }, { type: 'mark', x: 1 + Math.max(1, w), label: 'decide here' }], [{ type: 'line', pts: Array.from({ length: 120 }, (_, i) => [(i + 1) / 40, quality((i + 1) / 40)]), color: C.green, width: 3 }, { type: 'dots', pts: [[w, quality(w)]], color: C.ink, r: 6 }]],
    read: [['Signal-to-noise', `${n(tidy(100 * quality(w), 0))}% of the best`], ['Loss', `${n(tidy(-10 * Math.log10(quality(w)), 1))} dB`], ['Best filter', 'the pulse itself, turned round in time'], ['Best result', '2E/N₀: only the energy counts, not the shape']],
  };
});
