import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

/** Huffman code for a list of probabilities: the codewords, average length and tree. */
export function huffman(p) {
  let nodes = p.map((v, i) => ({ p: v, i, set: [i] }));
  while (nodes.length > 1) { nodes = nodes.map((x, k) => [x, k]).sort((a, b) => a[0].p - b[0].p || b[1] - a[1]).map((x) => x[0]); const [a, b] = nodes; nodes = [...nodes.slice(2), { p: a.p + b.p, kids: [b, a], set: [...b.set, ...a.set] }]; }
  const code = [];
  const walk = (x, s) => { x.code = s; if (x.kids) x.kids.forEach((k, j) => walk(k, s + j)); else code[x.i] = s || '0'; };
  walk(nodes[0], '');
  return { code, tree: nodes[0], mean: p.reduce((s, v, i) => s + v * code[i].length, 0) };
}
export const entropy = (p) => p.reduce((s, v) => (v > 0 ? s - v * Math.log2(v) : s), 0);

const slider = (id, value) => ({ id: id.toLowerCase(), label: `Weight of ${id}`, value, min: 1, max: 50, step: 1 }), NAME = ['A', 'B', 'C', 'D'], COL = [C.blue, C.red, C.green, C.amber];

export default circuitPage([slider('A', 40), slider('B', 20), slider('C', 10), slider('D', 10)], [11, 5.4], [{ title: 'Bits it deserves, and bits it gets', x: [-0.6, 3.6], y: [0, 7], hover: false, xLabel: 'A, B, C, D' }], ({ a, b, c, d }, n) => {
  const sum = a + b + c + d, p = [a, b, c, d].map((v) => v / sum), h = huffman(p), H = entropy(p), t = (v, k = 3) => n(tidy(v, k)), parts = [], order = [];
  const list = (x) => (x.kids ? x.kids.forEach(list) : order.push(x.i)); list(h.tree);
  const place = (x, depth) => { const X = 1.2 + depth * 2.3; if (!x.kids) { x.at = [X, 0.8 + order.indexOf(x.i) * 1.25]; return; } x.kids.forEach((k) => place(k, depth + 1)); x.at = [X, (x.kids[0].at[1] + x.kids[1].at[1]) / 2]; };
  place(h.tree, 0);
  const draw = (x) => { if (x.kids) { x.kids.forEach((k, j) => { parts.push({ k: 'wire', pts: [x.at, [x.at[0] + 0.8, x.at[1]], [x.at[0] + 0.8, k.at[1]], k.at], color: C.muted }, { k: 'text', at: [x.at[0] + 1.4, k.at[1] - 0.25], text: j, bold: true }); draw(k); }); parts.push({ k: 'block', at: x.at, w: 0.9, h: 0.5, label: n(tidy(x.p, 2)) }); } else parts.push({ k: 'block', at: x.at, w: 0.8, h: 0.6, label: NAME[x.i], fill: COL[x.i], color: COL[x.i], ink: '#fff' }, { k: 'text', at: [9, x.at[1]], text: `${NAME[x.i]} → ${h.code[x.i]}`, bold: true, align: 'start' }); };
  draw(h.tree);
  return {
    parts, draw: [[{ type: 'stem', name: 'deserves: −log₂ p', pts: p.map((v, i) => [i - 0.12, -Math.log2(v)]), color: C.blue }, { type: 'stem', name: 'gets', pts: h.code.map((s, i) => [i + 0.12, s.length]), color: C.red }]],
    read: [['Entropy', `${t(H)} bits per letter`], ['This code uses', `${t(h.mean)} bits`], ['Efficiency', `${t((100 * H) / h.mean, 1)}%`], ['Plain code would use', '2 bits']],
  };
});
