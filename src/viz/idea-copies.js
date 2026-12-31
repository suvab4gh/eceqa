import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const tri = (x, h) => Math.max(0, 1 - Math.abs(x) / h);

export default flat([
  { id: 'w', label: 'Where', value: 'time', options: [['time', 'Sampling a signal'], ['space', 'Antennas in a row'], ['repeat', 'Repeating a pulse']] },
  { id: 'fs', label: 'Sampling rate', value: 12, min: 4, max: 20, step: 0.1, unit: 'kHz', when: (p) => p.w === 'time' },
  { id: 'd', label: 'Antenna spacing', value: 0.5, min: 0.3, max: 2, step: 0.01, unit: 'λ', when: (p) => p.w === 'space' },
  { id: 'T', label: 'Repeat every', value: 4, min: 1.2, max: 12, step: 0.1, unit: 'ms', when: (p) => p.w === 'repeat' },
], [{ title: 'What the other side looks like', x: [-20, 20], y: [0, 1.3], hover: false }], ({ w, fs, d, T }, n) => {
  const t = (v) => n(tidy(v, 2)), ks = Array.from({ length: 21 }, (_, i) => i - 10);
  if (w === 'time') {
    const B = 4, over = fs < 2 * B;
    return {
      draw: [{ series: [...ks.filter((k) => k).map((k) => ({ type: 'line', quiet: true, pts: curve((x) => tri(x - k * fs, B), k * fs - B, k * fs + B, 40), color: C.axis, fill: 0.15 })), over && { type: 'band', x: [fs - B, B], color: C.red, alpha: 0.3, label: 'overlap' }, { type: 'line', name: 'the signal, up to 4 kHz', pts: curve((x) => tri(x, B), -B, B, 60), color: C.blue, width: 3, fill: 0.2 }, { type: 'mark', x: fs / 2, label: 'fs/2' }], x: [-20, 20], y: [0, 1.3], xLabel: 'frequency (kHz)' }],
      read: [['Copies are apart by', `${t(fs)} kHz`], ['Needed', 'more than 8 kHz'], ['Result', over ? 'copies overlap: aliasing' : 'copies are clear: nothing is lost']],
    };
  }
  if (w === 'space') {
    const u0 = 0.5, beams = ks.map((k) => u0 + k / d).filter((u) => Math.abs(u) < 3), seen = beams.filter((u) => Math.abs(u) <= 1.0001);
    return {
      draw: [{ series: [{ type: 'band', x: [-1, 1], color: C.green, alpha: 0.12, label: 'real directions' }, ...beams.map((u) => ({ type: 'line', quiet: true, pts: curve((x) => Math.exp(-(((x - u) / 0.07) ** 2)), u - 0.25, u + 0.25, 50), color: Math.abs(u - u0) < 1e-9 ? C.blue : Math.abs(u) <= 1 ? C.red : C.axis, width: 3, fill: 0.2 }))], x: [-3, 3], y: [0, 1.3], xLabel: 'sin θ. The beam you want points at 30°' }],
      read: [['Beams repeat every λ/d', t(1 / d)], ['Real beams', `${seen.length}`], ['Result', seen.length > 1 ? 'false beams: grating lobes' : 'one beam only']],
    };
  }
  const env = (f) => Math.abs(f) < 1e-9 ? 1 : Math.abs(Math.sin(Math.PI * f) / (Math.PI * f));
  return {
    draw: [{ series: [{ type: 'line', name: 'spectrum of one 1 ms pulse', pts: curve(env, -4, 4, 600), color: C.pale, width: 2 }, { type: 'stem', name: 'spectrum when it repeats', pts: Array.from({ length: 97 }, (_, i) => (i - 48) / T).filter((f) => Math.abs(f) <= 4).map((f) => [f, env(f)]), color: C.blue, r: 3.5 }], x: [-4, 4], y: [0, 1.2], xLabel: 'frequency (kHz)' }],
    read: [['Lines are apart by', `${t(1 / T)} kHz`], ['Repeat less often', 'lines crowd together, towards the smooth curve']],
  };
});
