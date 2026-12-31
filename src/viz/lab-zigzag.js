import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([{ id: 'q', label: 'Frequency ÷ cut-off', value: 1.4, min: 1.01, max: 4, step: 0.01 }, { id: 't', label: 'Time', value: 0, min: 0, max: 6, step: 0.02 }], [{ title: 'The pipe from above: two plane waves, bouncing', x: [0, 2.4], y: [-0.2, 1.2], xLabel: 'along the pipe ÷ its width', square: true, hover: false }, { title: 'Speeds ÷ c', x: [1, 4], y: [0, 3], xLabel: 'frequency ÷ cut-off' }], ({ q, t }, n) => {
  // Wave vector (kz, ±kx) with kx = π/a, a = 1. The angle to the axis has cos = β/k = √(1 − 1/q²).
  const kx = Math.PI, k = q * kx, kz = Math.sqrt(k * k - kx * kx), w = k * t, cos = kz / k, th = Math.asin(1 / q), f = (v, d = 2) => n(tidy(v, d)), crest = [], cross = [];
  for (let m = -40; m <= 60; m++) for (const s of [1, -1]) { const c = 2 * Math.PI * m + w; crest.push({ type: 'line', quiet: true, pts: [[(c + (s * kx) / 2) / kz, 0], [(c - (s * kx) / 2) / kz, 1]], color: s > 0 ? C.blue : C.green, width: 2, alpha: 0.7 }); }
  for (let m = -40; m <= 60; m++) cross.push([(2 * Math.PI * m + w) / kz, 0.5]);
  const ray = []; for (let i = 0; i <= 80; i++) ray.push([(i / Math.tan(th)), i % 2]);
  return {
    draw: [[...crest, { type: 'line', pts: [[0, 0], [6, 0]], color: C.ink, width: 5 }, { type: 'line', pts: [[0, 1], [6, 1]], color: C.ink, width: 5 }, { type: 'line', pts: ray, color: C.red, width: 3 }, { type: 'dots', pts: cross.filter((p) => p[0] >= 0 && p[0] <= 6), color: C.amber, r: 7 }], [{ type: 'line', name: 'the pattern, vp', pts: Array.from({ length: 296 }, (_, i) => 1.05 + i / 100).map((x) => [x, 1 / Math.sqrt(1 - 1 / x ** 2)]), color: C.amber, width: 3 }, { type: 'line', name: 'the energy, vg', pts: Array.from({ length: 301 }, (_, i) => 1 + i / 100).map((x) => [x, Math.sqrt(1 - 1 / x ** 2)]), color: C.red, width: 3 }, { type: 'mark', x: q }, { type: 'mark', y: 1, label: 'c' }]],
    read: [['Angle to the axis', `arcsin(fc/f) = ${f((th * 180) / Math.PI, 1)}°`], ['Energy moves on at', `c × ${f(cos)}`], ['The pattern (amber) moves at', `c × ${f(1 / cos)}`], ['Guide wavelength', `${f((2 * Math.PI) / kz)} × the width`], ['At cut-off', 'it bounces straight across and gets nowhere']],
  };
});
