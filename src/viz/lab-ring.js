import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

export default circuitPage([{ id: 'N', label: 'Inverters in the ring', value: 5, min: 2, max: 9, step: 1, jump: true }, { id: 'd', label: 'Delay of each', value: 20, min: 5, max: 100, step: 1, unit: 'ps' }, { id: 't', label: 'Time', value: 60, min: 0, max: 400, step: 5, unit: 'ps' }], [11, 3.6], [{ title: 'Voltage at the last inverter', x: [0, 400], y: [-0.2, 1.3], xLabel: 'time (ps)' }], ({ N, d, t }, n) => {
  const odd = N % 2 === 1, x = (i) => 1.4 + (i * 8.6) / N, half = N * d;
  // The edge passes inverter i at i·d, then again N·d later with the opposite sign.
  const level = (i, time) => { const base = i % 2, u = time - (i + 1) * d; if (!odd) return base; return u < 0 ? base : (base + 1 + Math.floor(u / half)) % 2; };
  const front = Math.floor(t / d) % N, wave = [];
  for (let s = 0, last = null; s <= 400; s += 0.5) { const v = level(N - 1, s); if (last !== null && v !== last) wave.push([s, last]); wave.push([s, v]); last = v; }
  return {
    parts: [{ k: 'wire', pts: [[x(N - 1) + 1, 1.4], [10.6, 1.4], [10.6, 3], [0.4, 3], [0.4, 1.4]], color: level(N - 1, t) ? C.red : C.blue }, ...Array.from({ length: N }, (_, i) => [{ k: 'not', at: [x(i), 1.4], color: odd && i === front ? C.amber : C.ink }, { k: 'text', at: [x(i), 0.55], text: String(level(i, t)), bold: true, color: level(i, t) ? C.red : C.blue }]).flat()],
    draw: [[{ type: 'line', pts: wave, color: C.red, width: 2.5 }, { type: 'mark', x: t, label: 'now' }]],
    read: [['Period', odd ? `2 × ${N} × ${d} = ${n(2 * half)} ps` : 'none'], ['Frequency', odd ? `${n(tidy(1000 / (2 * half), 2))} GHz` : 'stuck: 0 and 1 agree all round'], ['Why', odd ? 'an odd ring contradicts itself for ever' : 'an even ring is a memory cell']],
  };
});
