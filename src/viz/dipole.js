import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

/** Far field of a thin wire of length L wavelengths, fed in the middle, at angle a from the wire. Referred to the largest current. */
export const field = (L, a) => { const s = Math.sin(a), h = Math.PI * L; return Math.abs(s) < 1e-6 ? 0 : (Math.cos(h * Math.cos(a)) - Math.cos(h)) / s; };
/** Radiation resistance at the current maximum, at the terminals, and directivity. */
export function numbers(L) {
  let sum = 0, top = 0; const n = 2000; for (let i = 0; i < n; i++) { const a = ((i + 0.5) * Math.PI) / n, f = field(L, a) ** 2; sum += f * Math.sin(a) * (Math.PI / n); top = Math.max(top, f); }
  return { rm: 60 * sum, rin: (60 * sum) / Math.sin(Math.PI * L) ** 2, D: (2 * top) / sum, top: Math.sqrt(top) };
}
const NT = 160, NP = 48;

export default {
  controls: [
    { id: 'L', label: 'Length of the wire', value: 0.5, min: 0.05, max: 2.5, step: 0.01, unit: 'λ' },
    { id: 'g', label: 'Kind', value: 'di', options: [['di', 'Dipole in free space'], ['mono', 'Upper half over a ground plane']] },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [6.2, 4, 8], label: 'Tilted view' },
      side: { from: [0, 0.2, 10.4], label: 'From the side' },
      top: { from: [0, 10.4, 0.01], label: 'Along the wire' },
    });
    const surf = gridSurface(NT, NP), sheet = s.mesh(surf, '#ffffff', { side: THREE.DoubleSide, opacity: 0.6 }); sheet.material.vertexColors = true;
    const ground = s.mesh(new THREE.CircleGeometry(3.4, 64).rotateX(-Math.PI / 2), C.pale, { opacity: 0.7, side: THREE.DoubleSide }), wire = s.line(C.ink, 7), current = s.line(C.red, 4), other = s.line(C.red, 4), name = s.label('current', 0, 0, 0);
    const cut = stage.plot({ title: 'Strength in each direction', x: [0, 180], y: [0, 1.05], xTicks: [0, 45, 90, 135, 180], xLabel: 'angle from the wire (degrees)' }), res = stage.plot({ title: 'Radiation resistance at the feed (Ω)', x: [0.05, 0.9], y: [0, 300], xLabel: 'length ÷ wavelength' });
    return {
      update({ L, g }) {
        const mono = g === 'mono', v = numbers(L), f = (a) => (mono && a > Math.PI / 2 + 1e-9 ? 0 : Math.abs(field(L, a)) / v.top), half = Math.min(2.6, 0.55 + 0.8 * L), h = L / 2, I = (z) => Math.sin(2 * Math.PI * (h - Math.abs(z) * (h / half))), q = (x, d = 1) => stage.number(tidy(x, d));
        surf.shape((i, j) => { const a = (Math.PI * i) / NT, p = (2 * Math.PI * j) / NP, r = 2.6 * f(a); return [r * Math.sin(a) * Math.cos(p), r * Math.cos(a), r * Math.sin(a) * Math.sin(p)]; }, (p) => blues(Math.hypot(...p) / 2.6));
        ground.visible = mono; wire.set([[0, mono ? 0 : -half, 0], [0, half, 0]]);
        const shape = curve((z) => I(z), mono ? 0 : -half, half, 100).map(([z, w]) => [0.75 * w, z, 0]); current.set(shape); other.set([]); const big = shape.reduce((a, b) => (Math.abs(b[0]) > Math.abs(a[0]) ? b : a)); name.position.set(big[0] + 0.55 * Math.sign(big[0]), big[1], 0);
        cut.draw([{ type: 'mark', y: Math.SQRT1_2, label: 'half power' }, { type: 'line', pts: curve((d) => f((d * Math.PI) / 180), 0, 180, 360), color: C.blue, width: 3 }]);
        const k = mono ? 0.5 : 1; res.draw([{ type: 'line', pts: curve((x) => k * numbers(x).rin, 0.05, 0.9, 85), color: C.red, width: 3 }, ...(L <= 0.9 ? [{ type: 'dots', pts: [[L, k * v.rin]], color: C.ink, r: 6 }] : [])]);
        const peak = curve((d) => f((d * Math.PI) / 180), 0, mono ? 90 : 180, 1800).reduce((a, b) => (b[1] > a[1] + 1e-6 ? b : a))[0], D = (mono ? 2 : 1) * v.D, edge = (dir) => { let d = peak; while (d > 0 && d < (mono ? 90 : 180) && f((d * Math.PI) / 180) > Math.SQRT1_2) d += dir * 0.05; return d; };
        stage.read([['Strongest at', `${q(peak, 0)}° from the wire`], ['Beam width at half power', `${q(edge(1) - edge(-1), 0)}°`], ['Directivity', `${q(D, 2)} (${q(10 * Math.log10(D), 2)} dBi)`], ['Radiation resistance at the feed', Math.abs(Math.sin(Math.PI * L)) < 0.12 ? 'very large: the feed sits at a current zero' : `${q(k * v.rin)} Ω`], [mono ? 'Height of the mast' : 'Each arm', `${q(L / 2, 3)} λ`]]);
      },
    };
  },
};
