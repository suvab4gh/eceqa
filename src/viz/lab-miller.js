import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([{ id: 'a', label: 'Voltage gain from left end to right end', value: -20, min: -50, max: 1, step: 0.1 }], [{ title: 'Lift the left end of a 1 pF capacitor by 1 V', x: [0, 3], y: [-55, 8], yLabel: 'volts', hover: false }], ({ a }, n) => {
  const low = Math.min(a, -1) * 1.15 - 0.5, t = (v) => n(tidy(v, 2));
  return {
    draw: [{ x: [0, 3], y: [low, Math.max(1.5, -low * 0.12)], series: [{ type: 'line', pts: [[0.6, 0], [0.6, 1]], color: C.blue, width: 14 }, { type: 'line', pts: [[2.4, 0], [2.4, a]], color: C.red, width: 14 }, { type: 'arrow', from: [1.5, a], to: [1.5, 1], color: C.amber }, { type: 'line', pts: [[0.6, 1], [2.4, 1]], color: C.muted, dash: [4, 4] }, { type: 'line', pts: [[0.6, a], [2.4, a]], color: C.muted, dash: [4, 4] }, { type: 'text', at: [1.55, (1 + a) / 2], text: `${t(1 - a)} V across it`, align: 'left' }, { type: 'text', at: [0.7, low * 0.93], text: 'left end' }, { type: 'text', at: [2.1, low * 0.93], text: 'right end' }] }],
    read: [['Voltage across the capacitor', `1 − (${t(a)}) = ${t(1 - a)} V`], ['Charge the left side must give', `${t(1 - a)} pC`], ['So it feels like', `${t(1 - a)} pF to ground`], ['Name', a < -0.05 ? 'Miller effect: the far end runs away' : a > 0.05 ? 'bootstrapping: the far end follows' : 'an ordinary capacitor to ground']],
  };
});
