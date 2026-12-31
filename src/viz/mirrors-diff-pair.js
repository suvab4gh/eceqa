import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

const RD = 5; // kΩ
/** Currents (mA) of a MOS pair with tail current I (mA) and k = µCoxW/L (mA/V²), for a difference v in volts. */
export function pair(v, I, k) {
  const edge = Math.sqrt((2 * I) / k), d = Math.abs(v) >= edge ? Math.sign(v) * I : 0.5 * k * v * Math.sqrt((4 * I) / k - v * v);
  return { a: (I + d) / 2, b: (I - d) / 2, edge, gm: Math.sqrt(k * I) };
}

export default circuitPage([
  { id: 'v', label: 'Difference v1 − v2', value: 0, min: -600, max: 600, step: 5, unit: 'mV' }, { id: 'I', label: 'Tail current', value: 0.4, min: 0.05, max: 1, step: 0.05, unit: 'mA' },
  { id: 'k', label: 'k = µCoxW/L', value: 10, min: 1, max: 40, step: 1, unit: 'mA/V²' }, { id: 'rss', label: 'Resistance of the tail source', value: 100, min: 1, max: 10000, step: 0.1, log: true, unit: 'kΩ' },
], [10, 6.6], [{ title: 'Who gets the current?', x: [-600, 600], y: [0, 1.1], xLabel: 'v1 − v2 (mV)', yLabel: 'mA' }, { title: 'Difference between the outputs (V)', x: [-600, 600], y: [-6, 6], xLabel: 'v1 − v2 (mV)' }], ({ v, I, k, rss }, n) => {
  const s = pair(v / 1000, I, k), t = (x, d = 3) => n(tidy(x, d)), swing = I * RD * 1.15, f = (key) => curve((x) => pair(x / 1000, I, k)[key], -600, 600), cm = s.gm * rss;
  return {
    parts: [
      { k: 'supply', at: [3, 0.9], label: '' }, { k: 'supply', at: [7, 0.9], label: '' }, { k: 'R', a: [3, 0.9], b: [3, 2.2], label: '5 kΩ', side: -1 }, { k: 'R', a: [7, 0.9], b: [7, 2.2], label: '5 kΩ' }, { k: 'nmos', at: [3, 3.2], color: C.blue }, { k: 'nmos', at: [7, 3.2], color: C.red },
      { k: 'text', at: [1.6, 3.2], text: 'v1', bold: true }, { k: 'text', at: [5.6, 3.2], text: 'v2', bold: true }, { k: 'wire', pts: [[3, 4.2], [7, 4.2]] }, { k: 'I', a: [5, 4.2], b: [5, 6], label: `${n(I)} mA` }, { k: 'gnd', at: [5, 6] }, { k: 'dot', at: [5, 4.2] },
      { k: 'flow', pts: [[3, 0.9], [3, 4.2], [5, 4.2]], i: (2 * s.a) / I, color: C.blue }, { k: 'flow', pts: [[7, 0.9], [7, 4.2], [5, 4.2]], i: (2 * s.b) / I, color: C.red }, { k: 'flow', pts: [[5, 4.2], [5, 6]], i: 2 },
    ],
    draw: [{ x: [-600, 600], y: [0, I * 1.12], series: [{ type: 'line', name: 'left', pts: f('a'), color: C.blue, width: 3 }, { type: 'line', name: 'right', pts: f('b'), color: C.red, width: 3 }, { type: 'mark', x: -1000 * s.edge }, { type: 'mark', x: 1000 * s.edge, label: 'all on one side' }, { type: 'dots', pts: [[v, s.a], [v, s.b]], color: C.ink, r: 5 }] }, { x: [-600, 600], y: [-swing, swing], series: [{ type: 'line', pts: curve((x) => { const q = pair(x / 1000, I, k); return RD * (q.b - q.a); }, -600, 600), color: C.green, width: 3 }, { type: 'dots', pts: [[v, RD * (s.b - s.a)]], color: C.ink, r: 5 }] }],
    read: [['Currents', `${t(s.a)} and ${t(s.b)} mA`], ['Gain for a small difference', `gm RD = ${t(s.gm * RD, 1)}`], ['Gain for both together, one output', t(RD / (1 / s.gm + 2 * rss), 4)], ['Rejection, one output', `gm RSS ≈ ${t(20 * Math.log10(cm + 0.5), 1)} dB`], ['Steering is complete at', `±√2 × ${t(1000 * Math.sqrt(I / k), 0)} mV`]],
  };
});
