import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 'd', label: 'Delay', value: 0, min: -2, max: 2, step: 0.05, unit: 's' }, { id: 'a', label: 'Squeeze', value: 1, min: 0.5, max: 3, step: 0.05, unit: '×' }, { id: 'f', label: 'Multiply by a tone of', value: 0, min: 0, max: 4, step: 0.05, unit: 'Hz' }], [
  { title: 'Time', x: [-4, 4], y: [-1.2, 1.2], xLabel: 't (s)', hover: false }, { title: 'Size of the spectrum', x: [-6, 6], y: [0, 1.1], xLabel: 'f (Hz)' }, { title: 'Phase of the spectrum', x: [-6, 6], y: [-200, 200], xLabel: 'f (Hz)', yLabel: 'degrees' },
], ({ d, a, f }, n) => {
  const g = (u) => Math.exp(-Math.PI * u * u), G = (v) => g(v / a) / a, x = (t) => g(a * (t - d)) * (f ? Math.cos(2 * Math.PI * f * t) : 1), size = (v) => (f ? 0.5 * (G(v - f) + G(v + f)) : G(v)), near = (v) => (f && v > 0 ? v - f : f ? v + f : v);
  const ph = []; for (let i = 0; i <= 600; i++) { const v = -6 + i / 50; let p = (-360 * near(v) * d) % 360; if (p > 180) p -= 360; if (p < -180) p += 360; const last = ph.findLast((q) => q); if (size(v) < 0.01 || (last && Math.abs(last[1] - p) > 180)) ph.push(null); if (size(v) >= 0.01) ph.push([v, p]); }
  return {
    draw: [[{ type: 'line', pts: curve(x, -4, 4, 900), color: C.blue, width: 2.5 }], [{ type: 'line', name: 'before', pts: curve(g, -6, 6), color: C.pale }, { type: 'line', name: 'now', pts: curve(size, -6, 6, 600), color: C.red, width: 3 }], [{ type: 'line', pts: ph, color: C.amber, width: 3 }]],
    read: [['Delay', d ? 'size unchanged, phase becomes a slope' : 'none, so phase is flat'], ['Squeeze', `spectrum ${n(tidy(a, 2))}× wider and ${n(tidy(a, 2))}× lower`], ['Tone', f ? `two half-size copies at ±${n(tidy(f, 2))} Hz` : 'none']],
  };
});
