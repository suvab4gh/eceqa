import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
/** Likeness of two tones h/T apart over one bit of length T, when their phases are locked. */
export const alike = (h) => sinc(2 * h);

export default flat([{ id: 'h', label: 'Tone spacing × bit time', value: 0.5, min: 0, max: 2.5, step: 0.01 }], [{ title: 'Two tones over one bit, and their product', x: [0, 1], y: [-1.2, 1.2], xLabel: 'time ÷ bit time', hover: false }, { title: 'How alike they are', x: [0, 2.5], y: [-0.4, 1.1], xLabel: 'tone spacing × bit time' }], ({ h }, n) => {
  const a = (u) => Math.cos(2 * Math.PI * 4 * u), b = (u) => Math.cos(2 * Math.PI * (4 + h) * u), r = alike(h);
  return {
    draw: [[{ type: 'band', x: [0, 1], y: [-1.2, 1.2], color: C.pale, alpha: 0.05 }, { type: 'line', name: 'tone 0', pts: curve(a, 0, 1), color: C.blue, width: 2 }, { type: 'line', name: 'tone 1', pts: curve(b, 0, 1), color: C.green, width: 2 }, { type: 'line', name: 'product', pts: curve((u) => a(u) * b(u), 0, 1), color: C.red, fill: true, width: 2 }], [{ type: 'line', pts: curve(alike, 0, 2.5), color: C.red, width: 3 }, { type: 'mark', y: 0 }, { type: 'mark', x: 0.5, label: '½: MSK' }, { type: 'dots', pts: [[h, r]], color: C.ink, r: 6 }]],
    read: [['Average product × 2', n(tidy(r, 3)).replace('-', '−')], ['So they are', Math.abs(r) < 0.01 ? 'orthogonal: no confusion' : r > 0 ? 'partly alike: harder to tell' : 'a little opposed: slightly better than orthogonal'], ['Smallest spacing', '1/(2T) with known phase, 1/T without'], ['Used by', 'MSK and GSM at ½, OFDM at 1']],
  };
});
