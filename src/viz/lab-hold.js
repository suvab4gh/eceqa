import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const input = (t) => 0.5 + 0.42 * Math.sin(2 * Math.PI * t * 0.17 + 0.3) + 0.06 * Math.sin(2 * Math.PI * t * 0.45);

export default flat([{ id: 'tau', label: 'RC of switch and capacitor, as a share of the open time', value: 0.1, min: 0.02, max: 1, step: 0.01 }, { id: 'leak', label: 'Leak while holding', value: 0, min: 0, max: 0.3, step: 0.01, unit: 'V' }, { id: 'N', label: 'Bits of the converter behind it', value: 8, min: 4, max: 16, step: 1 }], [{ title: 'Follow, then hold (V)', x: [0, 8], y: [0, 1.1], xLabel: 'clock periods' }], ({ tau, leak, N }, n) => {
  const pts = [], RC = tau * 0.5, h = 0.004;
  let v = 0;
  for (let t = 0; t <= 8; t += h) { if (t % 1 < 0.5) v += (1 - Math.exp(-h / RC)) * (input(t) - v); else v -= (leak / 0.5) * h * 0.999; pts.push([t, Math.max(0, v)]); }
  const left = Math.exp(-1 / tau), need = 0.693 * (N + 1);
  return {
    draw: [[...Array.from({ length: 8 }, (_, i) => ({ type: 'band', x: [i, i + 0.5], y: [0, 1.1], color: C.green, alpha: 0.08 })), { type: 'line', name: 'input', pts: curve(input, 0, 8), color: C.blue, width: 2 }, { type: 'line', name: 'on the capacitor', pts, color: C.red, width: 3 }]],
    read: [['Error left when it closes', `${n(+(100 * left).toPrecision(2))}% of the jump`], ['For half a step at this many bits', `needs ${n(tidy(need, 1))} RC`], ['You give it', `${n(tidy(1 / tau, 1))} RC: ${1 / tau >= need ? 'enough' : 'too short'}`], ['While held', leak ? `sinks ${n(leak)} V` : 'steady']],
  };
});
