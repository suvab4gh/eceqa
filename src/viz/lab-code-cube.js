import { C } from './lib/colors.js';
import { scene3d, THREE } from './lib/scene3d.js';

const CODES = { rep: { name: 'Repeat three times', words: [0, 7], rate: '1/3' }, par: { name: 'Two bits and a parity bit', words: [0, 3, 5, 6], rate: '2/3' }, all: { name: 'No protection', words: [0, 1, 2, 3, 4, 5, 6, 7], rate: '1' } };
const ones = (v) => (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1), at = (v) => [((v >> 2) & 1) * 2 - 1, ((v >> 1) & 1) * 2 - 1, (v & 1) * 2 - 1];
/** Smallest distance between two codewords. */
export const dmin = (words) => Math.min(...words.flatMap((a, i) => words.slice(i + 1).map((b) => ones(a ^ b))));

export default {
  controls: [{ id: 'k', label: 'Code', value: 'rep', options: Object.entries(CODES).map(([k, v]) => [k, v.name]) }, { id: 'r', label: 'Received word', value: 2, min: 0, max: 7, step: 1, jump: true }],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [4.4, 3, 5.4], label: 'Tilted view' },
      diagonal: { from: [5, 5, 5], label: 'Along 000 to 111' },
    });
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) s.line(C.axis, 2).set([at(a), at(a | b)]);
    const balls = Array.from({ length: 8 }, (_, v) => { const m = s.mesh(new THREE.SphereGeometry(0.17, 24, 16), C.pale); m.position.set(...at(v)); const p = at(v); s.label(v.toString(2).padStart(3, '0'), p[0] * 1.28, p[1] * 1.28, p[2] * 1.28, 'strong'); return m; }), halo = s.mesh(new THREE.SphereGeometry(0.3, 24, 16), C.amber, { opacity: 0.45 }), ways = [0, 1, 2, 3, 4].map(() => s.line(C.amber, 5));
    return {
      update({ k, r }) {
        const { words, rate } = CODES[k], d = dmin(words), far = words.map((w) => ones(w ^ r)), best = Math.min(...far), near = words.filter((_, i) => far[i] === best);
        balls.forEach((m, v) => { const w = words.includes(v); m.material.color.set(w ? C.blue : C.pale); m.scale.setScalar(w ? 1.35 : 1); });
        halo.position.set(...at(r));
        ways.forEach((l, i) => { const w = near[i]; if (w === undefined || best === 0) return l.set([]); let v = r; const pts = [at(v)]; for (const b of [4, 2, 1]) if ((v ^ w) & b) { v ^= b; pts.push(at(v)); } l.set(pts); });
        stage.read([['Smallest distance', `${d} edges`], ['It can detect', `${d - 1} error${d === 2 ? '' : 's'}`], ['It can correct', `${Math.floor((d - 1) / 2)}`], ['Rate', rate], ['This word', best === 0 ? 'is a codeword: accepted' : near.length === 1 ? `goes to ${near[0].toString(2).padStart(3, '0')}, ${best} away` : `is equally near to ${near.length} codewords: seen, not repaired`]]);
      },
    };
  },
};
