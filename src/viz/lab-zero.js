import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const w = Math.sqrt(0.75), y0 = (t) => 1 - Math.exp(-t / 2) * (Math.cos(w * t) + (0.5 / w) * Math.sin(w * t)), y1 = (t) => (Math.exp(-t / 2) * Math.sin(w * t)) / w;

export default flat([{ id: 'z', label: 'Position of the zero', value: -1, min: -6, max: 6, step: 0.1 }], [{ title: 'Step response of the same two poles, with one zero added', x: [0, 12], y: [-1, 2.5], xLabel: 't (s)' }, { title: 's-plane', x: [-6.5, 6.5], y: [-1.6, 1.6], square: true, hover: false }], ({ z }, n) => {
  const s = Math.abs(z) < 0.3 ? 0.3 * (z < 0 ? -1 : 1) : z, y = (t) => y0(t) - y1(t) / s, pts = curve(y, 0, 12, 500), hi = Math.max(...pts.map((p) => p[1])), lo = Math.min(...pts.map((p) => p[1])), t = (v) => n(tidy(v, 0));
  return {
    draw: [{ series: [{ type: 'mark', y: 1 }, { type: 'line', name: 'without the zero', pts: curve(y0, 0, 12), color: C.pale }, { type: 'line', name: 'with it', pts, color: C.red, width: 3 }], x: [0, 12], y: [Math.min(-0.2, lo * 1.15), Math.max(1.4, hi * 1.08)] }, [{ type: 'band', x: [0, 6.5], color: C.red, alpha: 0.1 }, { type: 'cross', name: 'poles', pts: [[-0.5, w], [-0.5, -w]], color: C.red }, { type: 'dots', name: 'zero', pts: [[s, 0]], color: C.blue, r: 7 }]],
    read: [['Overshoot', `${t(100 * (hi - 1))}%`], ['First goes the wrong way?', s > 0 ? `yes, to ${n(tidy(lo, 2))}` : 'no'], ['Effect', s > 0 ? 'right half plane: harder to control' : s > -1.5 ? 'close by: strong extra kick' : 'far away: hardly matters']],
  };
});
