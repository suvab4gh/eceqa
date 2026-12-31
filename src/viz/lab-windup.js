import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** PI control of a tank, y' = u, with |u| <= lim. guard stops the integrator while the actuator is full. */
export function windup(lim, guard) {
  const h = 0.005, out = [], act = [];
  let y = 0, s = 0;
  for (let i = 0; i <= 8000; i++) {
    const t = i * h, r = t < 20 ? 1 : 0.4, e = r - y, want = 1.2 * e + s, u = Math.max(-lim, Math.min(lim, want));
    if (!guard || want === u || want * e < 0) s += 0.4 * e * h;
    y += h * u;
    if (i % 10 === 0) { out.push([t, y]); act.push([t, u]); }
  }
  return { out, act };
}

export default flat([{ id: 'lim', label: 'Most the valve can give', value: 0.3, min: 0.1, max: 2, step: 0.05 }, { id: 'guard', label: 'Stop integrating while it is full', value: false }], [{ title: 'Level in a tank', x: [0, 40], y: [-0.2, 1.8], xLabel: 'time (s)' }, { title: 'Flow into the tank', x: [0, 40], y: [-1, 4], xLabel: 'time (s)' }], ({ lim, guard }, n) => {
  const s = windup(lim, guard), over = Math.max(...s.out.map((p) => p[1])) - 1, stuck = s.act.filter((p) => Math.abs(p[1]) >= lim - 1e-9).length * 0.05;
  return {
    draw: [[{ type: 'line', name: 'target', pts: [[0, 1], [20, 1], [20, 0.4], [40, 0.4]], color: C.muted, dash: [6, 4] }, { type: 'line', name: 'output', pts: s.out, color: C.red, width: 3 }], { x: [0, 40], y: [-lim * 1.15, lim * 1.15], series: [{ type: 'line', pts: s.act, color: C.blue, width: 3 }, { type: 'mark', y: lim, label: 'full' }, { type: 'mark', y: -lim }] }],
    read: [['Valve fully open for', `${n(tidy(stuck, 1))} s`], ['Overshoot', `${n(tidy(100 * Math.max(0, over), 1))}%`], ['Integrator', guard ? 'waits while nothing more can be given' : 'keeps adding, then must be paid back']],
  };
});
