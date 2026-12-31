import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';
import { add, bode, resp, roots } from './lib/poly.js';

export const PLANT = { lag: { name: 'K / (s + 1)³', num: [1], den: [1, 3, 3, 1], P: 0, limit: 8 }, motor: { name: 'K / s(s + 1)(s + 2)', num: [1], den: [0, 2, 3, 1], P: 0, limit: 6 }, bad: { name: 'K(s + 1) / s(s − 1)', num: [1, 1], den: [0, -1, 1], P: 1, limit: 1 } };
/** Closed-loop poles, gain margin and phase margin (degrees) of plant k with gain K and unity feedback. */
export function judge(k, K) {
  const p = PLANT[k], num = p.num.map((v) => v * K), poles = roots(add(p.den, num));
  let wc = null, last = null;
  for (let i = 0; i <= 4000; i++) { const w = 1e-3 * 1e6 ** (i / 4000), m = Math.hypot(...resp(num, p.den, w)); if (last !== null && last > 1 && m <= 1) wc = w; last = m; }
  const at = wc && resp(num, p.den, wc), pm = at ? (((Math.atan2(at[1], at[0]) * 180) / Math.PI + 180 + 540) % 360) - 180 : null;
  return { num, poles, right: poles.filter((r) => r[0] > 1e-9).length, gm: k === 'bad' ? K / p.limit : p.limit / K, wc, pm };
}

export default flat([{ id: 'k', label: 'Loop', value: 'lag', options: Object.entries(PLANT).map(([k, v]) => [k, v.name]) }, { id: 'K', label: 'Gain K', value: 3, min: 0.2, max: 20, step: 0.1, log: true }], [
  { title: 'Nyquist: the loop drawn as one moving arrow', x: [-4, 4], y: [-3, 3], square: true }, { title: 'Bode: size of the loop', x: [0.05, 20], y: [0.01, 100], xlog: true, ylog: true, xLabel: 'ω (rad/s)' }, { title: 'Bode: phase (degrees)', x: [0.05, 20], y: [-280, 0], xlog: true, xLabel: 'ω (rad/s)' }, { title: 'Closed-loop poles', x: [-4, 2], y: [-2.6, 2.6], square: true, hover: false },
], ({ k, K }, n) => {
  const p = PLANT[k], s = judge(k, K), t = (v, d = 2) => n(tidy(v, d)).replace('-', '−'), pts = Array.from({ length: 1201 }, (_, i) => resp(s.num, p.den, 1e-2 * 1e5 ** (i / 1200))), b = bode(s.num, p.den, 0.05, 20), ok = s.right === 0, wrap = k === 'bad' ? b.phase.map(([w, v]) => [w, v > 0 ? v - 360 : v]) : b.phase;
  const lim = (v) => v.filter(([x, y]) => Math.hypot(x, y) < 60);
  return {
    draw: [{ x: [-4, 4], y: [-3, 3], series: [{ type: 'line', name: 'negative ω', pts: lim(pts.map(([x, y]) => [x, -y])), color: C.pale, width: 2 }, { type: 'line', name: 'positive ω', pts: lim(pts), color: ok ? C.green : C.red, width: 3 }, { type: 'cross', pts: [[-1, 0]], color: C.ink }, { type: 'text', at: [-1, 0.25], text: '−1', align: 'center' }, ...(s.wc ? [{ type: 'line', pts: [[0, 0], resp(s.num, p.den, s.wc)], color: C.amber, width: 3 }] : [])] },
      [{ type: 'line', pts: b.mag, color: C.red, width: 3 }, { type: 'mark', y: 1, label: '1' }, ...(s.wc ? [{ type: 'mark', x: s.wc }] : [])], [{ type: 'line', pts: wrap, color: C.blue, width: 3 }, { type: 'mark', y: -180, label: '−180°' }, ...(s.wc ? [{ type: 'mark', x: s.wc }, { type: 'line', pts: [[s.wc, -180], [s.wc, -180 + s.pm]], color: C.amber, width: 5 }] : [])], [{ type: 'band', x: [0, 9], y: [-9, 9], color: C.red, alpha: 0.08 }, { type: 'cross', pts: s.poles, color: C.red }]],
    read: [['Stable?', ok ? (Math.abs(s.gm - 1) < 1e-6 ? 'on the edge' : 'yes') : `no: ${s.right} poles on the right`], ['Routh says', k === 'lag' ? 'K below 8' : k === 'motor' ? 'K below 6' : 'K above 1'], ['Gain margin', k === 'bad' ? (ok ? `gain may fall ${t(s.gm)}×` : `gain must grow ${t(1 / s.gm)}×`) : ok ? `gain may grow ${t(s.gm)}×` : `gain must fall to ${t(s.gm)} of this`], ['Phase margin', s.pm === null ? 'loop gain never reaches 1' : `${t(s.pm, 0)}°`], ['Turns round −1', `${p.P - s.right || 0} against the clock, needs ${p.P}`.replace('-', '−')]],
  };
});
