import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'p', label: 'How often a 1 is sent', value: 0.6, min: 0.01, max: 0.99, step: 0.01 }, { id: 'h', label: 'A 1 arrives as 1', value: 0.9, min: 0.5, max: 1, step: 0.01 }, { id: 'f', label: 'A 0 arrives as 1', value: 0.1, min: 0, max: 0.5, step: 0.01 },
], [{ title: 'The whole square is every case. Area is chance.', x: [0, 1], y: [0, 1], hover: false }], ({ p, h, f }, n) => {
  const a = p * h, b = (1 - p) * f, t = (v) => n(tidy(v));
  return {
    draw: [[
      { type: 'band', x: [0, p], y: [0, h], color: C.blue, alpha: 0.55 }, { type: 'band', x: [0, p], y: [h, 1], color: C.blue, alpha: 0.12 }, { type: 'band', x: [p, 1], y: [0, f], color: C.red, alpha: 0.55 }, { type: 'band', x: [p, 1], y: [f, 1], color: C.red, alpha: 0.12 },
      { type: 'text', at: [p / 2, h / 2], text: `1 sent, 1 received: ${t(a)}` }, { type: 'text', at: [(1 + p) / 2, Math.max(0.05, f / 2)], text: `0 sent, 1 received: ${t(b)}` }, { type: 'line', pts: [[p, 0], [p, 1]], color: C.ink, width: 2 },
    ]],
    read: [['You received a 1. All cases like that', t(a + b)], ['A 1 was really sent', `${t(a)} ÷ ${t(a + b)} = ${t(a / (a + b))}`], ['Before you looked it was', t(p)], ['So the evidence', a / (a + b) > p + 0.005 ? 'raised your belief' : 'changed little']],
  };
});
