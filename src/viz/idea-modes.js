import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const W = { // size range is 0.5 to 2 of the unit; value of mode n for size a
  string: { name: 'Guitar string', wall: 'fixed end', size: (a) => [0.65 * a, 'm'], val: (n, a) => (143 * n) / (1.3 * a), unit: 'Hz', call: 'frequency', law: 'n' },
  guide: { name: 'Waveguide', wall: 'metal wall', size: (a) => [2.286 * a, 'cm'], val: (n, a) => (14.99 * n) / (2.286 * a), unit: 'GHz', call: 'cut-off frequency', law: 'n' },
  box: { name: 'Electron in a thin layer', wall: 'barrier', size: (a) => [5 * a, 'nm'], val: (n, a) => (376 * n * n) / (25 * a * a), unit: 'meV', call: 'energy', law: 'n²' },
  heat: { name: 'Cooling bar', wall: 'cold end', size: (a) => [10 * a, 'cm'], val: (n, a) => (n * n * 0.1086) / (a * a), unit: '/s', call: 'rate of fading', law: 'n²' },
};

export default {
  controls: [
    { id: 'w', label: 'Where', value: 'string', options: Object.entries(W).map(([k, v]) => [k, v.name]) },
    { id: 'n', label: 'Mode n', value: 2, min: 1, max: 6, step: 1, jump: true },
    { id: 'a', label: 'Distance between the walls', value: 1, min: 0.5, max: 2, step: 0.05, unit: '×' },
  ],
  create(stage) {
    const big = stage.big({ title: 'The shape', x: [-0.1, 2.1], y: [-1.2, 1.2], hover: false }), ladder = stage.plot({ title: 'Allowed values', x: [0.4, 6.6], y: [0, 10], xLabel: 'mode n', hover: false });
    let now = 0;
    const show = ({ w, n, a }) => {
      const o = W[w], N = Math.round(n), s = o.size(a), swing = w === 'heat' ? 1 : Math.cos(now * 3), t = (v) => stage.number(+v.toPrecision(3)), f = (x) => Math.sin((N * Math.PI * x) / a);
      big.draw([{ type: 'line', quiet: true, pts: curve((x) => f(x), 0, a), color: C.pale }, { type: 'line', quiet: true, pts: curve((x) => -f(x), 0, a), color: C.pale }, { type: 'line', pts: curve((x) => swing * f(x), 0, a), color: C.blue, width: 4 }, { type: 'mark', x: 0, label: o.wall }, { type: 'mark', x: a, label: o.wall }, { type: 'dots', pts: Array.from({ length: N - 1 }, (_, i) => [((i + 1) * a) / N, 0]), color: C.red, r: 5 }], { xLabel: `position (1 = ${t(o.size(1)[0])} ${s[1]})` });
      const v = [1, 2, 3, 4, 5, 6].map((k) => [k, o.val(k, a)]);
      ladder.draw([{ type: 'stem', pts: v, color: C.axis }, { type: 'stem', pts: [v[N - 1]], color: C.amber, r: 7 }], { y: [0, v[5][1] * 1.1], yLabel: `${o.call} (${o.unit})` });
      stage.read([['Half waves that fit', String(N)], [`Its ${o.call}`, `${t(v[N - 1][1])} ${o.unit}`], ['Lowest allowed', `${t(v[0][1])} ${o.unit}`], ['Grows as', o.law]]);
    };
    return { update: show, tick(t, p) { now = t; show(p); } };
  },
};
