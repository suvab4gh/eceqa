import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

// Nodes 1 to 4 in a row. Forward: 1→2 a, 2→3 b, 3→4 c, 1→4 g. Back: 2→1 −d, 3→2 −f, 4→3 −e.
const [a, b, c, d, e, f] = [2, 3, 2, 0.5, 1, 0.2];
/** Gain from node 1's input to node 4 by Mason's rule, with every piece. */
export function mason(g) {
  const L1 = -a * d, L2 = -c * e, L3 = -b * f, L4 = g * e * f * -d; // round the outside: 1→4→3→2→1, three minus signs
  const delta = 1 - (L1 + L2 + L3 + L4) + L1 * L2, P1 = a * b * c, P2 = g, D2 = 1 - L3;
  return { L1, L2, L3, L4, delta, P1, P2, D2, gain: (P1 + P2 * D2) / delta };
}

const X = [1.4, 4.2, 7, 9.8], Y = 2.6, up = (i, j, h) => Array.from({ length: 21 }, (_, k) => { const u = k / 20; return [X[i] + (X[j] - X[i]) * u, Y - h * 4 * u * (1 - u)]; });
const EDGE = { a: [up(0, 1, 0), 'a = 2', 0.35], b: [up(1, 2, 0), 'b = 3', 0.35], c: [up(2, 3, 0), 'c = 2', 0.35], g: [up(0, 3, 1.9), 'g', 0.3], d: [up(1, 0, -0.9), '−d = −0.5', -0.3], f: [up(2, 1, -0.9), '−f = −0.2', -0.3], e: [up(3, 2, -0.9), '−e = −1', -0.3] };
const SHOW = { p1: ['a', 'b', 'c'], p2: ['g'], l1: ['a', 'd'], l2: ['c', 'e'], l3: ['b', 'f'], l4: ['g', 'e', 'f', 'd'] };

export default circuitPage([{ id: 'v', label: 'Show', value: 'p1', options: [['p1', 'Path 1'], ['p2', 'Path 2'], ['l1', 'Loop 1'], ['l2', 'Loop 2'], ['l3', 'Loop 3'], ['l4', 'Loop 4']] }, { id: 'g', label: 'g', value: 4, min: 0, max: 10, step: 0.5 }], [11.2, 5], [], ({ v, g }, n) => {
  const m = mason(g), t = (x) => n(tidy(x, 3)).replace('-', '−'), on = SHOW[v], path = on.flatMap((k) => EDGE[k][0]);
  return {
    parts: [...Object.entries(EDGE).flatMap(([k, [pts, label, dy]]) => { const hot = on.includes(k), color = hot ? C.red : C.muted, mid = pts[10]; return [{ k: 'wire', pts, color }, { k: 'text', at: [mid[0], mid[1] - dy], text: k === 'g' ? `g = ${n(g)}` : label, bold: hot, color }]; }), { k: 'flow', pts: path, i: 2 }, ...X.map((x, i) => ({ k: 'block', at: [x, Y], w: 0.55, h: 0.55, label: i + 1 }))],
    draw: [], read: [['This one', { p1: `abc = ${t(m.P1)}, touches every loop`, p2: `g = ${t(m.P2)}, misses loop 3`, l1: `−ad = ${t(m.L1)}, nodes 1 and 2`, l2: `−ce = ${t(m.L2)}, nodes 3 and 4`, l3: `−bf = ${t(m.L3)}, nodes 2 and 3`, l4: `−gefd = ${t(m.L4)}, all nodes` }[v]], ['Loops that do not touch', '1 and 2'], ['Δ = 1 − all loops + L1 L2', t(m.delta)], ['Gain = (P1 + P2 (1 − L3)) ÷ Δ', t(m.gain)]],
  };
});
