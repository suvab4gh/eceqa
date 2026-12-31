import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const VT = 0.7;

export default flat([{ id: 'g', label: 'VGS', value: 2, min: 0, max: 3, step: 0.05, unit: 'V' }, { id: 'd', label: 'VDS', value: 0.6, min: 0, max: 3, step: 0.05, unit: 'V' }], [{ title: 'Which region are you in?', x: [0, 3], y: [0, 3], xLabel: 'VDS (V)', yLabel: 'VGS (V)', hover: false }, { title: 'Drain current', x: [0, 3], y: [0, 2.8], xLabel: 'VDS (V)', yLabel: 'mA' }], ({ g, d }, n) => {
  const ov = g - VT, I = (v) => (ov <= 0 ? 0 : v < ov ? ov * v - (v * v) / 2 : (ov * ov) / 2), r = ov <= 0 ? 'cut-off' : d < ov ? 'triode' : 'saturation', t = (v) => n(tidy(v));
  return {
    draw: [[
      { type: 'band', x: [0, 3], y: [0, VT], color: C.axis, alpha: 0.35 }, { type: 'line', quiet: true, pts: [[0, VT], [0, 3], [2.3, 3], [0, VT]], color: C.green, width: 1, fill: 0.22 }, { type: 'line', pts: [[0, VT], [2.3, 3]], color: C.ink, width: 3 }, { type: 'line', pts: [[0, VT], [3, VT]], color: C.ink, width: 3 },
      { type: 'text', at: [1.5, 0.35], text: 'cut-off: no channel' }, { type: 'text', at: [0.62, 2.4], text: 'triode' }, { type: 'text', at: [2.1, 1.5], text: 'saturation' }, { type: 'text', at: [2.3, 2.75], dx: 10, align: 'left', text: 'VDS = VGS − VT' }, { type: 'dots', pts: [[d, g]], color: C.red, r: 8 },
    ], [{ type: 'line', pts: curve(I, 0, 3), color: C.blue, width: 3 }, ov > 0 && { type: 'mark', x: ov, label: 'pinch-off' }, { type: 'dots', pts: [[d, I(d)]], color: C.red, r: 6 }]],
    read: [['Region', r], ['Behaves like', { 'cut-off': 'an open switch', triode: `a resistor, about ${t(ov > d / 2 ? 1 / (ov - d / 2) : 0)} kΩ`, saturation: 'a current source' }[r]], ['Overdrive VGS − VT', `${t(ov)} V`], ['Current (k = 1 mA/V²)', `${t(I(d))} mA`]],
  };
});
