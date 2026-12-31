import { bessel } from './am-fm.js';
import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Mode: kind, turns n, and the root of Jn (TM) or Jn′ (TE). In order of cut-off. */
export const MODES = { te11: ['TE₁₁', 'te', 1, 1.8412], tm01: ['TM₀₁', 'tm', 0, 2.4048], te21: ['TE₂₁', 'te', 2, 3.0542], te01: ['TE₀₁', 'te', 0, 3.8317], tm11: ['TM₁₁', 'tm', 1, 3.8317] };
const dJ = (n, x) => (n === 0 ? -bessel(1, x) : (bessel(n - 1, x) - bessel(n + 1, x)) / 2);
/** Transverse E at (r, a) in a pipe of radius 1, as [Er, Ea]. */
export function field(id, r, a) { const [, kind, n, p] = MODES[id], x = p * r, side = n ? (r < 1e-6 ? (n === 1 ? p / 2 : 0) : (n * bessel(n, x)) / r) : 0; return kind === 'te' ? [side * Math.sin(n * a), p * dJ(n, x) * Math.cos(n * a)] : [p * dJ(n, x) * Math.cos(n * a), -side * Math.sin(n * a)]; }

export default flat([{ id: 'm', label: 'Mode', value: 'te11', options: Object.entries(MODES).map(([k, v]) => [k, v[0]]) }, { id: 'r', label: 'Radius', value: 10, min: 3, max: 40, step: 0.5, unit: 'mm' }], [{ title: 'Electric field across a round pipe', x: [-1.15, 1.15], y: [-1.15, 1.15], square: true, axes: false, hover: false }, { title: 'Where each mode starts (GHz)', x: [0, 20], y: [0, 1.2], yTicks: [], xLabel: 'frequency (GHz)', hover: false }], ({ m, r }, n) => {
  const fc = (p) => (p * 299.792) / (2 * Math.PI * r), pts = [[0, 0]]; for (let i = 1; i <= 6; i++) for (let j = 0; j < 6 * i; j++) pts.push([(i * 0.97) / 6, (2 * Math.PI * j) / (6 * i)]);
  const v = pts.map(([q, a]) => { const [er, ea] = field(m, q, a), c = Math.cos(a), s = Math.sin(a); return [q * c, q * s, er * c - ea * s, er * s + ea * c]; }), top = Math.max(...v.map((w) => Math.hypot(w[2], w[3]))), k = 0.17 / top, t = (x) => n(tidy(x, 2)), end = fc(4.6);
  return {
    draw: [[{ type: 'line', pts: Array.from({ length: 91 }, (_, i) => [Math.cos((i * Math.PI) / 45), Math.sin((i * Math.PI) / 45)]), color: C.ink, width: 6 }, ...v.filter((w) => Math.hypot(w[2], w[3]) > 0.06 * top).map(([x, y, a, b]) => ({ type: 'arrow', from: [x - (k * a) / 2, y - (k * b) / 2], to: [x + (k * a) / 2, y + (k * b) / 2], color: C.blue, width: 2 }))], { series: [{ type: 'band', x: [fc(1.8412), fc(2.4048)], color: C.amber, alpha: 0.22, label: 'only one mode' }, ...Object.entries(MODES).map(([id, q], i) => ({ type: 'line', pts: [[fc(q[3]), 0], [fc(q[3]), i === 4 ? 0.6 : 0.85]], color: id === m ? C.red : C.pale, width: 4 })), ...Object.entries(MODES).map(([, q], i) => ({ type: 'text', at: [fc(q[3]), i === 4 ? 0.7 : 0.95], text: q[0], size: 13 }))], x: [0, end], y: [0, 1.2] }],
    read: [['Starts at', `${n(+MODES[m][3].toFixed(3))} × c ÷ (2π × radius) = ${t(fc(MODES[m][3]))} GHz`], ['Belongs to', MODES[m][1] === 'te' ? `a zero of J${'₀₁₂'[MODES[m][2]]}′` : `a zero of J${'₀₁₂'[MODES[m][2]]}`], ['Use', { te11: 'the first mode, like TE₁₀', tm01: 'same from all sides: rotating joints', te21: 'tells a dish which way it points wrong', te01: 'no current along the wall: least loss at high frequency', tm11: 'horn antennas with a cleaner beam' }[m]]],
  };
});
