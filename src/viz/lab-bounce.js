import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([{ id: 's', label: 'Source resistance', value: 20, min: 0, max: 150, step: 5, unit: 'Ω' }, { id: 'l', label: 'Load', value: 300, min: 0, max: 500, step: 10, unit: 'Ω' }, { id: 't', label: 'Time, in trips along the cable', value: 1.6, min: 0, max: 10, step: 0.05 }], [
  { title: 'Voltage along a 50 Ω cable, now', x: [0, 1], y: [-0.2, 2], xLabel: 'position', hover: false }, { title: 'Voltage at the load', x: [0, 10], y: [-0.2, 2], xLabel: 'time (trips)' },
], ({ s, l, t }, n) => {
  const gs = (s - 50) / (s + 50), gl = (l - 50) / (l + 50), a = 50 / (s + 50), v = (x, u) => { let sum = 0, w = a; for (let k = 0; k < 40; k++) { if (u >= (k % 2 ? k + 1 - x : k + x)) sum += w; w *= k % 2 ? gs : gl; } return sum; }, end = l / (s + l || 1), f = (q) => n(tidy(q));
  const along = Array.from({ length: 401 }, (_, i) => [i / 400, v(i / 400, t)]), load = Array.from({ length: 801 }, (_, i) => [i / 80, v(1, i / 80)]), hi = Math.max(1.1, ...load.map((p) => p[1])) * 1.12;
  return {
    draw: [{ series: [{ type: 'line', pts: along, color: C.blue, width: 3, fill: 0.2 }], x: [0, 1], y: [-0.2, hi] }, { series: [{ type: 'mark', y: end, label: 'final value' }, { type: 'line', pts: load, color: C.red, width: 2.5 }, { type: 'mark', x: t }], x: [0, 10], y: [-0.2, hi] }],
    read: [['First wave', `${f(a)} of the source`], ['Γ at the load', f(gl)], ['Γ at the source', f(gs)], ['Settles at the plain divider', f(end)]],
  };
});
