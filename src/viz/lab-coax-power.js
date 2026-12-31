import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

/** Share of the power that flows between the inner conductor (radius 1) and radius r, when the shield is at b. */
export const share = (r, b) => Math.log(r) / Math.log(b);
const ring = (r) => Array.from({ length: 73 }, (_, i) => [r * Math.cos((i * Math.PI) / 36), r * Math.sin((i * Math.PI) / 36)]);

export default flat([{ id: 'b', label: 'Shield radius ÷ wire radius', value: 3.5, min: 1.5, max: 6, step: 0.1 }, { id: 'r', label: 'Count the power out to radius', value: 2, min: 1, max: 6, step: 0.05 }], [{ title: 'Cable seen from the end: E, H and the power towards you', x: [-7, 7], y: [-6.4, 6.4], square: true, axes: false, hover: false }, { title: 'Power per area, E × H', x: [1, 6], y: [0, 1.05], xLabel: 'radius ÷ wire radius' }], ({ b, r }, n) => {
  const R = Math.min(r, b), S = (x) => (x < b ? 1 / x ** 2 : 0), arrows = [], dots = [];
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; for (let u = 1; u < b - 0.4; u += 1) arrows.push({ type: 'arrow', from: [u * Math.cos(a), u * Math.sin(a)], to: [(u + Math.min(b - u, 0.9 / u)) * Math.cos(a), (u + Math.min(b - u, 0.9 / u)) * Math.sin(a)], color: C.blue, width: 2 }); }
  for (let u = 1.25; u < b; u += 0.5) for (let i = 0; i < 6 * Math.round(2 * u); i++) { const a = (i * 2 * Math.PI) / (6 * Math.round(2 * u)) + 0.13; dots.push({ type: 'dots', pts: [[u * Math.cos(a), u * Math.sin(a)]], color: u <= R ? C.amber : C.pale, r: 1.5 + 4.5 / u ** 1.2 }); }
  return {
    draw: [{ series: [...dots, ...Array.from({ length: 5 }, (_, i) => 1.5 + i).filter((u) => u < b).map((u) => ({ type: 'line', pts: ring(u), color: C.red, width: Math.max(1, 3.2 / u) })), ...arrows, { type: 'line', pts: ring(1), color: C.ink, width: 5 }, { type: 'line', pts: ring(b), color: C.ink, width: 5 }], x: [-1.1 * b, 1.1 * b], y: [-1.08 * b, 1.08 * b] }, [{ type: 'line', pts: curve(S, 1, R, 120), color: C.amber, fill: 0.35, width: 0 }, { type: 'line', pts: curve(S, 1, b - 1e-6, 200), color: C.amber, width: 3 }, { type: 'mark', x: b, label: 'shield' }]],
    read: [['Power inside this radius', `${n(tidy(100 * share(R, b), 1))}%`], ['Power inside perfect copper', 'none: E is zero there'], ['Characteristic impedance, air', `60 ln(b/a) = ${n(tidy(60 * Math.log(b), 1))} Ω`], ['Total', '∫ E × H dA = V × I']],
  };
});
