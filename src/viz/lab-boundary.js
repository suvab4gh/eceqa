import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Angle from the normal above the boundary, when the field arrives at angle a (degrees) from below. */
export const bend = (e1, e2, a) => (Math.atan((e2 / e1) * Math.tan((a * Math.PI) / 180)) * 180) / Math.PI;

export default flat([{ id: 'e1', label: 'εr below', value: 4, min: 1, max: 10, step: 0.5 }, { id: 'e2', label: 'εr above', value: 1, min: 1, max: 10, step: 0.5 }, { id: 'a', label: 'Angle from the normal, below', value: 60, min: 0, max: 85, step: 1, unit: '°' }], [{ title: 'Field lines crossing a boundary without free charge', x: [-3, 3], y: [-2, 2], square: true, axes: false, hover: false }], ({ e1, e2, a }, n) => {
  const b = bend(e1, e2, a), r = Math.PI / 180, t1 = Math.tan(a * r), t2 = Math.tan(b * r), Et = Math.sin(a * r), N1 = Math.cos(a * r), N2 = (N1 * e1) / e2, k = 1.5 / Math.max(1, Math.hypot(Et, N2)), q = N2 - N1, f = (v, d = 2) => n(tidy(v, d)).replace('-', '−');
  const lines = []; for (let x = -14; x <= 14; x += 0.7) lines.push({ type: 'line', pts: [[x - 3 * t1, -3], [x, 0], [x + 3 * t2, 3]], color: C.pale, width: 2 });
  const count = Math.min(24, Math.round(Math.abs(q) * 14)), charges = Array.from({ length: count }, (_, i) => [-2.9 + (5.8 * (i + 0.5)) / count, 0]);
  return {
    draw: [[{ type: 'band', x: [-9, 9], y: [-9, 0], color: C.blue, alpha: 0.05 + e1 / 70 }, { type: 'band', x: [-9, 9], y: [0, 9], color: C.blue, alpha: 0.05 + e2 / 70 }, ...lines, { type: 'line', pts: [[-9, 0], [9, 0]], color: C.axis, width: 2 }, { type: 'dots', pts: charges, color: q > 0 ? C.red : C.blue, r: 4 },
      { type: 'arrow', from: [-0.9, 0], to: [-0.9 + k * Et, 0], color: C.green }, { type: 'arrow', from: [-0.9, 0], to: [-0.9, k * N2], color: C.red }, { type: 'arrow', from: [-0.9, 0], to: [-0.9 + k * Et, k * N2], color: C.ink, label: 'E above' },
      { type: 'arrow', from: [-0.9 - k * Et, -k * N1], to: [-0.9, -k * N1], color: C.green }, { type: 'arrow', from: [-0.9 - k * Et, -k * N1], to: [-0.9 - k * Et, 0], color: C.red }, { type: 'arrow', from: [-0.9 - k * Et, -k * N1], to: [-0.9, 0], color: C.ink }, { type: 'text', at: [-0.9 - k * Et - 0.1, -k * N1 - 0.2], text: 'E below', size: 14 }]],
    read: [['Angle above', `${f(b, 1)}°`], ['Along the surface (green)', `the same, ${f(Et)}`], ['Across it (red)', `${f(N1)} becomes ${f(N2)}`], ['Times εr', `${f(N1 * e1)} on both sides: D is unbroken`], ['Bound charge on the surface', Math.abs(q) < 1e-9 ? 'none' : q > 0 ? 'positive: it lifts E above' : 'negative: it swallows lines']],
  };
});
