import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const N = 1600, rough = (i) => 0.5 * Math.sin(1.7 * i) + 0.3 * Math.sin(0.61 * i + 1) + 0.2 * Math.sin(4.3 * i);
/** Inverting Schmitt trigger, ±10 V out, two slow cycles of a 6 V sine with noise. */
export function schmitt(b, noise) {
  const vin = [], out = [];
  let v = 10, flips = 0;
  for (let i = 0; i <= N; i++) {
    const t = (2 * i) / N, x = 6 * Math.sin(2 * Math.PI * t) + noise * rough(i), was = v;
    if (x > 10 * b) v = -10; else if (x < -10 * b) v = 10;
    if (v !== was) flips++;
    vin.push([t, x]); out.push([t, v]);
  }
  return { vin, out, flips };
}
/** Relaxation oscillator: the period in units of RC. */
export const period = (b) => 2 * Math.log((1 + b) / (1 - b));

const common = [{ k: 'opamp', at: [6, 2.6] }, { k: 'wire', pts: [[7.5, 2.6], [9.2, 2.6]] }, { k: 'open', at: [9.2, 2.6] }, { k: 'dot', at: [8, 2.6] }];
const divider = [{ k: 'wire', pts: [[4.5, 3.1], [4, 3.1], [4, 4.7]] }, { k: 'R', a: [4, 4.7], b: [8, 4.7], label: 'R2' }, { k: 'wire', pts: [[8, 4.7], [8, 2.6]] }, { k: 'R', a: [4, 4.7], b: [4, 6.3], label: 'R1' }, { k: 'gnd', at: [4, 6.3] }, { k: 'dot', at: [4, 4.7] }];
const PARTS = {
  schmitt: [...common, ...divider, { k: 'wire', pts: [[2, 2.1], [4.5, 2.1]] }, { k: 'open', at: [2, 2.1] }, { k: 'text', at: [1.7, 2.1], text: 'in', align: 'end', bold: true }],
  relax: [...common, ...divider, { k: 'wire', pts: [[2.2, 2.1], [4.5, 2.1]] }, { k: 'C', a: [2.2, 2.1], b: [2.2, 5], label: 'C', side: -1 }, { k: 'gnd', at: [2.2, 5] }, { k: 'wire', pts: [[3.4, 2.1], [3.4, 0.8]] }, { k: 'R', a: [3.4, 0.8], b: [8, 0.8], label: 'R' }, { k: 'wire', pts: [[8, 0.8], [8, 2.6]] }, { k: 'dot', at: [3.4, 2.1] }],
  wien: [...common, { k: 'wire', pts: [[4.5, 2.1], [3.4, 2.1], [3.4, 0.8]] }, { k: 'R', a: [3.4, 0.8], b: [8, 0.8], label: 'sets the gain K' }, { k: 'wire', pts: [[8, 0.8], [8, 4.7]] }, { k: 'R', a: [3.4, 2.1], b: [1, 2.1] }, { k: 'gnd', at: [1, 2.1] }, { k: 'dot', at: [3.4, 2.1] }, { k: 'wire', pts: [[4.5, 3.1], [4, 3.1], [4, 4.7]] }, { k: 'C', a: [4, 4.7], b: [6, 4.7], label: 'C', color: C.red }, { k: 'R', a: [6, 4.7], b: [8, 4.7], label: 'R', color: C.red }, { k: 'R', a: [4, 4.7], b: [4, 6.3], label: 'R', color: C.red }, { k: 'wire', pts: [[4, 4.7], [2.6, 4.7]], color: C.red }, { k: 'C', a: [2.6, 4.7], b: [2.6, 6.3], label: 'C', side: -1, color: C.red }, { k: 'gnd', at: [4, 6.3] }, { k: 'gnd', at: [2.6, 6.3] }],
};

export default circuitPage([
  { id: 'k', label: 'Circuit', value: 'schmitt', options: [['schmitt', 'Schmitt trigger'], ['relax', 'Square-wave oscillator'], ['wien', 'Wien sine oscillator']] },
  { id: 'b', label: 'Share fed back, R1/(R1 + R2)', value: 0.2, min: 0, max: 0.8, step: 0.01, when: (p) => p.k !== 'wien' }, { id: 'noise', label: 'Noise on the input', value: 1, min: 0, max: 3, step: 0.1, unit: 'V', when: (p) => p.k === 'schmitt' },
  { id: 'rc', label: 'RC', value: 1, min: 0.2, max: 5, step: 0.1, unit: 'ms', when: (p) => p.k !== 'schmitt' }, { id: 'K', label: 'Gain K', value: 3.05, min: 2.7, max: 3.4, step: 0.01, when: (p) => p.k === 'wien' },
], [10, 7.2], [{ title: 'Voltages', x: [0, 2], y: [-12, 12] }, { title: 'Output against input', x: [-12, 12], y: [-12, 12] }], ({ k, b, noise, rc, K }, n) => {
  const t = (v, d = 2) => n(tidy(v, d));
  if (k === 'schmitt') {
    const s = schmitt(b, noise), h = 10 * b;
    return {
      parts: PARTS.schmitt, draw: [{ x: [0, 2], y: [-12, 12], xLabel: 'cycles', series: [{ type: 'line', name: 'in', pts: s.vin, color: C.blue, width: 1.5 }, { type: 'line', name: 'out', pts: s.out, color: C.red, width: 2.5 }, { type: 'mark', y: h }, { type: 'mark', y: -h }] }, { title: 'Output against input', x: [-9, 9], y: [-12, 12], series: [{ type: 'line', pts: [[-9, 10], [h, 10], [h, -10]], color: C.red, width: 3 }, { type: 'line', pts: [[9, -10], [-h, -10], [-h, 10]], color: C.blue, width: 3 }] }],
      read: [['Flips down above', `${t(h)} V`], ['Flips up below', `${t(-h)} V`], ['Dead zone', `${t(2 * h)} V`], ['Flips in two cycles', `${s.flips} (a clean one needs 4)`]],
    };
  }
  if (k === 'relax') {
    const T = Math.max(period(b), 1e-6), x = b < 0.005, vc = [], vo = [];
    for (let i = 0; i <= 900; i++) { const u = (i / 900) * 20, z = u / rc, half = Math.floor(z / (T / 2)), into = z - (half * T) / 2, up = half % 2 === 0; if (!x) { vc.push([u, (up ? 1 : -1) * (10 - 10 * (1 + b) * Math.exp(-into))]); vo.push([u, up ? 10 : -10]); } }
    return {
      parts: PARTS.relax, draw: [{ x: [0, 20], y: [-12, 12], xLabel: 'time (ms)', series: [{ type: 'line', name: 'out', pts: vo, color: C.red, width: 2 }, { type: 'line', name: 'capacitor', pts: vc, color: C.blue, width: 3 }, { type: 'mark', y: 10 * b }, { type: 'mark', y: -10 * b }] }, { title: 'Output against capacitor voltage', x: [-12, 12], y: [-12, 12], series: [{ type: 'line', pts: [[-10 * b, 10], [10 * b, 10], [10 * b, -10], [-10 * b, -10], [-10 * b, 10]], color: C.red, width: 3 }] }],
      read: [['Capacitor swings between', `±${t(10 * b)} V`], ['Period', x ? 'nothing to swing between' : `2RC ln((1 + β)/(1 − β)) = ${t(T * rc)} ms`], ['Frequency', x ? '' : `${t(1000 / (T * rc), 0)} Hz`]],
    };
  }
  const s = (K - 3) / 2, w = Math.sqrt(1 - s * s), pts = Array.from({ length: 1601 }, (_, i) => { const u = i * 0.05, a = Math.exp(Math.min(s * u, 9)) * (s < 0 ? 5 : 0.3); return [u * rc, Math.max(-10, Math.min(10, a * Math.cos(w * u)))]; });
  return {
    parts: PARTS.wien, draw: [{ x: [0, 80 * rc], y: [-12, 12], xLabel: 'time (ms)', series: [{ type: 'line', name: 'out', pts, color: C.red, width: 1.5 }] }, { title: 'Its two poles, × 1/RC', x: [-0.4, 0.4], y: [-1.4, 1.4], series: [{ type: 'band', x: [0, 0.4], y: [-1.4, 1.4], color: C.red, alpha: 0.08 }, { type: 'cross', pts: [[s, w], [s, -w]], color: C.red }] }],
    read: [['Frequency', `1/(2πRC) = ${t(1000 / (2 * Math.PI * rc), 0)} Hz`], ['Loop gain', `${t(K)} ÷ 3 = ${t(K / 3, 3)}`], ['So it', K < 2.995 ? 'dies away' : K > 3.005 ? 'grows until the supply clips it' : 'neither grows nor dies']],
  };
});
