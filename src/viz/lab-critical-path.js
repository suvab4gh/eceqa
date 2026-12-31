import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

/** Arrival times (ns) in a small network whose gate g4 has a delay of d. */
export function arrive(d) {
  const g1 = 2, g2 = 1, g3 = 3 + Math.max(g1, g2), g4 = d + g2, g5 = 1 + Math.max(g3, g4);
  return { g1, g2, g3, g4, g5, top: g3 >= g4, low: g4 >= g3 };
}

export default circuitPage([{ id: 'd', label: 'Delay of gate 4', value: 6, min: 1, max: 8, step: 0.5, unit: 'ns' }], [11, 5], [{ title: 'Delay of the whole block (ns)', x: [1, 8], y: [0, 12], xLabel: 'delay of gate 4 (ns)' }], ({ d }, n) => {
  const s = arrive(d), hot = (on) => (on ? C.red : C.ink), box = (x, y, name, own, t, on) => [{ k: 'block', at: [x, y], w: 1.6, h: 1, label: `gate ${name}\n${n(own)} ns`, color: hot(on), ink: hot(on) }, { k: 'text', at: [x, y - 0.75], text: `ready at ${n(t)}`, color: hot(on), bold: on }], w = (on, ...pts) => ({ k: 'wire', pts, color: hot(on) });
  return {
    parts: [w(s.top, [0.5, 1.4], [1.4, 1.4]), w(s.low, [0.5, 3.8], [1.4, 3.8]), ...box(2.2, 1.4, 1, 2, s.g1, s.top), ...box(2.2, 3.8, 2, 1, s.g2, s.low), w(s.top, [3, 1.4], [4.7, 1.4]), w(false, [3, 3.8], [3.8, 3.8], [3.8, 1.7], [4.7, 1.7]), w(s.low, [3, 3.8], [4.7, 3.8]), ...box(5.5, 1.4, 3, 3, s.g3, s.top), ...box(5.5, 3.8, 4, d, s.g4, s.low), w(s.top, [6.3, 1.4], [7.4, 1.4], [7.4, 2.4], [8, 2.4]), w(s.low, [6.3, 3.8], [7.4, 3.8], [7.4, 2.8], [8, 2.8]), ...box(8.8, 2.6, 5, 1, s.g5, true), w(true, [9.6, 2.6], [10.6, 2.6])],
    draw: [[{ type: 'line', pts: [[1, arrive(1).g5], [4, arrive(4).g5], [8, arrive(8).g5]], color: C.red, width: 3 }, { type: 'dots', pts: [[d, s.g5]], color: C.ink, r: 6 }]],
    read: [['Critical path', s.top && s.low ? 'both, equally' : s.top ? '1 → 3 → 5' : '2 → 4 → 5'], ['Block is ready after', `${n(s.g5)} ns`], ['Slack of the other path', `${n(Math.abs(s.g3 - s.g4))} ns`], ['Speed up gate 4?', s.low && !s.top ? 'yes, it helps' : 'no use: it is not on the critical path']],
  };
});
