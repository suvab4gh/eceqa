import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const VT = 0.02585, q = 1.602e-19, ES = 11.7 * 8.854e-14, EOX = 3.9 * 8.854e-14, VFB = -0.9;
export function mosCap(Na, tox) { // Na per cm³, tox in nm; p-type silicon
  const phi = VT * Math.log(Na / 1e10), cox = EOX / (tox * 1e-7), k = Math.sqrt(2 * q * ES * Na), Wmax = Math.sqrt((4 * ES * phi) / (q * Na));
  // Charge in the silicon (C/cm²) for a surface potential s, holes, dopants and electrons included.
  const Q = (s) => -Math.sign(s) * k * Math.sqrt(Math.max(0, VT * Math.exp(-s / VT) + s - VT + Math.exp((-2 * phi) / VT) * (VT * Math.exp(s / VT) - s - VT)));
  const vg = (s) => VFB + s - Q(s) / cox;
  const surface = (V) => { let a = -0.6, b = 2 * phi + 0.6; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (vg(m) < V) a = m; else b = m; } return (a + b) / 2; };
  const cap = (V, fast) => { let s = surface(V), cs; if (Math.abs(s) < 1e-3) s = 1e-3; if (fast && s > 2 * phi) cs = ES / Wmax; else if (fast && s > 3 * VT) cs = ES / Math.sqrt((2 * ES * (s - VT)) / (q * Na)); else cs = Math.abs((Q(s + 1e-5) - Q(s - 1e-5)) / 2e-5); return cs / (cs + cox); };
  return { phi, cox, Wmax, Q, surface, cap, vth: VFB + 2 * phi + Math.sqrt(4 * q * ES * Na * phi) / cox };
}

export default flat([
  { id: 'v', label: 'Gate voltage', value: 1.5, min: -3, max: 3, step: 0.02, unit: 'V' },
  { id: 'tox', label: 'Oxide thickness', value: 10, min: 2, max: 40, step: 1, unit: 'nm' },
  { id: 'Na', label: 'Body doping (p-type)', value: 1e17, min: 1e15, max: 1e18, log: true, unit: '/cm³' },
], [
  { title: 'Bands from the gate into the silicon', x: [-0.25, 1], y: [-2, 2], xLabel: 'depth, as a share of the picture', yLabel: 'energy (eV)', hover: false },
  { title: 'Capacitance, as a share of the oxide’s', x: [-3, 3], y: [0, 1.08], xLabel: 'gate voltage (V)' },
], ({ v, tox, Na }, n) => {
  const m = mosCap(Na, tox), s = m.surface(v), W = s > 0 ? Math.min(m.Wmax, Math.sqrt((2 * ES * s) / (q * Na))) : 0, span = 1.6 * m.Wmax, LD = Math.sqrt((ES * VT) / (q * Na));
  const psi = (x) => (s > 0 ? (x * span < W ? s * (1 - (x * span) / W) ** 2 : 0) : s * Math.exp((-x * span) / LD)), Ei = (x) => m.phi - psi(x), band = (d, c, name) => ({ type: 'line', name, pts: curve((x) => Ei(x) + d, 0, 1), color: c, width: name ? 3 : 1.5 });
  const mode = v < VFB - 0.02 ? 'accumulation: holes gather' : v < VFB + 0.02 ? 'flat band' : s < 2 * m.phi - 0.01 ? 'depletion' : 'inversion: electrons gather';
  const drop = v - VFB - s, cv = (fast) => curve((u) => m.cap(u, fast), -3, 3, 240);
  return {
    draw: [[
      { type: 'band', x: [-0.12, 0], color: C.amber, alpha: 0.25, label: 'oxide' }, { type: 'band', x: [-0.25, -0.12], color: C.axis, alpha: 0.35, label: 'gate' }, W > 0 && { type: 'band', x: [0, W / span], color: C.red, alpha: 0.08, label: 'depleted' },
      band(0.56, C.blue, 'conduction band'), band(-0.56, C.red, 'valence band'), { ...band(0, C.green), dash: [5, 4] }, { type: 'mark', y: 0, label: 'Fermi level' },
      { type: 'line', pts: [[-0.12, Ei(0) + 0.9 - drop], [0, Ei(0) + 0.9]], color: C.amber, width: 3 }, { type: 'line', pts: [[-0.25, -v], [-0.12, -v]], color: C.ink, width: 4 },
      s > 2 * m.phi - 0.03 && { type: 'dots', pts: Array.from({ length: 9 }, (_, i) => [0.008 + 0.006 * i, Ei(0.008 + 0.006 * i) + 0.64 + 0.05 * (i % 3)]), color: C.blue, r: 4 }, s < -0.05 && { type: 'dots', pts: Array.from({ length: 9 }, (_, i) => [0.008 + 0.006 * i, Ei(0.008 + 0.006 * i) - 0.64 - 0.05 * (i % 3)]), color: C.red, r: 4 },
    ], [{ type: 'line', name: 'slow signal', pts: cv(false), color: C.green, width: 3 }, { type: 'line', name: 'fast signal', pts: cv(true), color: C.amber }, { type: 'mark', x: VFB, label: 'flat band' }, { type: 'mark', x: m.vth, label: 'threshold' }, { type: 'dots', pts: [[v, m.cap(v, false)], [v, m.cap(v, true)]], color: C.ink, r: 5 }]],
    read: [['Surface potential', `${n(tidy(s))} V`], ['Depletion width', `${n(tidy(W * 1e7, 1))} nm`], ['Threshold', `${n(tidy(m.vth))} V`], ['Oxide capacitance', `${n(+(m.cox * 1e9).toPrecision(3))} nF/cm²`], ['State', mode]],
  };
});
