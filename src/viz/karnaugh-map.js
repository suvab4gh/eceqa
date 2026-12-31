import { minimise } from '../core/index.js';
import { C } from './lib/colors.js';
import { gridSurface, scene3d, THREE } from './lib/scene3d.js';

const GRAY = [0, 1, 3, 2]; // 00, 01, 11, 10
const CELL = (row, col) => GRAY[row] * 4 + GRAY[col]; // AB picks the row, CD the column
const LU = 8, LV = 3.2, SUB = 8;
const bits = (n) => n.toString(2).padStart(2, '0');

export default {
  // `on` and `dc` hold one bit per minterm; readers change them on the map.
  controls: [
    { id: 'wrap', label: 'Roll the map up', value: 0, min: 0, max: 1, step: 0.01 },
    { id: 'group', label: 'Show group number (0 for all)', value: 0, min: 0, max: 8, step: 1, jump: true },
    { id: 'on', label: 'Ones, as a number', value: 62885, min: 0, max: 65535, step: 1, jump: true, when: () => false },
    { id: 'dc', label: 'Don’t-cares, as a number', value: 0, min: 0, max: 65535, step: 1, jump: true, when: () => false },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [0, 8.5, 6.5], at: [0, 0, 0], label: 'From above' },
      side: { from: [1.6, 6.6, 6.8], at: [0, 0, 0.7], label: 'Rolled up' },
    });

    // Curl the sheet upwards into a tube, so that its top and bottom edges meet
    // on top, then bend the tube into a ring whose ends meet nearest the reader.
    let a1 = 0, a2 = 0;
    const roll = (u, v, out = 0) => { // `out` lifts a point off the outside
      const k1 = (2 * Math.PI * a1) / LV, k2 = (2 * Math.PI * a2) / LU, x = (u - 0.5) * LU, t = (v - 0.5) * LV;
      const r = k1 > 1e-4 ? 1 / k1 : 0;
      const side = r ? (r + out) * Math.sin(k1 * t) : t;
      const up = r ? r - (r + out) * Math.cos(k1 * t) - (a1 * LV) / 2 / Math.PI : -out;
      if (k2 <= 1e-4) return [x, up, side];
      const R = 1 / k2;
      return [(R - side) * Math.sin(k2 * x), up, R - (R - side) * Math.cos(k2 * x)];
    };
    const GAP = 0.05;
    const patch = (row, col) => (i, j) => roll(
      (col + GAP + ((1 - 2 * GAP) * i) / SUB) / 4, (row + GAP + ((1 - 2 * GAP) * j) / SUB) / 4);

    const cells = [], names = [];
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        const g = gridSurface(SUB, SUB);
        cells.push({ row, col, m: CELL(row, col), g, mesh: s.mesh(g, C.pale, { side: THREE.DoubleSide }) });
        names.push(s.label(String(CELL(row, col)), 0, 0, 0, 'cell'));
      }

    // The flat map, with real buttons.
    const box = document.createElement('div');
    box.className = 'kmap';
    const table = document.createElement('div');
    table.className = 'kmap-grid';
    table.append(Object.assign(document.createElement('span'), { textContent: 'AB\\CD' }));
    for (let col = 0; col < 4; col++) table.append(Object.assign(document.createElement('span'), { textContent: bits(GRAY[col]) }));
    const buttons = [];
    let on = 0, dc = 0;
    stage.before = () => { // hide numbers on the far side of the ring
      for (const n of names) n.visible = a1 < 0.3 || n.normal.dot(s.camera.position.clone().sub(n.position).normalize()) > 0.25;
    };
    for (let row = 0; row < 4; row++) {
      table.append(Object.assign(document.createElement('span'), { textContent: bits(GRAY[row]) }));
      for (let col = 0; col < 4; col++) {
        const m = CELL(row, col), b = document.createElement('button');
        b.type = 'button';
        b.addEventListener('click', () => { // 0 -> 1 -> don't care -> 0
          const bit = 1 << m;
          stage.user(on & bit ? { on: on & ~bit, dc: dc | bit, group: 0 } : dc & bit ? { dc: dc & ~bit, group: 0 } : { on: on | bit, group: 0 });
        });
        table.append(b);
        buttons.push([m, b]);
      }
    }
    const side = document.createElement('div');
    side.className = 'kmap-terms';
    box.append(table, side);
    stage.dom(box);

    return {
      update(p) {
        on = Math.round(p.on); dc = Math.round(p.dc) & ~on;
        a1 = Math.min(1, p.wrap * 2); a2 = Math.max(0, p.wrap * 2 - 1);
        const primes = on ? minimise(on, dc) : [], used = primes.filter((t) => t.chosen);
        const pick = Math.min(Math.round(p.group), used.length), shown = pick ? [used[pick - 1]] : [];
        const holds = (t, m) => (m & ~t.free) === t.value;

        cells.forEach((c, i) => {
          const picked = shown.some((t) => holds(t, c.m)), one = on >> c.m & 1;
          c.g.shape(patch(c.row, c.col));
          c.mesh.material.color.set(picked ? C.amber : one ? C.blue : dc >> c.m & 1 ? '#9db4ea' : '#dde2e6');
          const mid = [(c.col + 0.5) / 4, (c.row + 0.5) / 4], q = new THREE.Vector3(...roll(...mid, 0.1));
          names[i].position.copy(q);
          names[i].normal = q.clone().sub(new THREE.Vector3(...roll(...mid))).normalize();
          names[i].element.classList.toggle('light', !!one && !picked);
        });

        for (const [m, b] of buttons) {
          const v = on >> m & 1 ? '1' : dc >> m & 1 ? '×' : '0';
          b.textContent = v;
          b.className = `${v === '1' ? 'one' : v === '×' ? 'dc' : ''} ${shown.some((t) => holds(t, m)) ? 'pick' : ''}`;
          b.setAttribute('aria-label', `minterm ${m}: ${v === '×' ? 'don’t care' : v}`);
        }
        const held = [...side.querySelectorAll('button')].indexOf(document.activeElement);
        side.replaceChildren(Object.assign(document.createElement('p'), { textContent: on ? `F = ${used.map((t) => t.name).join(' + ')}` : 'F = 0' }),
          ...used.map((t, i) => {
            const b = Object.assign(document.createElement('button'), { type: 'button', textContent: `${t.name}${t.essential ? ', essential' : ''}` });
            b.setAttribute('aria-pressed', String(pick === i + 1));
            b.addEventListener('click', () => stage.user({ group: pick === i + 1 ? 0 : i + 1 }));
            return b;
          }));
        if (held >= 0) side.querySelectorAll('button')[held]?.focus(); // keep the keyboard's place

        const ones = [...on.toString(2)].filter((x) => x === '1').length;
        const letters = (t) => t.name === '1' ? 0 : t.name.replace(/′/g, '').length;
        stage.read([
          ['Ones on the map', String(ones)],
          ['Letters before', String(ones * 4)],
          ['Letters after', String(used.reduce((n, t) => n + letters(t), 0))],
          ['Prime implicants', on ? primes.map((t) => t.name).join(', ') : 'none'],
        ]);
      },
    };
  },
};
