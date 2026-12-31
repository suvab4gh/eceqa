import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';
import { scene3d, THREE } from './lib/scene3d.js';

const fib = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [r * Math.cos(a), y, r * Math.sin(a)]; });
const W = Math.PI / 2; // one cycle takes 4 s
/** Field round a disc of radius 1 through which flux 1 per area changes (or flows) at rate 1. */
export const round = (r) => (r < 1 ? r / 2 : 1 / (2 * r));
/** Magnetic flux of a small magnet out of and into a ball of radius r centred at c on the x axis. */
export function through(c, r, n = 4000) {
  let out = 0, into = 0;
  for (const u of fib(n)) { const p = [c + r * u[0], r * u[1], r * u[2]], d = Math.hypot(...p), k = (3 * p[1]) / d ** 5, f = ((k * p[0]) * u[0] + (k * p[1] - 1 / d ** 3) * u[1] + (k * p[2]) * u[2]) * ((4 * Math.PI * r * r) / n); if (f > 0) out += f; else into -= f; }
  return { out, into };
}

export default {
  controls: [
    { id: 'law', label: 'Law', value: 'gauss', options: [['gauss', 'Charge makes E'], ['magnet', 'No magnetic charge'], ['faraday', 'Changing B makes E'], ['ampere', 'Current or changing E makes B']] },
    { id: 'r', label: 'Radius of ball or loop', value: 1.2, min: 0.5, max: 2, step: 0.05 },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [4.4, 3.3, 7], label: 'Tilted view' },
      top: { from: [0, 9.4, 0.01], label: 'From above' },
      side: { from: [0, 0.3, 9.4], label: 'From the side' },
    });
    const E = s.arrows(C.blue, 90), B = s.arrows(C.red, 90), J = s.arrows(C.amber, 12);
    const ball = s.mesh(new THREE.SphereGeometry(1, 48, 32), C.amber, { opacity: 0.16 }), charge = s.mesh(new THREE.SphereGeometry(0.2, 32, 20), C.red), loop = s.line(C.amber, 5), loop2 = s.line(C.amber, 5);
    const north = s.mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), C.red), south = s.mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), C.blue), plates = [0.45, -0.45].map((y) => { const m = s.mesh(new THREE.CylinderGeometry(1, 1, 0.06, 48), C.pale); m.position.y = y; return m; }), wires = [1.55, -1.55].map((y) => { const m = s.mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 12), C.axis); m.position.y = y; return m; });
    north.position.y = 0.15; south.position.y = -0.15;
    const field = Array.from({ length: 24 }, () => s.line(C.red, 2, 0.75)), pole = s.mesh(new THREE.CylinderGeometry(1, 1, 2, 48, 1, true), C.red, { opacity: 0.1, side: THREE.DoubleSide });
    const word = s.label('', -3.4, 1.2, 0, 'strong'), view = stage.plot({ title: '', x: [0, 1], y: [0, 1] });
    const circle = (r, y) => Array.from({ length: 65 }, (_, i) => [r * Math.cos((i * Math.PI) / 32), y, r * Math.sin((i * Math.PI) / 32)]), dirs = fib(72), disc = [[0, 0], ...[[0.45, 5], [0.85, 10]].flatMap(([q, n]) => Array.from({ length: n }, (_, i) => [q * Math.cos((2 * Math.PI * i) / n), q * Math.sin((2 * Math.PI * i) / n)]))];
    let now = {};
    // Arrows that go round at radius r and height y; v > 0 is anticlockwise seen from above.
    const whirl = (set, from, r, y, v, n = 14) => { for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n; set.put(from + i, [r * Math.cos(a), y, -r * Math.sin(a)], [-v * Math.sin(a), 0, -v * Math.cos(a)]); } return from + n; };
    const live = (t) => {
      const { law, r } = now, up = Math.sin(W * t), rate = Math.cos(W * t);
      if (law === 'faraday') {
        disc.forEach(([x, z], i) => B.put(i, [x, up > 0 ? -0.6 : 0.6, z], [0, 1.2 * up, 0])); B.clear(disc.length);
        E.clear(whirl(E, 0, r, 0, -2 * round(r) * rate));
        view.draw([{ type: 'line', name: 'flux of B through the loop', pts: curve((u) => Math.PI * Math.min(r, 1) ** 2 * Math.sin(W * u), 0, 8), color: C.red }, { type: 'line', name: 'E added up round the loop', pts: curve((u) => -Math.PI * Math.min(r, 1) ** 2 * W * Math.cos(W * u), 0, 8), color: C.blue }, { type: 'mark', x: t % 8 }], { title: 'The faster the flux changes, the larger E', x: [0, 8], y: [-5.4, 5.4], xLabel: 'time (s)' });
      }
      if (law === 'ampere') {
        disc.forEach(([x, z], i) => E.put(i, [x, up > 0 ? 0.4 : -0.4, z], [0, -0.78 * up, 0])); E.clear(disc.length);
        [2.45, 1.75, 1.05, -0.75, -1.45, -2.15].forEach((y, i) => J.put(i, [0.14, rate > 0 ? y : y - 0.6, 0], [0, -0.6 * rate, 0])); J.clear(6);
        const outside = 1 / (2 * Math.max(r, 0.3)); B.clear(whirl(B, whirl(B, 0, r, 1.55, -1.3 * outside * rate), r, 0, -1.3 * round(r) * rate));
        view.draw([{ type: 'line', name: 'current in the wire', pts: curve((u) => Math.cos(W * u), 0, 8), color: C.amber, width: 5 }, { type: 'line', name: 'ε₀ × rate of change of the flux of E', pts: curve((u) => Math.cos(W * u), 0, 8), color: C.blue, width: 2 }, { type: 'mark', x: t % 8 }], { title: 'The gap carries on where the wire stops', x: [0, 8], y: [-1.3, 1.3], xLabel: 'time (s)' });
      }
    };
    return {
      update(p) {
        now = p; const { law, r } = p, is = (k) => law === k, f = (v, d = 2) => stage.number(tidy(v, d)).replace('-', '−');
        ball.visible = is('gauss') || is('magnet'); charge.visible = is('gauss'); north.visible = south.visible = is('magnet'); pole.visible = is('faraday'); plates.concat(wires).forEach((m) => (m.visible = is('ampere')));
        loop.set(is('faraday') ? circle(r, 0) : is('ampere') ? circle(r, 1.55) : []); loop2.set(is('ampere') ? circle(r, 0) : []);
        E.clear(); B.clear(); J.clear(); ball.scale.setScalar(r); ball.position.x = is('magnet') ? 1 : 0;
        field.forEach((l, i) => { if (!is('magnet')) return l.set([]); const az = ((i % 8) * Math.PI) / 4, L = [1.1, 1.8, 2.9][Math.floor(i / 8)]; l.set(curve((q) => q, 0.12, Math.PI - 0.12, 60).map(([q]) => { const d = L * Math.sin(q) ** 2; return [d * Math.sin(q) * Math.cos(az), d * Math.cos(q), d * Math.sin(q) * Math.sin(az)]; })); });
        word.element.textContent = { gauss: '∇·D = ρ', magnet: '∇·B = 0', faraday: '∇×E = −∂B/∂t', ampere: '∇×H = J + ∂D/∂t' }[law];
        if (is('gauss')) {
          dirs.forEach((d, i) => E.put(i, d.map((v) => v * r), d.map((v) => (v * 0.75) / r ** 2))); E.clear(dirs.length);
          view.draw([{ type: 'line', name: 'field', pts: curve((x) => 1 / x ** 2, 0.5, 2), color: C.blue }, { type: 'line', name: 'area', pts: curve((x) => x * x, 0.5, 2), color: C.amber }, { type: 'line', name: 'field × area', pts: [[0.5, 1], [2, 1]], color: C.green, width: 3 }, { type: 'mark', x: r }], { title: 'Field falls as fast as the area grows', x: [0.5, 2], y: [0, 4.2], xLabel: 'radius of the surface' });
          stage.read([['Field at the surface', `${f(1 / r ** 2)} × the field at 1`], ['Area', `${f(r * r)} × the area at 1`], ['Flux: field × area', 'always Q ÷ ε₀'], ['In words', 'count the lines: each starts on a charge']]);
        }
        if (is('magnet')) {
          for (let i = 0; i < 24; i++) { const az = ((i % 8) * Math.PI) / 4, L = [1.1, 1.8, 2.9][Math.floor(i / 8)]; B.put(i, [L * Math.cos(az), 0.12, L * Math.sin(az)], [0, -0.24, 0]); } B.clear(24);
          const g = (x) => through(1, x, 1200), xs = [0.5, 0.6, 0.7, 0.8, 0.88, 1.12, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2].map((x) => [x, g(x)]), v = through(1, Math.abs(r - 1) < 0.06 ? 1.06 : r);
          view.draw([{ type: 'line', name: 'flux going out', pts: xs.map(([x, q]) => [x, q.out]), color: C.red, width: 5 }, { type: 'line', name: 'flux going in', pts: xs.map(([x, q]) => [x, q.into]), color: C.blue, width: 2 }, { type: 'mark', x: r }], { title: 'Out and in, for every size of ball', x: [0.5, 2], y: [0, 40], xLabel: 'radius of the ball' });
          stage.read([['Lines going out', f(v.out, 1)], ['Lines coming in', f(v.into, 1)], ['Difference', 'zero, wherever you put the surface'], ['In words', 'magnetic lines have no ends']]);
        }
        if (is('faraday')) stage.read([['Round the loop', '∮ E · dl = −dΦ/dt'], ['E on the loop, compared with r = 1', f(2 * round(r))], [r < 1 ? 'Inside the pole' : 'Outside the pole', r < 1 ? 'a larger loop catches more flux' : 'B is zero here, and yet E is not'], ['Minus sign', 'E drives a current that fights the change']]);
        if (is('ampere')) stage.read([['Round the wire', '∮ H · dl = I'], ['Round the gap, no charge crosses', r < 1 ? `∮ H · dl = ε₀ dΦ/dt: ${f(100 * r * r, 0)}% of I inside this loop` : '∮ H · dl = ε₀ dΦ/dt = I'], ['H on the gap loop ÷ on the wire loop', f(Math.min(1, r * r))], ['Maxwell’s own term', '∂D/∂t: without it there would be no waves']]);
        live(0.4);
      },
      tick(t) { live(t + 0.4); },
    };
  },
};
