import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Diode and RC following an AM wave with 30 carrier cycles per message cycle. tau is in message cycles. */
export function follow(mu, tau) {
  const out = [], N = 6000, dt = 2 / N;
  let v = 0, worst = 0;
  for (let i = 0; i <= N; i++) { const t = i * dt, e = 1 + mu * Math.cos(2 * Math.PI * t), x = e * Math.cos(2 * Math.PI * 30 * t); v = Math.max(x, v * Math.exp(-dt / tau)); if (t > 0.1) worst = Math.max(worst, v - e); if (i % 6 === 0) out.push([t, v]); }
  return { out, over: worst };
}

export default flat([{ id: 'tau', label: 'RC, in message periods', value: 0.1, min: 0.005, max: 1, step: 0.1, log: true }, { id: 'mu', label: 'Index μ', value: 0.6, min: 0.1, max: 0.95, step: 0.05 }], [{ title: 'What the capacitor holds', x: [0, 2], y: [0, 2.1], xLabel: 'message cycles', hover: false }], ({ tau, mu }, n) => {
  const s = follow(mu, tau), limit = Math.sqrt(1 - mu * mu) / (2 * Math.PI * mu), t = (v) => n(+v.toPrecision(2));
  return {
    draw: [[{ type: 'line', name: 'carrier', pts: Array.from({ length: 1801 }, (_, i) => { const u = i / 900; return [u, (1 + mu * Math.cos(2 * Math.PI * u)) * Math.cos(60 * Math.PI * u)]; }), color: C.pale, width: 1 }, { type: 'line', name: 'envelope', pts: Array.from({ length: 201 }, (_, i) => [i / 100, 1 + mu * Math.cos((2 * Math.PI * i) / 100)]), color: C.green, width: 2, dash: [5, 4] }, { type: 'line', name: 'detector', pts: s.out, color: C.red, width: 2.5 }]],
    read: [['RC now', `${t(tau)} message periods`], ['It must be below', `√(1 − μ²) ÷ (2π μ) = ${t(limit)}`], ['and well above', 'one carrier period, 0.033'], ['Verdict', tau > limit ? 'too slow: it cuts corners' : tau < 0.05 ? 'too fast: it follows the carrier' : 'good']],
  };
});
