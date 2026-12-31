import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const CQ = 0.2, SU = 0.15, HO = 0.1; // ns
/** Slack (ns) at the second flip-flop, and the shortest period. skew > 0: its clock comes later. */
export const slack = (T, long, short, skew) => ({ setup: T + skew - CQ - long - SU, hold: CQ + short - HO - skew, min: CQ + long + SU - skew });

export default flat([
  { id: 'T', label: 'Clock period', value: 2.5, min: 0.5, max: 5, step: 0.05, unit: 'ns' }, { id: 'long', label: 'Longest logic path', value: 1.8, min: 0.1, max: 4, step: 0.05, unit: 'ns' },
  { id: 'short', label: 'Shortest logic path', value: 0.3, min: 0, max: 2, step: 0.05, unit: 'ns' }, { id: 'skew', label: 'Second clock is later by', value: 0, min: -0.5, max: 0.8, step: 0.05, unit: 'ns' },
], [{ title: 'One clock period between two flip-flops', x: [-0.6, 5.6], y: [0, 4.2], xLabel: 'time (ns)', hover: false }], ({ T, long, short: s0, skew }, n) => {
  const short = Math.min(s0, long), s = slack(T, long, short, skew), t = (v) => `${n(tidy(v, 2))} ns`.replace('-', '−'), a = CQ + short, b = CQ + long, wave = (off, y) => { const p = [[-0.6, y]]; for (let e = off; e < 5.6; e += T) if (e > -0.6) p.push([e, y], [e, y + 0.7], [Math.min(5.6, e + T / 2), y + 0.7], [Math.min(5.6, e + T / 2), y]); p.push([5.6, y]); return p; };
  const okS = s.setup >= 0, okH = s.hold >= 0;
  return {
    draw: [[
      { type: 'line', pts: wave(0, 3.3), color: C.muted, width: 2 }, { type: 'text', at: [-0.55, 3.75], text: 'clock 1', align: 'left' }, { type: 'line', pts: wave(skew, 2.3), color: C.muted, width: 2 }, { type: 'text', at: [-0.55, 2.75], text: 'clock 2', align: 'left' },
      { type: 'band', x: [-0.6, a], y: [1.1, 1.8], color: C.blue, alpha: 0.35 }, { type: 'band', x: [a, b], y: [1.1, 1.8], color: C.amber, alpha: 0.5 }, { type: 'band', x: [b, 5.6], y: [1.1, 1.8], color: C.green, alpha: 0.35 }, { type: 'text', at: [-0.55, 1.45], text: 'old data', align: 'left' }, { type: 'text', at: [(a + b) / 2, 1.45], text: b - a > 0.6 ? 'changing' : '', align: 'center' }, { type: 'text', at: [Math.min(b + 0.1, 4.8), 1.45], text: 'new data', align: 'left' },
      { type: 'band', x: [skew, skew + HO], y: [0.3, 2.1], color: okH ? C.muted : C.red, alpha: 0.6 }, { type: 'text', at: [skew + 0.12, 0.45], text: 'hold', align: 'left' }, { type: 'band', x: [T + skew - SU, T + skew], y: [0.3, 2.1], color: okS ? C.muted : C.red, alpha: 0.6 }, { type: 'text', at: [T + skew - SU - 0.05, 0.45], text: 'setup', align: 'right' },
    ]],
    read: [['Setup slack', `${t(s.setup)}${okS ? '' : ': too slow'}`], ['Hold slack', `${t(s.hold)}${okH ? '' : ': fails at any speed'}`], ['Shortest period', t(s.min)], ['Fastest clock', okH ? `${n(tidy(1000 / s.min, 0))} MHz` : 'none']],
  };
});
