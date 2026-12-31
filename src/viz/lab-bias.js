import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

export const one = (b) => Math.min(b * 0.01, 1.96), four = (b) => { const Vb = (10 * 10) / 49, Rb = (39 * 10) / 49; return (b * (Vb - 0.7)) / (Rb + (b + 1) * 1.2); };

export default circuitPage([
  { id: 'm', label: 'Bias', value: 'one', options: [['one', 'One base resistor'], ['four', 'Divider and emitter resistor']] }, { id: 'b', label: 'β of the transistor you happen to get', value: 100, min: 40, max: 300, step: 5 },
], [10, 6.4], [{ title: 'Collector current for any β', x: [40, 300], y: [0, 3], xLabel: 'β', yLabel: 'mA' }], ({ m, b }, n) => {
  const f = m === 'one' ? one : four, i = f(b), t = (v) => n(tidy(v, 2)), vce = m === 'one' ? 10 - 5 * i : 10 - (5 + 1.2) * i, sat = m === 'one' && b * 0.01 > 1.96;
  const parts = [{ k: 'supply', at: [6, 1], label: '10 V' }, { k: 'R', a: [6, 1], b: [6, 3], label: '5 kΩ' }, { k: 'npn', at: [6, 4] }, { k: 'supply', at: [3.4, 1], label: '10 V' }, { k: 'R', a: [3.4, 1], b: [3.4, 4], label: m === 'one' ? '930 kΩ' : '39 kΩ', side: -1 }, { k: 'wire', pts: [[3.4, 4], [5, 4]] }, { k: 'flow', pts: [[6, 1], [6, 5]], i: i }, { k: 'flow', pts: [[3.4, 1], [3.4, 4], [5, 4]], i: 0.3 }];
  if (m === 'one') parts.push({ k: 'gnd', at: [6, 5] }); else parts.push({ k: 'R', a: [3.4, 4], b: [3.4, 5.8], label: '10 kΩ', side: -1 }, { k: 'gnd', at: [3.4, 5.8] }, { k: 'R', a: [6, 5], b: [6, 5.8], color: C.red }, { k: 'text', at: [7.1, 5.4], text: '1.2 kΩ', bold: true }, { k: 'gnd', at: [6, 5.8] }, { k: 'dot', at: [3.4, 4] });
  return {
    parts, draw: [[{ type: 'line', name: 'one resistor', pts: curve(one, 40, 300), color: m === 'one' ? C.red : C.pale, width: 3 }, { type: 'line', name: 'divider and RE', pts: curve(four, 40, 300), color: m === 'four' ? C.red : C.pale, width: 3 }, { type: 'dots', pts: [[b, i]], color: C.ink, r: 6 }]],
    read: [['Collector current', `${t(i)} mA`], ['VCE', `${t(vce)} V`], ['State', sat ? 'saturated: useless as an amplifier' : 'active'], ['Why', m === 'one' ? 'current follows β, which nobody controls' : 'RE feeds back: more current lifts the emitter and shuts it down']],
  };
});
