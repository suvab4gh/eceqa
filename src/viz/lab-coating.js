import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Power reflected at normal incidence by a film (index nf, d nm thick) on glass ng, at wavelength l nm. */
export function coated(nf, ng, d, l) {
  const r1 = (1 - nf) / (1 + nf), r2 = (nf - ng) / (nf + ng), c = Math.cos((4 * Math.PI * nf * d) / l);
  return (r1 * r1 + r2 * r2 + 2 * r1 * r2 * c) / (1 + r1 * r1 * r2 * r2 + 2 * r1 * r2 * c);
}

export default flat([{ id: 'nf', label: 'Index of the film', value: 1.38, min: 1, max: 2.5, step: 0.01 }, { id: 'd', label: 'Thickness', value: 100, min: 0, max: 400, step: 2, unit: 'nm' }, { id: 'ng', label: 'Index of the glass', value: 1.52, min: 1.3, max: 4, step: 0.02 }], [{ title: 'Light sent back, for each colour (%)', x: [350, 800], y: [0, 6], xLabel: 'wavelength in air (nm)' }, { title: 'The two reflections at 550 nm, as arrows', x: [-0.35, 0.35], y: [-0.25, 0.25], square: true, axes: false, hover: false }], ({ nf, d, ng }, n) => {
  const bare = 100 * ((1 - ng) / (1 + ng)) ** 2, pts = Array.from({ length: 151 }, (_, i) => 350 + 3 * i).map((l) => [l, 100 * coated(nf, ng, d, l)]), hi = Math.max(bare, ...pts.map((p) => p[1])) * 1.15, r1 = (1 - nf) / (1 + nf), r2 = (nf - ng) / (nf + ng), a = (-4 * Math.PI * nf * d) / 550, end = [r1 + r2 * Math.cos(a), r2 * Math.sin(a)], big = Math.max(0.12, Math.abs(r1), Math.abs(r2), Math.hypot(...end)) * 1.2, f = (v, q = 2) => n(tidy(v, q));
  return {
    draw: [{ series: [{ type: 'mark', y: bare, label: 'bare glass' }, { type: 'line', pts, color: C.green, width: 3 }, { type: 'dots', pts: [[550, 100 * coated(nf, ng, d, 550)]], color: C.ink, r: 6 }], x: [350, 800], y: [0, hi] }, { series: [{ type: 'mark', x: 0 }, { type: 'arrow', from: [0, 0.4 * big], to: [r1, 0.4 * big], color: C.blue, width: 5 }, { type: 'text', at: [0.08 * big, 0.62 * big], text: 'from the top face', align: 'left', size: 14 }, { type: 'arrow', from: [r1, 0.4 * big], to: [end[0], end[1] + 0.4 * big], color: C.red, width: 5 }, { type: 'text', at: [0.08 * big, 0.2 * big], text: 'then from the bottom face', align: 'left', size: 14, color: C.red }, { type: 'arrow', from: [0, -0.4 * big], to: [end[0], end[1] - 0.4 * big], color: C.amber, width: 7 }, { type: 'text', at: [0.08 * big, -0.62 * big], text: 'what is left', align: 'left', size: 14 }], x: [-big, big], y: [-big, big] }],
    read: [['At 550 nm', `${f(100 * coated(nf, ng, d, 550))}% comes back`], ['Bare glass', `${f(bare)}%`], ['Quarter wave in this film', `550 ÷ (4 × ${f(nf)}) = ${f(550 / 4 / nf, 0)} nm`], ['Best index', `√${f(ng)} = ${f(Math.sqrt(ng))}`]],
  };
});
