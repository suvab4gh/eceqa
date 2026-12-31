import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Bessel function J_n(x), from its integral. */
export function bessel(n, x) { let s = 0; for (let i = 0; i < 400; i++) { const t = (Math.PI * (i + 0.5)) / 400; s += Math.cos(n * t - x * Math.sin(t)); } return s / 400; }
/** Lines of the spectrum as [offset from the carrier in units of the message frequency, amplitude]. */
export function lines(k, m) {
  if (k === 'am') return [[-1, m / 2], [0, 1], [1, m / 2]];
  if (k === 'dsb') return [[-1, 0.5], [1, 0.5]];
  if (k === 'ssb') return [[1, 0.5]];
  return Array.from({ length: 31 }, (_, i) => [i - 15, Math.abs(bessel(Math.abs(i - 15), m))]);
}
const FC = 20; // carrier cycles for each message cycle in the drawing
export const wave = (k, m, t) => { const w = 2 * Math.PI, a = Math.cos(w * t), c = w * FC * t; return k === 'am' ? (1 + m * a) * Math.cos(c) : k === 'dsb' ? a * Math.cos(c) : k === 'ssb' ? 0.5 * Math.cos(c + w * t) : Math.cos(c + m * Math.sin(w * t)); };

export default flat([{ id: 'k', label: 'Carry the message by', value: 'am', options: [['am', 'AM'], ['dsb', 'DSB, no carrier'], ['ssb', 'SSB'], ['fm', 'FM']] }, { id: 'm', label: 'AM index μ', value: 0.6, min: 0, max: 1.6, step: 0.05, when: (p) => p.k === 'am' }, { id: 'b', label: 'FM index β', value: 3, min: 0, max: 10, step: 0.05, when: (p) => p.k === 'fm' }], [{ title: 'The wave on the air', x: [0, 2], y: [-2.6, 2.6], xLabel: 'message cycles', hover: false }, { title: 'Its spectrum, round the carrier', x: [-13, 13], y: [0, 1.1], xLabel: 'distance from the carrier ÷ message frequency' }], ({ k, m: mu, b }, n) => {
  const m = k === 'fm' ? b : mu, L = lines(k, m), ts = Array.from({ length: 2401 }, (_, i) => i / 1200), env = ts.filter((_, i) => i % 12 === 0), a = (t) => Math.cos(2 * Math.PI * t), t = (v, d = 2) => n(tidy(v, d)), total = L.reduce((s, l) => s + l[1] ** 2, 0), side = L.filter((l) => l[0]).reduce((s, l) => s + l[1] ** 2, 0), edge = Math.ceil(b) + 1, inside = L.filter((l) => Math.abs(l[0]) <= b + 1).reduce((s, l) => s + l[1] ** 2, 0);
  const envelope = k === 'am' ? [{ type: 'line', name: 'envelope', pts: env.map((x) => [x, Math.abs(1 + m * a(x))]), color: C.red, width: 3 }, { type: 'line', name: 'message', pts: env.map((x) => [x, 1 + m * a(x)]), color: C.green, width: 2, dash: [5, 4] }] : k === 'dsb' ? [{ type: 'line', name: 'envelope', pts: env.map((x) => [x, Math.abs(a(x))]), color: C.red, width: 3 }, { type: 'line', name: 'message', pts: env.map((x) => [x, a(x)]), color: C.green, width: 2, dash: [5, 4] }] : k === 'fm' ? [{ type: 'line', name: 'message', pts: env.map((x) => [x, 1.8 + 0.5 * a(x)]), color: C.green, width: 2 }] : [];
  return {
    draw: [[{ type: 'line', name: 'carrier', pts: ts.map((x) => [x, wave(k, m, x)]), color: C.blue, width: 1.2 }, ...envelope], [...(k === 'fm' ? [{ type: 'band', x: [-(b + 1), b + 1], y: [0, 1.1], color: C.green, alpha: 0.12 }] : []), { type: 'stem', pts: L.filter((l) => l[1] > 0.004), color: C.red }]],
    read: k === 'fm' ? [['Bandwidth by Carson', `2(β + 1) fm = ${t(2 * (b + 1), 1)} fm`], ['Power inside it', `${t((100 * inside) / total, 1)}%`], ['Carrier line', `J₀ = ${t(bessel(0, b), 3)}`.replace('-', '−')], ['Total power', 'never changes: the height is fixed']] : [['Bandwidth', k === 'ssb' ? 'fm: half of AM' : '2 fm'], ['Power that carries the message', `${t((100 * side) / total, 1)}%`], ['A diode can recover it', k === 'am' ? (m > 1 ? 'no: the envelope folds over' : 'yes') : 'no: it needs the carrier back'], ...(k === 'am' ? [['Total power', `1 + μ²/2 = ${t(1 + (m * m) / 2)} × carrier`]] : [])],
  };
});
