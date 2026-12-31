import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { bode, mul, resp } from './lib/poly.js';

const GM = 4e-3, RD = 5000, RIN = 1e6, CGS = 2e-12, CL = 1e-12;
/** Common-source stage: cc in F, rs in Ω, cgd in F. The coupling capacitor is a short by the time the small ones matter. */
export function stage(cc, rs, cgd) {
  const A = GM * RD, rp = (rs * RIN) / (rs + RIN), mid = (A * RIN) / (rs + RIN);
  const high = [1, rp * (CGS + cgd * (1 + A)) + RD * (cgd + CL), rp * RD * (CGS * CL + CGS * cgd + cgd * CL)];
  const num = mul([0, -A * cc * RIN], [1, -cgd / GM]), den = mul([1, cc * (rs + RIN)], high);
  const drop = (lo, hi) => { for (let i = 0; i < 80; i++) { const m = Math.sqrt(lo * hi), g = Math.hypot(...resp([mid], high, 2 * Math.PI * m)); if (g > mid / Math.SQRT2) lo = m; else hi = m; } return lo; };
  return { num, den, mid, low: 1 / (2 * Math.PI * cc * (rs + RIN)), high: drop(1e2, 1e12), cin: CGS + cgd * (1 + A) };
}
const hz = (f, n) => (f >= 1e6 ? `${n(tidy(f / 1e6, 2))} MHz` : f >= 1e3 ? `${n(tidy(f / 1e3, 2))} kHz` : `${n(tidy(f, 2))} Hz`);

export default circuitPage([
  { id: 'cc', label: 'Coupling capacitor', value: 1e-8, min: 1e-10, max: 1e-6, step: 0.1, log: true, unit: 'F' },
  { id: 'rs', label: 'Source resistance', value: 1e4, min: 100, max: 1e5, step: 0.1, log: true, unit: 'Ω' },
  { id: 'cgd', label: 'Gate–drain capacitance', value: 0.5, min: 0, max: 2, step: 0.05, unit: 'pF' },
  { id: 'f', label: 'Test wave', value: 1e4, min: 1, max: 1e8, step: 0.1, log: true, unit: 'Hz' },
], [10.4, 5.6], [{ title: 'Gain against frequency', x: [1, 1e9], y: [0.1, 100], xlog: true, ylog: true, xLabel: 'frequency (Hz)' }, { title: 'A square wave at the test frequency, turned upright', x: [0, 2], y: [-2, 2], xLabel: 'periods' }], ({ cc, rs, cgd, f }, n) => {
  const s = stage(cc, rs, cgd * 1e-12), k = 2 * Math.PI, b = bode(s.num, s.den, k, k * 1e9), harm = [];
  for (let h = 1; h < 120; h += 2) harm.push([h, ...resp(s.num, s.den, k * f * h)]);
  const out = Array.from({ length: 601 }, (_, i) => { const t = i / 300; return [t, harm.reduce((v, [h, re, im]) => v - ((4 / (Math.PI * h)) * (re * Math.sin(k * h * t) + im * Math.cos(k * h * t)) * Math.exp(-((h / 90) ** 2))) / s.mid, 0)]; });
  return {
    parts: [
      { k: 'AC', a: [0.8, 2.8], b: [0.8, 4.8] }, { k: 'R', a: [0.8, 2.8], b: [2.6, 2.8], label: 'Rs' }, { k: 'C', a: [2.6, 2.8], b: [4.2, 2.8], label: 'CC', color: C.blue }, { k: 'wire', pts: [[4.2, 2.8], [5.4, 2.8]] },
      { k: 'nmos', at: [6.4, 2.8] }, { k: 'C', a: [4.8, 2.8], b: [4.8, 4.8], label: 'Cgs', side: -1, color: C.muted }, { k: 'wire', pts: [[4.8, 2.8], [4.8, 1.8]], color: C.red }, { k: 'C', a: [4.8, 1.8], b: [6.4, 1.8], label: 'Cgd', color: C.red },
      { k: 'supply', at: [6.4, 0.7], label: '' }, { k: 'R', a: [6.4, 0.7], b: [6.4, 1.8], label: 'RD' }, { k: 'wire', pts: [[6.4, 1.8], [9, 1.8]] }, { k: 'open', at: [9, 1.8] }, { k: 'text', at: [9.3, 1.8], text: 'out', align: 'start', bold: true }, { k: 'C', a: [8.2, 1.8], b: [8.2, 4.8], label: 'CL', color: C.muted },
      { k: 'wire', pts: [[6.4, 3.8], [6.4, 4.8]] }, { k: 'wire', pts: [[0.8, 4.8], [8.2, 4.8]] }, { k: 'gnd', at: [3.4, 4.8] }, { k: 'dot', at: [4.8, 2.8] }, { k: 'dot', at: [6.4, 1.8] },
    ],
    draw: [[{ type: 'band', x: [s.low, s.high], y: [0.1, 100], color: C.green, alpha: 0.1 }, { type: 'line', pts: b.mag.map(([w, m]) => [w / k, m]), color: C.red, width: 3 }, { type: 'mark', x: s.low }, { type: 'mark', x: s.high }, { type: 'dots', pts: [[f, Math.hypot(...resp(s.num, s.den, k * f))]], color: C.ink, r: 6 }], [{ type: 'line', name: 'perfect', pts: [[0, 0], [0, 1], [0.5, 1], [0.5, -1], [1, -1], [1, 1], [1.5, 1], [1.5, -1], [2, -1]], color: C.pale }, { type: 'line', name: 'out', pts: out, color: C.red, width: 2 }]],
    read: [['Gain in the middle', `−${n(tidy(s.mid, 1))}`], ['Works from', hz(s.low, n)], ['up to', hz(s.high, n)], ['The gate feels', `${n(tidy(s.cin * 1e12, 1))} pF, though Cgs is only 2`]],
  };
});
