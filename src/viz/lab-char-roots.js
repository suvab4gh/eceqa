import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'k', label: 'Equation', value: 'const', options: [['const', 'y″ + b y′ + c y = 0'], ['euler', 'x²y″ + (b+1) x y′ + c y = 0']] }, { id: 'b', label: 'b', value: 0.6, min: -1, max: 5, step: 0.05 }, { id: 'c', label: 'c', value: 4, min: -2, max: 8, step: 0.05 },
], [{ title: 'Solution with y = 1 and slope 0 at the start', x: [0, 10], y: [-1.5, 1.5] }, { title: 'Roots of m² + bm + c', x: [-5, 2], y: [-3, 3], square: true, hover: false }], ({ k, b, c }, n) => {
  const d = (b * b) / 4 - c, a = -b / 2, q = Math.sqrt(Math.abs(d)) || 1e-7, t = (v) => n(tidy(v, 2)), osc = d < 0, C0 = osc ? Math.cos : Math.cosh, S0 = osc ? Math.sin : Math.sinh;
  const y = (u) => Math.exp(a * u) * (C0(q * u) - (a / q) * S0(q * u)), euler = k === 'euler', f = euler ? (x) => y(Math.log(x)) : y, x = euler ? [1, 20] : [0, 10], pts = curve(f, ...x, 500), m = Math.min(20, Math.max(1.1, ...pts.map((p) => Math.abs(p[1])))) * 1.05, same = Math.abs(d) < 0.01, v = euler ? 'x' : 'e';
  const form = euler ? (osc ? `x^${t(a)} (A cos(${t(q)} ln x) + B sin(…))` : same ? `(A + B ln x) x^${t(a)}` : `A x^${t(a + q)} + B x^${t(a - q)}`) : osc ? `e^(${t(a)}t) (A cos ${t(q)}t + B sin ${t(q)}t)` : same ? `(A + Bt) e^(${t(a)}t)` : `A e^(${t(a + q)}t) + B e^(${t(a - q)}t)`;
  return {
    draw: [{ series: [{ type: 'line', pts, color: C.red, width: 3 }], x, y: [-m, m], xLabel: euler ? 'x' : 't' }, [{ type: 'band', x: [0, 2], color: C.red, alpha: 0.12, label: 'grows' }, { type: 'cross', pts: osc ? [[a, q], [a, -q]] : [[a + q, 0], [a - q, 0]], color: C.red }]],
    read: [['Roots m', osc ? `${t(a)} ± j${t(q)}` : `${t(a + q)} and ${t(a - q)}`], ['Shape', form]],
  };
});
