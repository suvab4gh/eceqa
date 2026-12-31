import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

export default circuitPage([
  { id: 'form', label: 'Draw as', value: 'y', options: [['y', 'Star (T)'], ['d', 'Delta (Π)']] },
  { id: 'port', label: 'Port 2', value: 'open', options: [['open', 'Left open'], ['short', 'Shorted']] },
  { id: 'a', label: 'Ra', value: 10, min: 1, max: 50, step: 1, unit: 'Ω' },
  { id: 'b', label: 'Rb', value: 20, min: 1, max: 50, step: 1, unit: 'Ω' },
  { id: 'c', label: 'Rc', value: 30, min: 1, max: 50, step: 1, unit: 'Ω' },
], [10, 5.6], [
  { title: 'Resistance seen at port 1', x: [0, 100], y: [0, 80], xLabel: 'load on port 2 (Ω)', yLabel: 'input resistance (Ω)' },
], ({ form, port, a, b, c }, n) => {
  const t = (v) => n(tidy(v, 2)), N = a * b + b * c + c * a, Rab = N / c, Rac = N / b, Rbc = N / a, short = port === 'short';
  const z11 = a + c, z22 = b + c, z = c, dz = z11 * z22 - z * z, Rin = (RL) => a + (c * (b + RL)) / (b + c + RL), in1 = short ? Rin(0) : z11;
  const I1 = 1, I2 = short ? c / (b + c) : 0, f = 1.6, top = 1.6, bot = 4.4;
  const ends = [
    { k: 'open', at: [1, top] }, { k: 'open', at: [1, bot] }, { k: 'open', at: [9, top] }, { k: 'open', at: [9, bot] }, { k: 'text', at: [0.55, 3], text: 'port 1' }, { k: 'text', at: [9.5, 3], text: 'port 2' },
    { k: 'wire', pts: [[1.1, bot], [8.9, bot]] }, short && { k: 'wire', pts: [[8.9, top], [8.9, bot]], color: C.red },
  ];
  const parts = form === 'y' ? [...ends,
    { k: 'R', a: [1.1, top], b: [5, top], label: `Ra ${t(a)}` }, { k: 'R', a: [5, top], b: [8.9, top], label: `Rb ${t(b)}` }, { k: 'R', a: [5, top], b: [5, bot], label: `Rc ${t(c)}`, color: C.amber }, { k: 'dot', at: [5, top] }, { k: 'dot', at: [5, bot] },
    { k: 'flow', pts: [[1.1, top], [5, top]], i: f * I1 }, { k: 'flow', pts: [[5, top], [5, bot]], i: f * (I1 - I2) }, { k: 'flow', pts: [[5, top], [8.9, top], [8.9, bot], [5, bot]], i: f * I2 }, { k: 'flow', pts: [[5, bot], [1.1, bot]], i: f },
  ] : [...ends,
    { k: 'wire', pts: [[1.1, top], [3, top]] }, { k: 'wire', pts: [[7, top], [8.9, top]] }, { k: 'R', a: [3, top], b: [7, top], label: `Rab ${t(Rab)}` }, { k: 'R', a: [3, top], b: [3, bot], label: `Rac ${t(Rac)}`, color: C.amber }, { k: 'R', a: [7, top], b: [7, bot], label: `Rbc ${t(Rbc)}`, color: C.amber, side: -1 },
    ...[[3, top], [3, bot], [7, top], [7, bot]].map((at) => ({ k: 'dot', at })), { k: 'flow', pts: [[1.1, top], [3, top]], i: f },
    { k: 'flow', pts: [[3, top], [3, bot]], i: (f * in1) / Rac }, { k: 'flow', pts: [[3, top], [7, top]], i: f * (1 - in1 / Rac) }, { k: 'flow', pts: short ? [[7, top], [8.9, top], [8.9, bot], [7, bot]] : [[7, top], [7, bot]], i: f * (1 - in1 / Rac) }, { k: 'flow', pts: [[7, bot], [3, bot]], i: f * (1 - in1 / Rac) }, { k: 'flow', pts: [[3, bot], [1.1, bot]], i: f },
  ];
  return {
    parts,
    draw: [{ series: [{ type: 'mark', y: z11, label: 'open: z₁₁' }, { type: 'mark', y: Rin(0), label: 'short: 1/y₁₁' }, { type: 'line', pts: curve(Rin, 0, 100), color: C.blue }], x: [0, 100], y: [0, z11 * 1.2] }],
    read: [
      ['Seen at port 1 now', `${t(in1)} Ω`], ['z (Ω)', `${t(z11)}, ${t(z)}; ${t(z)}, ${t(z22)}`], ['y (mS)', `${t((1000 * z22) / dz)}, ${t((-1000 * z) / dz)}; ${t((-1000 * z) / dz)}, ${t((1000 * z11) / dz)}`],
      ['h', `${t(dz / z22)} Ω, ${t(z / z22)}; ${t(-z / z22)}, ${t(1000 / z22)} mS`], ['ABCD', `${t(z11 / z)}, ${t(dz / z)} Ω; ${t(1000 / z)} mS, ${t(z22 / z)}`],
    ],
  };
});
