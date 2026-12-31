import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

/** Every way of naming one mismatch. */
export const names = (g) => ({ rl: -20 * Math.log10(g), vswr: (1 + g) / (1 - g), power: 1 - g * g, ml: -10 * Math.log10(1 - g * g) });

export default flat([{ id: 'g', label: 'Size of Γ', value: 0.33, min: 0.01, max: 0.95, step: 0.01 }, { id: 'p', label: 'Phase of Γ', value: 0, min: -180, max: 180, step: 5, unit: '°' }], [{ title: 'Height of the voltage along the line', x: [0, 1.5], y: [0, 2.05], xLabel: 'distance from the load ÷ wavelength' }, { title: 'Return loss (dB) against VSWR', x: [1, 6], y: [0, 40], xLabel: 'VSWR' }], ({ g, p }, n) => {
  const m = names(g), f = (v, d = 2) => n(tidy(v, d)), h = (d) => { const a = (p * Math.PI) / 180 - 4 * Math.PI * d; return Math.hypot(1 + g * Math.cos(a), g * Math.sin(a)); };
  return {
    draw: [[{ type: 'mark', y: 1 + g, label: 'largest: 1 + |Γ|' }, { type: 'mark', y: 1 - g, label: 'smallest: 1 − |Γ|' }, { type: 'line', pts: curve(h, 0, 1.5), color: C.red, width: 3 }], [{ type: 'line', pts: curve((s) => -20 * Math.log10((s - 1) / (s + 1)), 1.02, 6), color: C.blue, width: 3 }, { type: 'dots', pts: m.vswr <= 6 ? [[m.vswr, m.rl]] : [], color: C.ink, r: 6 }]],
    read: [['|S₁₁| = |Γ|', f(g)], ['Return loss', `${f(m.rl, 1)} dB`], ['VSWR', f(m.vswr)], ['Power that goes in', `${f(100 * m.power, 1)}%`], ['Mismatch loss', `${f(m.ml)} dB`]],
  };
});
