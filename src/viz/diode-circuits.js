import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const VD = 0.7, F = 50, R = 1000, N = 1200;
/** 60 ms of each circuit, with diodes that drop 0.7 V and a 1 kΩ load. cap in µF, bias in V. */
export function run(k, vm, cap, bias) {
  const dt = 0.06 / N, keep = cap > 0 ? Math.exp(-dt / (R * cap * 1e-6)) : 0, vin = [], out = [];
  let v = 0, shift = 0;
  for (let i = 0; i <= N; i++) {
    const t = i * dt, x = vm * Math.sin(2 * Math.PI * F * t);
    if (k === 'half') v = Math.max(x - VD, v * keep, 0);
    else if (k === 'bridge') v = Math.max(Math.abs(x) - 2 * VD, v * keep, 0);
    else if (k === 'clip') v = Math.max(-bias - VD, Math.min(bias + VD, x));
    else { shift = Math.max(shift, -x - VD); v = x + shift; }
    vin.push([1000 * t, x]); out.push([1000 * t, v]);
  }
  const lastCycle = out.slice((2 * N) / 3).map((p) => p[1]);
  return { vin, out, mean: lastCycle.reduce((s, y) => s + y, 0) / lastCycle.length, top: Math.max(...lastCycle), low: Math.min(...lastCycle) };
}

const rect = (p) => p.k === 'half' || p.k === 'bridge';
const source = [{ k: 'AC', a: [1, 1.2], b: [1, 4.2], label: 'in', side: -1 }];
const PARTS = {
  half: (cap) => [...source, { k: 'D', a: [1, 1.2], b: [5, 1.2] }, { k: 'wire', pts: [[5, 1.2], [8, 1.2]] }, { k: 'wire', pts: [[1, 4.2], [8, 4.2]] }, cap && { k: 'C', a: [5.6, 1.2], b: [5.6, 4.2], label: `${cap} µF` }, { k: 'R', a: [8, 1.2], b: [8, 4.2], label: '1 kΩ' }, { k: 'gnd', at: [5, 4.2] }, { k: 'flow', pts: [[1, 1.2], [8, 1.2], [8, 4.2], [1, 4.2]], i: 1 }],
  bridge: (cap) => [{ k: 'AC', a: [1, 0.8], b: [1, 4.2], label: 'in', side: -1 }, { k: 'wire', pts: [[1, 0.8], [4, 0.8]] }, { k: 'wire', pts: [[1, 4.2], [4, 4.2]] }, { k: 'D', a: [2.3, 2.5], b: [4, 0.8] }, { k: 'D', a: [2.3, 2.5], b: [4, 4.2] }, { k: 'D', a: [4, 0.8], b: [5.7, 2.5] }, { k: 'D', a: [4, 4.2], b: [5.7, 2.5] }, { k: 'wire', pts: [[5.7, 2.5], [6.2, 2.5], [6.2, 1.2], [8.6, 1.2]] }, { k: 'wire', pts: [[2.3, 2.5], [1.8, 2.5], [1.8, 5], [8.6, 5], [8.6, 4.2]] }, { k: 'R', a: [8.6, 1.2], b: [8.6, 4.2], label: '1 kΩ' }, cap && { k: 'C', a: [6.9, 1.2], b: [6.9, 5], label: `${cap} µF` }, { k: 'gnd', at: [5, 5] }, { k: 'flow', pts: [[1, 0.8], [4, 0.8], [5.7, 2.5], [6.2, 2.5], [6.2, 1.2], [8.6, 1.2], [8.6, 5], [1.8, 5], [1.8, 2.5], [2.3, 2.5], [4, 4.2], [1, 4.2]], i: 1 }],
  clip: (cap, bias) => [...source, { k: 'R', a: [1, 1.2], b: [3.6, 1.2], label: 'R' }, { k: 'wire', pts: [[3.6, 1.2], [8.6, 1.2]] }, { k: 'wire', pts: [[1, 4.6], [7, 4.6]] }, { k: 'wire', pts: [[1, 4.2], [1, 4.6]] }, { k: 'D', a: [4.6, 1.2], b: [4.6, 2.6] }, { k: 'V', a: [4.6, 2.6], b: [4.6, 4.6], label: `${bias} V` }, { k: 'D', a: [7, 2.6], b: [7, 1.2] }, { k: 'V', a: [7, 4.6], b: [7, 2.6], label: `${bias} V` }, { k: 'open', at: [8.6, 1.2] }, { k: 'text', at: [8.9, 1.2], text: 'out', align: 'start', bold: true }, { k: 'gnd', at: [3, 4.6] }],
  clamp: () => [...source, { k: 'C', a: [1, 1.2], b: [4.4, 1.2], label: 'C, large' }, { k: 'wire', pts: [[4.4, 1.2], [7.6, 1.2]] }, { k: 'wire', pts: [[1, 4.2], [7.6, 4.2]] }, { k: 'D', a: [4.8, 4.2], b: [4.8, 1.2] }, { k: 'R', a: [7.6, 1.2], b: [7.6, 4.2], label: 'large' }, { k: 'gnd', at: [3, 4.2] }],
};

export default circuitPage([
  { id: 'k', label: 'Circuit', value: 'half', options: [['half', 'Half-wave'], ['bridge', 'Bridge'], ['clip', 'Clipper'], ['clamp', 'Clamp']] },
  { id: 'vm', label: 'Peak input', value: 10, min: 1, max: 20, step: 0.5, unit: 'V' },
  { id: 'cap', label: 'Smoothing capacitor', value: 0, min: 0, max: 200, step: 5, unit: 'µF', when: rect },
  { id: 'bias', label: 'Batteries', value: 3, min: 0, max: 8, step: 0.5, unit: 'V', when: (p) => p.k === 'clip' },
], [10, 5.6], [{ title: 'Voltage', x: [0, 60], y: [-12, 12], xLabel: 'time (ms)' }, { title: 'Output against input', x: [-12, 12], y: [-12, 12], xLabel: 'input (V)' }], ({ k, vm, cap, bias }, n) => {
  const s = run(k, vm, cap, bias), t = (v) => n(tidy(v, 2)), top = k === 'clamp' ? 2.1 * vm : 1.15 * vm, span = [Math.max(-1.15 * vm, -20), top];
  const last = (2 * N) / 3, loop = s.out.slice(last).map((p, i) => [s.vin[last + i][1], p[1]]);
  return {
    parts: PARTS[k](cap, bias),
    draw: [{ x: [0, 60], y: span, series: [{ type: 'line', name: 'in', pts: s.vin, color: C.blue, width: 1.5 }, { type: 'line', name: 'out', pts: s.out, color: C.red, width: 3 }, ...(rect({ k }) ? [{ type: 'mark', y: s.mean, label: 'average' }] : [])] }, { x: [-1.15 * vm, 1.15 * vm], y: span, series: [{ type: 'line', pts: loop, color: C.red, width: 3 }] }],
    read: rect({ k }) ? [['Average output', `${t(s.mean)} V`], ['Ripple', `${t(s.top - s.low)} V`], ['Worst reverse voltage on a diode', `${t(k === 'bridge' ? vm - VD : cap ? s.top + vm : vm)} V`], ['Ripple beats at', k === 'bridge' ? '100 Hz' : '50 Hz']] : k === 'clip' ? [['Flat above', `${t(bias + VD)} V`], ['and below', `${t(-bias - VD)} V`], ['Between them', 'both diodes are off: out = in']] : [['Capacitor holds', `${t(Math.max(0, vm - VD))} V`], ['Output runs from', `${t(s.low)} to ${t(s.top)} V`], ['Shape', 'unchanged, only lifted']],
  };
});
