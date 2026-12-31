import { C } from './lib/colors.js';
import { flat } from './lib/flat.js';

const INPUT = [1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1];
// Next state for input 0 and 1. States: 0 nothing yet, 1 saw "1", 2 saw "10", 3 saw "101" (Moore only).
const M = {
  mealy: { next: [[0, 1], [2, 1], [0, 1]], out: (s, x) => +(s === 2 && x === 1), at: [[0, 0], [2.6, 0], [5.2, 0]], names: ['start', 'saw 1', 'saw 10'] },
  moore: { next: [[0, 1], [2, 1], [0, 3], [2, 1]], out: (s) => +(s === 3), at: [[0, 0], [2, 0], [4, 0], [6, 0]], names: ['start', 'saw 1', 'saw 10', 'saw 101'] },
};
/** Runs the "101" detector: the state before each input bit, and the output during it. */
export function detect(kind) {
  const m = M[kind], s = [0], out = [];
  INPUT.forEach((x) => { out.push(m.out(s.at(-1), x)); s.push(m.next[s.at(-1)][x]); });
  if (kind === 'moore') out.push(m.out(s.at(-1)));
  return { s, out };
}

/** The curve and the place of the label for the arrow from state a to b. Input 1 goes above, 0 below. */
function route([x0], [x1], bit) {
  const up = bit ? 1 : -1, u = Array.from({ length: 25 }, (_, i) => i / 24);
  if (x0 === x1) return { pts: u.map((v) => [x0 + 0.26 * Math.sin(2 * Math.PI * v), up * (0.6 + 0.25 * (1 - Math.cos(2 * Math.PI * v)))]), label: [x0, up * 1.3] };
  const h = 0.45 + 0.22 * Math.abs(x1 - x0);
  return { pts: u.map((v) => { const w = 0.14 + 0.72 * v; return [x0 + (x1 - x0) * w, up * (0.1 + 3.6 * h * w * (1 - w))]; }), label: [(x0 + x1) / 2, up * (0.9 * h + 0.32)] };
}

export default flat([{ id: 'kind', label: 'Machine', value: 'mealy', options: [['mealy', 'Mealy, 3 states'], ['moore', 'Moore, 4 states']] }, { id: 'k', label: 'Bits read', value: 3, min: 0, max: 11, step: 1, jump: true }], [{ title: 'States, and where each input leads', x: [-0.9, 6.9], y: [-1.7, 1.7], square: true, axes: false, hover: false }, { title: 'Input and output', x: [0, 12], y: [-0.2, 2.6], hover: false, xLabel: 'clock' }], ({ kind, k }) => {
  const m = M[kind], r = detect(kind), s = r.s[k], x = INPUT[k], to = m.next[s][x], lines = [];
  m.next.forEach((pair, a) => pair.forEach((b, bit) => {
    const { pts, label } = route(m.at[a], m.at[b], bit), hot = a === s && bit === x, color = hot ? C.amber : C.muted;
    lines.push({ type: 'line', pts, color, width: hot ? 4 : 1.5 }, { type: 'arrow', from: pts[21], to: pts[24], color }, { type: 'text', at: label, text: String(bit), align: 'center' });
  }));
  const wave = (v, y) => v.flatMap((b, i) => [[i, y + 0.8 * b], [i + 1, y + 0.8 * b]]);
  return {
    draw: [[...lines, { type: 'dots', pts: m.at, color: C.pale, r: 24 }, { type: 'dots', pts: [m.at[s]], color: C.amber, r: 24 }, ...m.at.map((p, i) => ({ type: 'text', at: p, text: m.names[i], align: 'center' }))], [{ type: 'band', x: [k, k + 1], y: [-0.2, 2.6], color: C.amber, alpha: 0.2 }, { type: 'line', name: 'input', pts: wave(INPUT, 1.5), color: C.blue, width: 2.5 }, { type: 'line', name: 'output', pts: wave(r.out.slice(0, 12), 0.2), color: C.red, width: 2.5 }]],
    read: [['State', m.names[s]], ['Input now', String(x)], ['Output now', String(r.out[k])], ['Goes to', m.names[to]], ['Difference', kind === 'mealy' ? 'answers at once, one state fewer' : 'answers one clock later, no glitches']],
  };
});
