import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export const voice = (t) => 0.55 * Math.sin(2 * Math.PI * t) + 0.3 * Math.sin(2 * Math.PI * 2.3 * t + 1) + 0.1 * Math.sin(2 * Math.PI * 4.1 * t + 2);
/** Codes a signal with N bits a sample at rate r. pcm rounds the sample, dpcm rounds its distance from a prediction. */
export function code(kind, N, r, a = 0.95, T = 40) {
  const L = 2 ** N, out = [];
  let last = voice(0), big = 0;
  for (let i = 0; i < T * r; i++) big = Math.max(big, Math.abs(voice(i / r) - a * voice((i - 1) / r)));
  const span = kind === 'pcm' ? 1 : Math.min(1, big * 1.1), step = (2 * span) / L;
  let sig = 0, err = 0;
  for (let i = 0; i < T * r; i++) {
    const x = voice(i / r), guess = kind === 'pcm' ? 0 : a * last, q = Math.max(0, Math.min(L - 1, Math.floor((x - guess + span) / step))), y = guess + (q + 0.5) * step - span;
    out.push([i / r, x, y, q, guess]); last = y; sig += x * x; err += (x - y) ** 2;
  }
  return { out, step, snr: 10 * Math.log10(sig / err) };
}

export default flat([{ id: 'kind', label: 'Send', value: 'pcm', options: [['pcm', 'Each sample: PCM'], ['dpcm', 'Only the change: DPCM']] }, { id: 'N', label: 'Bits per sample', value: 3, min: 1, max: 8, step: 1, jump: true }, { id: 'r', label: 'Samples per second', value: 20, min: 10, max: 60, step: 2 }], [{ title: 'Signal, and what the receiver rebuilds', x: [0, 2], y: [-1.1, 1.1], xLabel: 'time (s)' }, { title: 'What is actually sent', x: [0, 2], y: [-1.1, 1.1], xLabel: 'time (s)' }], ({ kind, N, r }, n) => {
  const s = code(kind, N, r), show = s.out.filter((p) => p[0] <= 2), t = (v, d = 1) => n(tidy(v, d)), other = code(kind === 'pcm' ? 'dpcm' : 'pcm', N, r), sent = show.map((p) => [p[0], p[2] - p[4]]);
  return {
    draw: [[{ type: 'line', name: 'signal', pts: Array.from({ length: 401 }, (_, i) => [i / 200, voice(i / 200)]), color: C.blue, width: 2 }, { type: 'line', name: 'rebuilt', pts: show.flatMap((p) => [[p[0], p[2]], [Math.min(2, p[0] + 1 / r), p[2]]]), color: C.red, width: 2.5 }], [{ type: 'stem', pts: sent, color: C.green }]],
    read: [['Bit rate', `${n(N)} × ${n(r)} = ${n(N * r)} bit/s`], ['Signal-to-noise', `${t(s.snr)} dB`], [kind === 'pcm' ? 'DPCM with the same bits' : 'PCM with the same bits', `${t(other.snr)} dB`], ['First codewords', show.slice(0, 4).map((p) => p[3].toString(2).padStart(N, '0')).join(' ')], ['Step', t(s.step, 3)]],
  };
});
