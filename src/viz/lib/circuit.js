// Draws a schematic in the scene, with dots that move where current flows.
// Positions are in grid squares. A part is one of
//   { k: 'wire', pts: [[x, y], ...], color }
//   { k: 'R'|'L'|'C'|'V'|'AC'|'I'|'D'|'zener'|'switch'|'box', a, b, label, side, color, open }
//       from a to b. V has + at a. I and D point from a to b. side: -1 puts the label on the other side.
//   { k: 'nmos'|'pmos'|'npn', at, label, on }   gate or base 1 left, other ends 1 up and 1 down
//   { k: 'opamp', at, flip }                    inputs 1.5 left and 0.5 up or down (− on top), output 1.5 right
//   { k: 'and'|'or'|'xor'|'nand'|'nor'|'not', at, label }   inputs 1 left (0.3 up and down), output 1 right
//   { k: 'block', at, w, h, label, color }      a labelled rectangle
//   { k: 'gnd'|'dot'|'open', at }  { k: 'supply', at, label }  { k: 'text', at, text, align, color, bold }
//   { k: 'flow', pts, i }                       moving dots; i is the speed, its sign the direction
import { C } from './colors.js';

const U = 40;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const BODY = { // half length, then the shape drawn along x
  R: [24, 'M-24 0l4-8 8 16 8-16 8 16 8-16 8 16 4-8'],
  L: [24, 'M-24 0a6 7 0 0 1 12 0a6 7 0 0 1 12 0a6 7 0 0 1 12 0a6 7 0 0 1 12 0'],
  C: [5, 'M-5-13V13M5-13V13'],
  V: [17, 'M17 0A17 17 0 1 1-17 0A17 17 0 1 1 17 0'],
  AC: [17, 'M17 0A17 17 0 1 1-17 0A17 17 0 1 1 17 0'],
  I: [17, 'M17 0A17 17 0 1 1-17 0A17 17 0 1 1 17 0M-9 0H9M3-5L9 0L3 5'],
  D: [10, 'M-10-11L10 0L-10 11ZM10-11V11'],
  zener: [10, 'M-10-11L10 0L-10 11ZM15-15L10-11V11L5 15'],
  switch: [16, ''],
  box: [26, 'M-26-12H26V12H-26Z'],
};
const GATES = {
  and: 'M-18-16H0A16 16 0 0 1 0 16H-18Z', or: 'M-20-16Q8-16 18 0Q8 16-20 16Q-10 0-20-16Z',
  xor: 'M-17-16Q8-16 18 0Q8 16-17 16Q-7 0-17-16ZM-23-16Q-13 0-23 16', not: 'M-14-13L14 0L-14 13Z',
};
const P = (d, color, extra = '') => `<path d="${d}" stroke="${color}" ${extra}/>`;
const T = (x, y, s, { align = 'middle', color = C.text, bold = false, size = 14 } = {}) => `<text x="${x}" y="${y}" text-anchor="${align}" fill="${color}" font-size="${size}" font-weight="${bold ? 700 : 500}" dominant-baseline="central">${esc(s)}</text>`;
const at = ([x, y]) => [x * U, y * U];
const poly = (pts) => `M${pts.map((p) => at(p).join(' ')).join('L')}`;

function part(p) {
  const color = p.color ?? C.ink;
  if (p.k === 'wire') return P(poly(p.pts), color);
  if (p.k === 'flow') return `<path class="flow" d="${poly(p.pts)}" stroke="${p.color ?? C.amber}" stroke-width="7" stroke-dasharray="0.1 20" ${Math.abs(p.i) < 1e-3 ? 'opacity="0"' : ''}/>`;
  if (BODY[p.k]) {
    const [x0, y0] = at(p.a), [x1, y1] = at(p.b), L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const [h, d] = BODY[p.k], side = p.side ?? 1, turn = (Math.atan2(uy, ux) * 180) / Math.PI;
    let s = P(`M${x0} ${y0}L${mx - h * ux} ${my - h * uy}M${mx + h * ux} ${my + h * uy}L${x1} ${y1}`, color);
    if (p.k === 'switch') s += P(p.open ? 'M-16 0L12-14' : 'M-16 0H16', color, `transform="translate(${mx} ${my}) rotate(${turn})"`);
    else s += P(d, color, `transform="translate(${mx} ${my}) rotate(${turn})" fill="${C.bg}"`);
    if (p.k === 'V') s += T(mx - 8 * ux, my - 8 * uy, '+', { size: 15, color }) + T(mx + 8 * ux, my + 8 * uy, '−', { size: 15, color });
    if (p.k === 'AC') s += T(mx, my, '∼', { size: 24, color });
    if (p.label) s += Math.abs(ux) > 0.5 ? T(mx, my - 27 * side, p.label, { bold: true }) : T(mx + 26 * side, my, p.label, { bold: true, align: side > 0 ? 'start' : 'end' });
    return s;
  }
  const [x, y] = p.at ? at(p.at) : [0, 0], here = `transform="translate(${x} ${y})"`;
  if (GATES[p.k] || p.k === 'nand' || p.k === 'nor') {
    const base = p.k === 'nand' ? 'and' : p.k === 'nor' ? 'or' : p.k, bubble = ['nand', 'nor', 'not'].includes(p.k), tip = base === 'not' ? 14 : base === 'and' ? 16 : 18;
    const ins = base === 'not' ? 'M-40 0H-14' : 'M-40-12H-14M-40 12H-14';
    return P(`${ins}M${tip + (bubble ? 8 : 0)} 0H40`, color, here) + P(GATES[base], color, `${here} fill="${C.bg}"`) + (bubble ? `<circle cx="${x + tip + 4}" cy="${y}" r="4" stroke="${color}" fill="${C.bg}"/>` : '') + (p.label ? T(x, y - 28, p.label, { bold: true }) : '');
  }
  const label = p.label ? T(x + 12, y, p.label, { align: 'start', bold: true }) : '';
  switch (p.k) {
    case 'nmos': return P('M-40 0H-16M-16-14V14M0-40V-12H-9M0 40V12H-9', color, here) + P('M-9-16V16', p.on === false ? C.pale : p.on ? C.blue : color, `${here} stroke-width="4"`) + label;
    case 'pmos': return P('M-40 0H-24M-16-14V14M0-40V-12H-9M0 40V12H-9', color, here) + `<circle cx="${x - 20}" cy="${y}" r="4" stroke="${color}" fill="${C.bg}"/>` + P('M-9-16V16', p.on === false ? C.pale : p.on ? C.red : color, `${here} stroke-width="4"`) + label;
    case 'npn': return P('M-40 0H-12M-12-16V16M-12-7L0-20V-40M-12 7L0 20V40M-9 17L-1 19L-4 11', color, here) + label;
    case 'opamp': return P('M-60-20H-40M-60 20H-40M40 0H60', color, here) + P('M-40-42L40 0L-40 42Z', color, `${here} fill="${C.bg}"`) + T(x - 30, y - 20, p.flip ? '+' : '−', { size: 18 }) + T(x - 30, y + 20, p.flip ? '−' : '+', { size: 18 });
    case 'block': { const w = (p.w ?? 2) * U, h = (p.h ?? 1) * U; return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" stroke="${color}" fill="${p.fill ?? C.bg}"/>` + String(p.label ?? '').split('\n').map((s, i, all) => T(x, y + (i - (all.length - 1) / 2) * 17, s, { bold: true, color: p.ink ?? C.text })).join(''); }
    case 'gnd': return P('M0 0V8M-12 8H12M-7 13H7M-3 18H3', color, here);
    case 'supply': return P('M0 0V-8M-12-8H12', color, here) + T(x, y - 20, p.label, { bold: true });
    case 'dot': return `<circle cx="${x}" cy="${y}" r="4" fill="${color}"/>`;
    case 'open': return `<circle cx="${x}" cy="${y}" r="4" stroke="${color}" fill="${C.bg}"/>`;
    default: return T(x, y, p.text, { align: p.align, color: p.color, bold: p.bold });
  }
}

export function circuit(stage, w, h) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${w * U} ${h * U}`);
  svg.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;font-family:inherit');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  stage.scene.append(svg);
  let flows = [], last = null;
  const phase = [];
  return {
    draw(parts) {
      // Dots run over wires but behind blocks, and words stay on top.
      const layer = { flow: 1, block: 2, text: 3 }, list = parts.filter(Boolean).sort((a, b) => (layer[a.k] ?? 0) - (layer[b.k] ?? 0));
      svg.innerHTML = list.map(part).join('');
      const speeds = list.filter((p) => p.k === 'flow').map((p) => p.i);
      flows = [...svg.querySelectorAll('.flow')].map((e, i) => [e, speeds[i]]);
      this.flow(last);
    },
    /** Move the dots to time t (seconds). A speed of 1 is one grid square a second. */
    flow(t) {
      const dt = last === null || t === null ? 0 : Math.min(0.1, Math.max(0, t - last));
      last = t;
      flows.forEach(([e, i], n) => { phase[n] = ((phase[n] ?? 0) + i * U * dt) % 20.1; e.setAttribute('stroke-dashoffset', -phase[n]); });
    },
  };
}

/** A page made of one schematic and some plots. compute returns { parts, draw, read }. */
export const circuitPage = (controls, [w, h], plots, compute) => ({
  controls,
  create(stage) {
    const c = circuit(stage, w, h), made = plots.map((o) => stage.plot(o));
    return {
      update(p) {
        const r = compute(p, stage.number);
        c.draw(r.parts);
        (r.draw ?? []).forEach((d, i) => (Array.isArray(d) ? made[i].draw(d) : made[i].draw(d.series, d)));
        stage.read(r.read);
      },
      tick(t) { c.flow(t); },
    };
  },
});
