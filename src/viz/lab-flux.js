import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'w', label: 'Surface', value: 'loop', options: [['loop', 'A flat window'], ['box', 'A closed box']] }, { id: 't', label: 'Turn it by', value: 30, min: 0, max: 180, step: 1, unit: '°' }, { id: 'q', label: 'Charge inside the box', value: 0, min: -1, max: 1, step: 0.05, when: (p) => p.w === 'box' },
], [{ title: 'Seen from the side', x: [-3, 3], y: [-1.5, 1.5], square: true, hover: false }, { title: 'Flux through it', x: [0, 180], y: [-2.2, 2.2], xLabel: 'angle (degrees)' }], ({ w, t, q }, n) => {
  const r = (t * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), lines = Array.from({ length: 13 }, (_, i) => -1.44 + 0.24 * i), box = w === 'box', E = box ? 0 : 1;
  const hit = (y) => Math.abs(y) < Math.abs(c) - 1e-9, corner = (a, b) => [0.8 * (a * c - b * s), 0.8 * (a * s + b * c)], F = box ? (u) => 2 * q : (u) => 2 * Math.cos((u * Math.PI) / 180);
  const rays = Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, k = Math.abs(q); return { type: 'arrow', from: q > 0 ? [0.25 * Math.cos(a), 0.25 * Math.sin(a)] : [1.45 * Math.cos(a), 1.45 * Math.sin(a)], to: q > 0 ? [(0.4 + k) * Math.cos(a), (0.4 + k) * Math.sin(a)] : [(1.3 - k) * Math.cos(a), (1.3 - k) * Math.sin(a)], color: C.red, width: 2 }; });
  return {
    draw: [[...lines.map((y) => ({ type: 'arrow', from: [-2.9, y], to: [2.9, y], color: !box && hit(y) ? C.amber : C.pale, width: !box && hit(y) ? 3 : 1.5 })), ...(box && Math.abs(q) > 0.02 ? rays : []),
      box ? { type: 'line', pts: [corner(1, 1), corner(-1, 1), corner(-1, -1), corner(1, -1), corner(1, 1)], color: C.blue, width: 4 } : { type: 'line', pts: [[s, -c], [-s, c]], color: C.blue, width: 6 }, !box && { type: 'arrow', from: [0, 0], to: [0.8 * c, 0.8 * s], color: C.blue, label: 'n' }],
    [{ type: 'line', pts: curve(F, 0, 180), color: C.red }, { type: 'dots', pts: [[t, F(t)]], color: C.ink, r: 6 }]],
    read: box ? [['In minus out, from the outside field', '0 at any angle'], ['From the charge inside', n(tidy(2 * q, 2))], ['Total flux', n(tidy(2 * q, 2))]] : [['Lines through the window', String(lines.filter(hit).length)], ['Flux = B A cos θ', n(tidy(F(t), 2))], ['Most when', 'the window faces the field, θ = 0']],
  };
});
