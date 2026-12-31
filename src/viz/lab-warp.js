import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 'w', label: 'Digital cut-off you want', value: 90, min: 5, max: 170, step: 1, unit: '°' }], [{ title: 'How the bilinear transform bends frequency', x: [0, 180], y: [0, 6], xLabel: 'digital frequency ω (degrees per sample)', yLabel: 'analog Ω × T' }], ({ w }, n) => {
  const f = (u) => 2 * Math.tan((u * Math.PI) / 360), s = (w * Math.PI) / 180;
  return {
    draw: [[{ type: 'line', name: 'no bending', pts: [[0, 0], [180, Math.PI]], color: C.pale }, { type: 'line', name: 'ΩT = 2 tan(ω/2)', pts: curve(f, 0, 175), color: C.red, width: 3 }, { type: 'line', pts: [[w, 0], [w, f(w)], [0, f(w)]], color: C.amber, dash: [5, 4] }, { type: 'dots', pts: [[w, f(w)]], color: C.ink, r: 6 }]],
    read: [['Design the analog filter for ΩT =', n(tidy(f(w)))], ['Without this step you would use', n(tidy(s))], ['and the cut-off would land at', `${n(tidy((360 / Math.PI) * Math.atan(s / 2), 1))}°`]],
  };
});
