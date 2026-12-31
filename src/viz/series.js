import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
const FUNCTIONS = {
  exp: { name: 'eˣ', f: Math.exp, a: (n) => 1 / fact(n), R: Infinity },
  sin: { name: 'sin x', f: Math.sin, a: (n) => (n % 2 ? (n % 4 === 1 ? 1 : -1) / fact(n) : 0), R: Infinity },
  bell: { name: '1/(1+x²)', f: (x) => 1 / (1 + x * x), a: (n) => (n % 2 ? 0 : n % 4 ? -1 : 1), R: 1 },
  log: { name: 'ln(1+x)', f: (x) => (x > -1 ? Math.log(1 + x) : NaN), a: (n) => (n ? (n % 2 ? 1 : -1) / n : 0), R: 1 },
};

export default flat([
  { id: 'fn', label: 'Function', value: 'sin', options: Object.entries(FUNCTIONS).map(([k, v]) => [k, v.name]) },
  { id: 'n', label: 'Highest power used', value: 3, min: 0, max: 30, step: 1, jump: true },
  { id: 'x', label: 'Test point x', value: 1.5, min: -4, max: 4, step: 0.05 },
], [
  { title: 'The function and its polynomial', x: [-4, 4], y: [-3, 3], xLabel: 'x' },
  { title: 'Error at x as terms are added', x: [0, 30], y: [1e-12, 1e6], ylog: true, xLabel: 'highest power used', hover: false },
], ({ fn, n, x }, num) => {
  const { f, a, R } = FUNCTIONS[fn], N = Math.round(n);
  const sum = (u, m) => { let s = 0; for (let k = m; k >= 0; k--) s = s * u + a(k); return s; };
  const errors = Array.from({ length: 31 }, (_, m) => [m, Math.max(Math.abs(sum(x, m) - f(x)), 1e-16)]).filter((q) => Number.isFinite(q[1]));
  return {
    draw: [[
      R < 4 && { type: 'band', x: [-R, R], color: C.green, label: 'the series works here' },
      { type: 'line', name: 'function', pts: curve(f, -4, 4), color: C.blue },
      { type: 'line', name: `polynomial, power ${N}`, pts: curve((u) => sum(u, N), -4, 4), color: C.red },
      { type: 'dots', pts: [[x, sum(x, N)]], color: C.ink, r: 6 },
    ], [{ type: 'line', pts: errors, color: C.amber }, { type: 'dots', pts: errors.filter((q) => q[0] === N), color: C.ink, r: 6 }]],
    read: [
      ['Polynomial at x', num(+sum(x, N).toPrecision(5))], ['True value', Number.isNaN(f(x)) ? 'not defined' : num(tidy(f(x), 5))],
      ['Radius of convergence', R === Infinity ? 'infinite' : '1'], ['At this x', Math.abs(x) < R ? 'converges' : Math.abs(x) === R ? 'on the edge' : 'diverges'],
    ],
  };
});
