import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const ways = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return Math.round(c); };

export default flat([{ id: 'n', label: 'Rows of pegs n', value: 6, min: 1, max: 9, step: 1, jump: true }, { id: 'k', label: 'Turns to the right k', value: 2, min: 0, max: 9, step: 1, jump: true }], [
  { title: 'How many paths lead to each place?', x: [-5.5, 5.5], y: [-9.8, 0.6], hover: false },
], ({ n, k }, num) => {
  const N = Math.round(n), K = Math.min(N, Math.round(k)), at = (r, c) => [c - r / 2, -r], s = [];
  for (let r = 0; r < N; r++) for (let c = 0; c <= r; c++) for (const d of [0, 1]) { const useful = c <= K && c + d <= K && K - c - d <= N - r - 1; s.push({ type: 'line', quiet: true, pts: [at(r, c), at(r + 1, c + d)], color: useful ? C.amber : C.pale, width: useful ? 3 : 1.5 }); }
  for (let r = 0; r <= N; r++) for (let c = 0; c <= r; c++) s.push({ type: 'dots', pts: [at(r, c)], color: r === N && c === K ? C.red : C.bg, r: 13 }, { type: 'text', at: at(r, c), text: String(ways(r, c)), color: r === N && c === K ? '#fff' : C.ink });
  return { draw: [s], read: [['Paths to the red place', `${N} choose ${K} = ${ways(N, K)}`], ['All paths', `2^${N} = ${2 ** N}`], ['Chance, if both turns are equal', num(tidy(ways(N, K) / 2 ** N, 4))], ['Each number', 'is the two above it, added']] };
});
