import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const beat = (t) => Math.exp(-(((t - 0.32) / 0.012) ** 2)) - 0.22 * Math.exp(-(((t - 0.36) / 0.015) ** 2)) + 0.25 * Math.exp(-(((t - 0.6) / 0.05) ** 2)) + 0.12 * Math.exp(-(((t - 0.18) / 0.03) ** 2)); // mV
const hum = (t) => 1000 * Math.sin(2 * Math.PI * 50 * t); // mV, on both wires

export default flat([{ id: 'db', label: 'Common-mode rejection', value: 60, min: 0, max: 120, step: 1, unit: 'dB' }], [{ title: 'Heartbeat after a gain of 1000', x: [0, 1], y: [-3, 3], xLabel: 'time (s)', yLabel: 'V' }, { title: 'What each wire carries (V)', x: [0, 0.1], y: [-1.2, 1.2], xLabel: 'time (s)' }], ({ db }, n) => {
  const k = 10 ** (-db / 20), out = (t) => beat(t) + hum(t) * k, top = Math.min(1100, 1.2 + 1000 * k);
  return {
    draw: [{ x: [0, 1], y: [-top, top], series: [{ type: 'line', name: 'output', pts: curve(out, 0, 1, 2000), color: C.red, width: 1.5 }, { type: 'line', name: 'the heartbeat alone', pts: curve(beat, 0, 1, 600), color: C.blue, width: 2 }] }, [{ type: 'line', name: '1 V of mains hum on both wires', pts: curve((t) => (hum(t) + beat(t)) / 1000, 0, 0.1), color: C.muted }]],
    read: [['Wanted: the difference', '1 mV'], ['Unwanted: common to both', '1000 mV'], ['Hum left over', `${n(tidy(1000 * k, 3))} mV, seen at the input`], ['Can you read the heart?', db >= 80 ? 'yes' : db >= 62 ? 'just about' : 'no']],
  };
});
