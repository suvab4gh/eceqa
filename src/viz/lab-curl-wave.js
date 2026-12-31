import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const N = 300, dx = 1 / 30, WALL = 180; // 10 units long, the change of medium at 6
/** Yee's leapfrog: E and H (times η₀) after time t, for a pulse that starts at 2 and runs right. end: open, glass (εr = 4) or metal. */
export function run(end, t) {
  const g = (x) => Math.exp(-(((x - 2) / 0.35) ** 2)), E = Float64Array.from({ length: N + 1 }, (_, i) => g(i * dx)), H = E.slice(), s = Math.round(t / dx), m = (0.5 - 1) / (0.5 + 1);
  for (let k = 0; k < s; k++) {
    const l1 = E[1], r0 = E[N], r1 = E[N - 1];
    for (let i = 1; i < N; i++) E[i] += (H[i - 1] - H[i]) / (end === 'glass' && i >= WALL ? 4 : 1);
    E[0] = l1; E[N] = end === 'glass' ? r1 + m * (E[N - 1] - r0) : r1; // absorbing ends
    if (end === 'metal') for (let i = WALL; i <= N; i++) E[i] = 0;
    for (let i = 0; i < N; i++) H[i] += E[i] - E[i + 1];
  }
  return { E, H };
}

export default flat([{ id: 'end', label: 'At 6 it meets', value: 'open', options: [['open', 'nothing'], ['glass', 'glass, εr = 4'], ['metal', 'metal']] }, { id: 't', label: 'Time', value: 1, min: 0, max: 9, step: 0.05 }], [{ title: 'The fields, computed step by step from the two curl laws', x: [0, 10], y: [-1.3, 2.1], xLabel: 'place' }, { title: 'How fast E is changing: −(slope of H) ÷ ε', x: [0, 10], y: [-3.6, 3.6], xLabel: 'place' }], ({ end, t }, n) => {
  const { E, H } = run(end, t), at = (A, o = 0) => Array.from(A, (v, i) => [(i + o) * dx, v]), wall = end === 'open' ? [] : [{ type: 'band', x: [6, 10], color: end === 'glass' ? C.blue : C.ink, alpha: end === 'glass' ? 0.12 : 0.3 }], hot = end === 'metal' ? WALL : N;
  const rate = Array.from({ length: hot - 1 }, (_, i) => [(i + 1) * dx, (H[i] - H[i + 1]) / dx / (end === 'glass' && i + 1 >= WALL ? 4 : 1)]);
  return {
    draw: [[...wall, { type: 'line', name: 'E', pts: at(E), color: C.blue, width: 3 }, { type: 'line', name: 'H × η₀', pts: at(H, 0.5).slice(0, hot), color: C.red, width: 2, ...(end === 'open' && t < 7 ? { dash: [8, 6] } : {}) }], [...wall, { type: 'line', pts: rate, color: C.amber, width: 2.5, fill: 0.15 }]],
    read: [['Speed', end === 'glass' ? 'c, then c ÷ 2 in the glass' : 'c = 1 ÷ √(μ₀ε₀)'], ['Comes back', { open: 'nothing', glass: `E × (1 − 2)/(1 + 2) = −${n(tidy(1 / 3))}`, metal: 'all of it, with E upside down' }[end]], ['Goes on', { open: 'all of it', glass: `E × 2/(1 + 2) = ${n(tidy(2 / 3))}, H × 1.333`, metal: 'nothing' }[end]], ['Why it moves', 'E rises in front of the pulse and falls behind it']],
  };
});
