import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

/** The states a register goes through, as 4-bit numbers, before it repeats. */
export function states(k, m) {
  const next = { count: (s) => (s + 1) % m, ring: (s) => ((s >> 1) | ((s & 1) << 3)) & 15, johnson: (s) => (s >> 1) | ((~s & 1) << 3), lfsr: (s) => (s >> 1) | (((s ^ (s >> 1)) & 1) << 3) }[k], list = [];
  let s = k === 'ring' || k === 'lfsr' ? 8 : 0;
  do { list.push(s); s = next(s); } while (s !== list[0] && list.length < 20);
  return list;
}
// Input used to compare a latch with a flip-flop: changes at these times (in clock periods).
const D = [[0, 0], [0.7, 1], [1.2, 0], [1.4, 1], [2.3, 0], [2.7, 1], [2.9, 0], [3.6, 1], [5.1, 0], [5.25, 1], [5.35, 0], [6.6, 1]];
const dAt = (t) => D.reduce((v, [a, b]) => (t >= a ? b : v), 0), clk = (t) => +(t - Math.floor(t) < 0.5);
/** Latch (open while the clock is high) and flip-flop (samples on the rise) driven by the same input. */
export function store(t) { const f = Math.floor(t); return { d: dAt(t), latch: clk(t) ? dAt(t) : dAt(f + 0.4999), ff: dAt(f) }; }

const trace = (f, y, a, b, step = 0.01) => { const p = []; let last = null; for (let t = a; t <= b + 1e-9; t += step) { const v = f(t); if (last !== null && v !== last) p.push([t, y + 0.7 * last]); if (last === null || v !== last) p.push([t, y + 0.7 * v]); last = v; } p.push([b, y + 0.7 * last]); return p; };

export default circuitPage([
  { id: 'k', label: 'Show', value: 'latch', options: [['latch', 'Latch or flip-flop'], ['count', 'Counter'], ['ring', 'Ring'], ['johnson', 'Johnson'], ['lfsr', 'LFSR']] },
  { id: 't', label: 'Clock periods', value: 2.6, min: 0, max: 8, step: 0.05, when: (p) => p.k === 'latch' }, { id: 'c', label: 'Clock edges', value: 3, min: 0, max: 16, step: 1, jump: true, when: (p) => p.k !== 'latch' }, { id: 'm', label: 'Count to', value: 10, min: 2, max: 16, step: 1, jump: true, when: (p) => p.k === 'count' },
], [10.4, 4.4], [{ title: 'Waves in time', x: [0, 8], y: [-0.2, 4], xLabel: 'clock periods', hover: false }], ({ k, t, c, m }) => {
  const col = (v) => (v ? C.red : C.blue);
  if (k === 'latch') {
    const s = store(t), open = clk(t), box = (y, name, note, q, on) => [{ k: 'text', at: [2.4, y], text: `D = ${s.d}`, bold: true, align: 'end', color: col(s.d) }, { k: 'wire', pts: [[2.6, y], [4, y]], color: col(s.d) }, { k: 'block', at: [5.2, y], w: 2.4, h: 1.2, label: name, color: on ? C.amber : C.ink }, { k: 'wire', pts: [[6.4, y], [7.8, y]], color: col(q) }, { k: 'text', at: [8, y], text: `Q = ${q}`, bold: true, align: 'start', color: col(q) }, { k: 'text', at: [5.2, y + 0.9], text: note, color: C.muted }];
    return {
      parts: [...box(0.9, 'D latch', open ? 'open: Q follows D' : 'closed: Q is kept', s.latch, open), ...box(2.9, 'D flip-flop', 'looks at D only at the rising edge', s.ff, false)],
      draw: [{ x: [0, 8], y: [-0.2, 4], series: [{ type: 'line', name: 'clock', pts: trace(clk, 3.1, 0, 8), color: C.muted, width: 2 }, { type: 'line', name: 'D', pts: trace(dAt, 2.1, 0, 8), color: C.green, width: 2.5 }, { type: 'line', name: 'latch', pts: trace((x) => store(x).latch, 1.1, 0, 8), color: C.amber, width: 2.5 }, { type: 'line', name: 'flip-flop', pts: trace((x) => store(x).ff, 0.1, 0, 8), color: C.red, width: 2.5 }, { type: 'mark', x: t, label: 'now' }] }],
      read: [['Clock', open ? 'high' : 'low'], ['Latch', open ? 'copies every glitch' : 'holds'], ['Flip-flop', 'changes once a period at most'], ['Inside a flip-flop', 'two latches, open in turn']],
    };
  }
  const list = states(k, m), at = (i) => list[((i % list.length) + list.length) % list.length], q = at(c), x = (i) => 1.8 + 2.2 * i, shift = k !== 'count', back = { ring: 'straight back', johnson: 'back, turned over', lfsr: 'back, last two XORed' }[k];
  return {
    parts: [...[3, 2, 1, 0].flatMap((b, i) => { const v = (q >> b) & 1; return [{ k: 'block', at: [x(i), 1.8], w: 1.3, h: 1.4, label: `Q${b}\n${v}`, color: col(v), ink: col(v) }, i < 3 && shift ? { k: 'wire', pts: [[x(i) + 0.65, 1.8], [x(i + 1) - 0.65, 1.8]] } : null]; }), ...(shift ? [{ k: 'wire', pts: [[x(3) + 0.65, 1.8], [9.8, 1.8], [9.8, 3.5], [0.6, 3.5], [0.6, 1.8], [1.15, 1.8]], color: C.amber }, { k: 'text', at: [5.2, 3.85], text: back, bold: true }, { k: 'flow', pts: [[9.8, 1.8], [9.8, 3.5], [0.6, 3.5], [0.6, 1.8]], i: 1 }] : [{ k: 'block', at: [5.1, 3.6], w: 4.4, h: 0.9, label: `next = now + 1, back to 0 at ${m}` }])],
    draw: [{ x: [0, 17], y: [-0.2, 4], series: [...[3, 2, 1, 0].map((b, i) => ({ type: 'line', name: `Q${b}`, pts: trace((u) => (at(Math.floor(u)) >> b) & 1, 3.1 - i, 0, 17, 0.05), color: [C.red, C.amber, C.green, C.blue][i], width: 2.5 })), { type: 'mark', x: c + 0.02 }] }],
    read: [['State now', `${q.toString(2).padStart(4, '0')} = ${q}`], ['Different states', `${list.length} of 16`], ['Each output repeats every', `${list.length} clocks`], ['Use', { count: 'counting, dividing a clock', ring: 'one output on at a time, no decoder', johnson: 'glitch-free decoding, 2n states', lfsr: 'cheap random-looking bits, 2ⁿ − 1 states' }[k]]],
  };
});
