import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
/** Reflected field at angle a (degrees) for E across the plane (s) or in it (p), and the angle beyond, or null past the critical angle. */
export function fresnel(n1, n2, a, pol) {
  const c1 = Math.cos(rad(a)), s = (n1 / n2) * Math.sin(rad(a));
  if (s >= 1) return { r: 1, R: 1, out: null };
  const c2 = Math.sqrt(1 - s * s), [x, y] = pol === 's' ? [n1 * c1, n2 * c2] : [n2 * c1, n1 * c2], r = (x - y) / (x + y);
  return { r, R: r * r, out: deg(Math.asin(s)) };
}

export default {
  controls: [
    { id: 'a', label: 'Angle of incidence', value: 40, min: 0, max: 89, step: 1, unit: '°' },
    { id: 'n1', label: 'Index above', value: 1, min: 1, max: 4, step: 0.05 },
    { id: 'n2', label: 'Index below', value: 1.5, min: 1, max: 4, step: 0.05 },
    { id: 'pol', label: 'Direction of E', value: 's', options: [['s', 'across the page: s'], ['p', 'in the page: p']] },
  ],
  create(stage) {
    const big = stage.big({ title: 'Crests of the wave: they must meet at the boundary', x: [-3, 3], y: [-2, 2], square: true, axes: false, hover: false });
    const R = stage.plot({ title: 'Power reflected (%)', x: [0, 90], y: [0, 100], xTicks: [0, 15, 30, 45, 60, 75, 90], xLabel: 'angle of incidence (degrees)' });
    let now = null;
    // One crest: the line k·r = c, k = (kx, ky), kept on one side of y = 0.
    const crest = (kx, ky, c, side, color, alpha, width) => { const h = 9 * side, x0 = Math.abs(kx) > 1e-6 ? c / kx : null; if (x0 === null) return { type: 'line', quiet: true, pts: Math.sign(c / ky) === side ? [[-9, c / ky], [9, c / ky]] : [], color, alpha, width }; const X = (y) => (c - ky * y) / kx; return { type: 'line', quiet: true, pts: Math.abs(X(h)) > 60 ? [[x0, 0], [x0 + 60 * Math.sign(X(h) - x0), ((h * 60) / Math.abs(X(h) - x0))]] : [[x0, 0], [X(h), h]], color, alpha, width }; };
    const live = (t) => {
      const { a, n1, n2, pol } = now, f = fresnel(n1, n2, a, pol), k0 = 2 * Math.PI, kx = k0 * n1 * Math.sin(rad(a)), k1 = k0 * n1 * Math.cos(rad(a)), k2 = f.out === null ? 0 : k0 * n2 * Math.cos(rad(f.out)), w = t * 2, S = [];
      for (let m = -28; m <= 28; m++) { const c = 2 * Math.PI * m + w; S.push(crest(kx, -k1, c, 1, C.blue, 0.55, 2)); if (f.R > 0.002) S.push(crest(kx, k1, c, 1, C.red, 0.2 + 0.55 * Math.sqrt(f.R), 2)); if (f.out !== null) S.push(crest(kx, -k2, c, -1, C.green, 0.65, 2)); else if (kx > 0) { const q = k0 * Math.sqrt((n1 * Math.sin(rad(a))) ** 2 - n2 * n2); for (let i = 0; i < 6; i++) S.push({ type: 'line', quiet: true, pts: [[c / kx, (-i * 0.4) / q], [c / kx, (-(i + 1) * 0.4) / q]], color: C.green, alpha: 0.7 * Math.exp(-i * 0.4), width: 2 }); } }
      const L = 1.75, u = [Math.sin(rad(a)), Math.cos(rad(a))], o = f.out === null ? null : [Math.sin(rad(f.out)), Math.cos(rad(f.out))];
      big.draw([{ type: 'band', x: [-9, 9], y: [0, 9], color: C.blue, alpha: 0.05 * (n1 - 1) }, { type: 'band', x: [-9, 9], y: [-9, 0], color: C.blue, alpha: 0.05 * (n2 - 1) }, ...S, { type: 'line', pts: [[-9, 0], [9, 0]], color: C.ink, width: 2 }, { type: 'line', dash: [6, 5], pts: [[0, -1.9], [0, 1.9]], color: C.muted, width: 1.5 },
        { type: 'arrow', from: [-L * u[0], L * u[1]], to: [0, 0], color: C.blue, width: 6 }, ...(f.R > 0.002 ? [{ type: 'arrow', from: [0, 0], to: [L * u[0], L * u[1]], color: C.red, width: 1.5 + 5 * Math.sqrt(f.R) }] : []), ...(o ? [{ type: 'arrow', from: [0, 0], to: [L * o[0], -L * o[1]], color: C.green, width: 1.5 + 5 * Math.sqrt(1 - f.R) }] : []),
        ...(a > 0 ? [{ type: 'text', at: [-0.62 * Math.sin(rad(a / 2)), 0.62 * Math.cos(rad(a / 2))], text: `${a}°`, size: 15 }] : []), ...(o && f.out > 0.5 ? [{ type: 'text', at: [0.62 * Math.sin(rad(f.out / 2)), -0.62 * Math.cos(rad(f.out / 2))], text: `${tidy(f.out, 1)}°`, size: 15 }] : [])]);
    };
    return {
      update(p) {
        now = p; const { a, n1, n2, pol } = p, f = fresnel(n1, n2, a, pol), B = deg(Math.atan(n2 / n1)), crit = n1 > n2 ? deg(Math.asin(n2 / n1)) : null, fmt = (v, d = 1) => stage.number(tidy(v, d)), c = (q) => Array.from({ length: 361 }, (_, i) => [i / 4, 100 * fresnel(n1, n2, i / 4, q).R]);
        R.draw([{ type: 'line', name: 's: E across the page', pts: c('s'), color: pol === 's' ? C.red : C.pale, width: pol === 's' ? 3 : 2 }, { type: 'line', name: 'p: E in the page', pts: c('p'), color: pol === 'p' ? C.red : C.pale, width: pol === 'p' ? 3 : 2 }, { type: 'mark', x: B, label: 'Brewster' }, ...(crit ? [{ type: 'mark', x: crit, label: 'critical' }] : []), { type: 'dots', pts: [[a, 100 * f.R]], color: C.ink, r: 6 }]);
        stage.read([['Goes on at', f.out === null ? 'no angle: total reflection' : `${fmt(f.out)}°`], ['Comes back', `${fmt(100 * f.R, 2)}%`], ['Brewster’s angle', `arctan(${fmt(n2, 2)} ÷ ${fmt(n1, 2)}) = ${fmt(B)}°`], ['Critical angle', crit ? `arcsin(${fmt(n2, 2)} ÷ ${fmt(n1, 2)}) = ${fmt(crit)}°` : 'none: the second medium is denser']]);
        live(0);
      },
      tick(t) { live(t); },
    };
  },
};
