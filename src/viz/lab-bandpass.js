import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const LO = 70, HI = 80, fold = (f, fs) => { const r = f % fs; return r > fs / 2 ? fs - r : r; };

export default flat([{ id: 'fs', label: 'Sampling rate', value: 23, min: 18, max: 180, step: 0.5, unit: 'MHz' }], [{ title: 'A band from 70 to 80 MHz, folded at every multiple of fs/2', x: [0, 100], y: [0, 1.3], xLabel: 'frequency (MHz)', hover: false }], ({ fs }, n) => {
  const h = fs / 2, zone = Math.floor((LO + 1e-9) / h), ok = Math.floor((HI - 1e-9) / h) === zone, a = fold(LO, fs), b = fold(HI, fs), t = (v) => n(tidy(v, 2));
  return {
    draw: [[...Array.from({ length: Math.ceil(100 / h) }, (_, i) => ({ type: 'band', x: [i * h, Math.min(100, (i + 1) * h)], color: i % 2 ? C.axis : C.bg, alpha: 0.25 })), { type: 'line', name: 'the real band', pts: [[LO, 0], [LO, 0.6], [HI, 1], [HI, 0]], color: C.blue, width: 3, fill: 0.25 }, ok ? { type: 'line', name: 'where it lands', pts: [[a, 0], [a, 0.6], [b, 1], [b, 0]], color: C.green, width: 3, fill: 0.3 } : { type: 'line', name: 'it folds onto itself', pts: [[Math.min(a, b), 0], [Math.min(a, b), 0.8], [h, 1], [h, 0]], color: C.red, width: 3, fill: 0.3 }]],
    read: [['Result', ok ? 'clean copy, nothing lost' : 'the band is folded on itself'], ['It lands at', ok ? `${t(Math.min(a, b))} to ${t(Math.max(a, b))} MHz${b < a ? ', mirrored' : ''}` : '–'], ['Lowest rate that works', '2 × 80 ÷ 8 = 20 MHz'], ['Rate by the simple rule', '160 MHz']],
  };
});
