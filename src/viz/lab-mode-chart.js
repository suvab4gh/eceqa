import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Cut-off frequencies (GHz) of an air-filled guide a × b mm, lowest first. */
export function cutoffs(a, b, top = 60) {
  const all = [];
  for (let m = 0; m <= 8; m++) for (let n = 0; n <= 8; n++) if (m + n) { const f = 149.896 * Math.hypot(m / a, n / b); if (f <= top) all.push({ m, n, f, name: m && n ? `TE and TM ${m}${n}` : `TE ${m}${n}` }); }
  return all.sort((x, y) => x.f - y.f);
}

export default flat([{ id: 'a', label: 'Width a', value: 22.86, min: 5, max: 60, step: 0.02, unit: 'mm' }, { id: 'b', label: 'Height b', value: 10.16, min: 3, max: 60, step: 0.02, unit: 'mm' }], [{ title: 'Each line is a mode that can run from there on', x: [0, 30], y: [0, 1.15], yTicks: [], xLabel: 'frequency (GHz)', hover: false }, { title: 'The pipe', x: [-45, 45], y: [-32, 32], square: true, axes: false, hover: false }], ({ a, b }, n) => {
  const c = cutoffs(a, b), one = c[0].f, two = c.find((x) => x.f > one * 1.0001).f, top = Math.max(2.6 * one, 1.3 * two), f = (v, d = 2) => n(tidy(v, d)), seen = c.filter((x) => x.f < top), big = Math.max(a, 1.3 * b);
  return {
    draw: [{ series: [{ type: 'band', x: [one, two], color: C.amber, alpha: 0.22, label: 'only one mode' }, ...seen.map((x) => ({ type: 'line', pts: [[x.f, 0], [x.f, 0.85]], color: x.m && x.n ? C.red : C.blue, width: 3 })), ...seen.slice(0, 7).map((x, i) => ({ type: 'text', at: [x.f, 0.9 + (i % 3) * 0.08], text: `${x.m}${x.n}`, size: 13 }))], x: [0, top], y: [0, 1.15] }, { series: [{ type: 'line', pts: [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2], [-a / 2, -b / 2]], color: C.ink, width: 5 }, { type: 'text', at: [0, -b / 2 - 0.12 * big], text: `a = ${f(a)} mm`, size: 14 }, { type: 'text', at: [a / 2 + 0.05 * big, 0], text: `b = ${f(b)} mm`, size: 14, align: 'left' }], x: [-1.1 * big, 1.1 * big], y: [-0.75 * big, 0.75 * big] }],
    read: [['First mode', `${c[0].name}, from ${f(one)} GHz`], ['Second mode', `from ${f(two)} GHz`], ['Used in practice', `${f(1.25 * one, 1)} to ${f(0.95 * two, 1)} GHz`], ['Shape', b > a ? 'taller than wide: now the 01 mode is first' : a >= 2 * b ? 'a ≥ 2b: a full octave for one mode' : 'too tall: the 01 mode cuts the band short']],
  };
});
