import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

export default {
  controls: [{ id: 'k', label: 'Material', value: 'p', options: [['p', 'p-type: holes'], ['n', 'n-type: electrons']] }, { id: 'B', label: 'Magnetic field, out of the screen', value: 0.5, min: -1, max: 1, step: 0.05, unit: 'T' }, { id: 'N', label: 'Carriers', value: 1e15, min: 1e14, max: 1e17, log: true, unit: '/cm³' }],
  create(stage) {
    const bar = stage.big({ title: '1 mA through a bar 0.1 mm thick', x: [0, 10], y: [-2, 2], hover: false });
    let now = 0;
    const show = ({ k, B, N }) => {
      const p = k === 'p', V = (1e-3 * B) / (1.602e-19 * N * 1e6 * 1e-4), way = p ? 1 : -1, bend = -Math.sign(B) * Math.min(1, Math.abs(B) * 2); // both kinds are pushed the same way
      const dots = Array.from({ length: 60 }, (_, i) => { const y0 = ((i * 37) % 60) / 60 - 0.5, x = (((i * 1.61 + way * now * 1.4) % 10) + 10) % 10; return [x, y0 * 2.3 * (1 - 0.35 * Math.abs(bend)) + bend * 0.45]; }), edge = 1.45 * (bend || 0);
      bar.draw([
        { type: 'band', x: [0, 10], y: [-1.4, 1.4], color: p ? C.red : C.blue, alpha: 0.08 }, { type: 'dots', pts: dots, color: p ? C.red : C.blue, r: 4.5 }, { type: 'arrow', from: [3.5, 1.72], to: [6.5, 1.72], color: C.amber, label: 'current' },
        Math.abs(B) > 0.02 && { type: 'text', at: [5, Math.sign(edge) * 1.25], text: p ? '+ + + + + + + +' : '− − − − − − − −', color: C.ink }, Math.abs(B) > 0.02 && { type: 'text', at: [5, -Math.sign(edge) * 1.25], text: p ? '− − − − − − − −' : '+ + + + + + + +', color: C.ink },
      ]);
      const t = stage.number;
      stage.read([['Force q v × B pushes them', Math.abs(B) < 0.02 ? 'nowhere' : B > 0 ? 'down' : 'up'], ['Voltage, bottom minus top', `${t(+(1000 * V * way).toPrecision(3))} mV`], ['Its sign tells you', p ? 'the carriers are positive' : 'the carriers are negative'], ['Its size tells you', 'how many: fewer carriers, more volts']]);
    };
    return { update: show, tick(t, p) { now = t; show(p); } };
  },
};
