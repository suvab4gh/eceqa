import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 'f', label: 'Station you want', value: 1000, min: 550, max: 1600, step: 5, unit: 'kHz' }, { id: 'fi', label: 'Intermediate frequency', value: 455, min: 100, max: 1000, step: 5, unit: 'kHz' }, { id: 'Q', label: 'Q of the input filter', value: 20, min: 2, max: 100, step: 1 }], [{ title: 'Two frequencies that end up at the same place', x: [0, 4000], y: [0, 1.35], xLabel: 'frequency (kHz)', hover: false }], ({ f, fi, Q }, n) => {
  const lo = f + fi, im = f + 2 * fi, g = (x) => 1 / Math.hypot(1, Q * (x / f - f / x)), t = (v, d = 0) => n(tidy(v, d)), stem = (x, h, color, name) => [{ type: 'line', pts: [[x, 0], [x, h]], color, width: 5 }, { type: 'text', at: [x, h + 0.07], text: name, align: 'center' }];
  return {
    draw: [[{ type: 'line', name: 'input filter', pts: curve(g, 60, 4000, 900), color: C.green, width: 2.5 }, ...stem(f, 1, C.blue, 'station'), ...stem(lo, 0.75, C.ink, 'oscillator'), ...stem(im, 1, C.red, 'image'), ...stem(fi, 0.45, C.amber, 'IF'), { type: 'arrow', from: [f, 0.3], to: [fi + 30, 0.3], color: C.blue }, { type: 'arrow', from: [im, 0.18], to: [fi + 30, 0.18], color: C.red }]],
    read: [['Oscillator', `${t(f)} + ${t(fi)} = ${t(lo)} kHz`], ['Image', `${t(f)} + 2 × ${t(fi)} = ${t(im)} kHz`], ['The input filter cuts it by', `${t(-20 * Math.log10(g(im)), 1)} dB`], ['Higher IF', 'image further away, but the IF filter must be sharper']],
  };
});
