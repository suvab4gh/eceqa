import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { expm } from './lib/poly.js';

const A = [[1, 0], [0, -1]]; // one mode grows, one fades; its eigenvectors are the axes
/** Feedback u = -k x that puts both poles at -p, for an input that pushes at th degrees. */
export function place(th, p) {
  const b = [Math.cos((th * Math.PI) / 180), Math.sin((th * Math.PI) / 180)], det = b[0] * (A[1][1] * b[1]) - b[1] * (A[0][0] * b[0]);
  if (Math.abs(det) < 1e-6) return { b, det: 0, k: null };
  // (s - l1)(s - l2) moved to (s + p)²: k_i b_i is the residue of the difference.
  const q = (l) => (l + p) ** 2, k = [q(1) / (2 * b[0]), q(-1) / (-2 * b[1])];
  return { b, det, k };
}

export default flat([{ id: 'th', label: 'The input pushes at', value: 40, min: 0, max: 90, step: 1, unit: '°' }, { id: 'p', label: 'Put both poles at −', value: 2, min: 0.5, max: 4, step: 0.1 }], [{ title: 'Path back to rest from the blue point', x: [-3, 3], y: [-2.4, 2.4], square: true }, { title: 'Push it takes', x: [0, 5], y: [-20, 20], xLabel: 'time (s)' }], ({ th, p }, n) => {
  const s = place(th, p), F = s.k ? A.map((r, i) => r.map((v, j) => v - s.b[i] * s.k[j])) : A, E = expm(F.map((r) => r.map((v) => v * 0.01))), pts = [], u = [], k = s.k ?? [0, 0], t = (v) => n(tidy(v, 1)).replace('-', '−');
  let [x, y] = [1, 1.5];
  for (let i = 0; i <= 500; i++) { if (Math.hypot(x, y) < 60) pts.push([x, y]); u.push([i / 100, -(k[0] * x + k[1] * y)]); [x, y] = [E[0][0] * x + E[0][1] * y, E[1][0] * x + E[1][1] * y]; }
  const top = Math.max(1, ...u.map((q) => Math.abs(q[1])));
  return {
    draw: [[{ type: 'line', pts: [[-9, 0], [9, 0]], color: C.red, width: 1.5 }, { type: 'text', at: [2.9, 0.18], text: 'grows', align: 'right' }, { type: 'text', at: [0.08, -2.2], text: 'fades', align: 'left' }, { type: 'arrow', from: [0, 0], to: [1.2 * s.b[0], 1.2 * s.b[1]], color: C.amber }, { type: 'text', at: [1.35 * s.b[0], 1.35 * s.b[1]], text: 'push' }, { type: 'line', pts, color: C.green, width: 3 }, { type: 'dots', pts: [[1, 1.5]], color: C.blue, r: 6 }], { x: [0, 5], y: [-top * 1.1, top * 1.1], series: [{ type: 'line', pts: u, color: C.blue, width: 3 }] }],
    read: [['det [B  AB]', n(tidy(s.det, 3)).replace('-', '−')], ['Can it be steered?', s.k ? 'yes' : th > 45 ? 'no: the push never touches the growing mode' : 'no: the push never touches the fading mode'], ['Feedback gains', s.k ? `${t(k[0])} and ${t(k[1])}` : 'none exist'], ['Largest push', s.k ? t(top) : '—']],
  };
});
