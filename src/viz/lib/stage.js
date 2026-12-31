// Runs one drawing: builds its controls, keeps its settings, plays its story.
//
// A drawing (src/viz/<topic id>.js) exports
//   controls: [{ id, label, value, min, max, step, unit, log }        a slider
//              { id, label, value, options: [[value, label], ...] }   a choice
//              { id, label, value: true|false }]                      a switch
//              Add `when: (p) => boolean` to show a control only sometimes,
//              or `jump: true` if values in between mean nothing.
//   create(stage): sets up the drawing and returns
//     { update(p),            called whenever a setting changes
//       tick?(t, p) }         called every frame while motion is on; t in seconds
import { makePlot, number, sup } from './plot.js';

const modules = import.meta.glob('../*.js');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const el = (tag, props = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
};

function show(c, v) {
  if (c.log && v >= 0.01 && v < 1e5) return `${+v.toPrecision(2)} ${c.unit ?? ''}`;
  if (c.log) {
    const e = Math.floor(Math.log10(v) + 1e-9), m = v / 10 ** e;
    return `${m.toFixed(1)}×10${sup(e)} ${c.unit ?? ''}`;
  }
  const digits = (String(c.step ?? 1).split('.')[1] ?? '').length;
  const s = v.toFixed(digits);
  return `${(+s === 0 ? s.replace('-', '') : s).replace('-', '−')}${c.unit === '°' ? '' : ' '}${c.unit ?? ''}`;
}

/** Start every drawing on the page. Labs wait until they are nearly in view. */
export function mountAll() {
  const soon = new IntersectionObserver((seen) => seen.forEach((e) => { if (e.isIntersecting) { soon.unobserve(e.target); mount(e.target); } }), { rootMargin: '300px' });
  for (const s of document.querySelectorAll('[data-viz]')) { if (s.closest('.lab')) soon.observe(s); else mount(s); }
}

export async function mount(root) {
  const viz = (await modules[`../${root.dataset.viz}.js`]()).default;
  const story = JSON.parse(root.dataset.story || '[]');
  const only = root.dataset.only?.split(',');
  const p = { ...Object.fromEntries(viz.controls.map((c) => [c.id, c.value])), ...JSON.parse(root.dataset.start || '{}') };
  const byId = Object.fromEntries(viz.controls.map((c) => [c.id, c]));

  const scene = el('div', { className: 'scene' });
  const caption = el('div', { className: 'caption' });
  const plots = el('div', { className: 'plots' });
  const reads = el('dl', { className: 'reads' });
  const form = el('form', { className: 'controls' });
  form.addEventListener('submit', (e) => e.preventDefault());
  root.replaceChildren(scene, ...(story.length ? [caption] : []), ...(only ? (root.dataset.plots ? [plots] : []) : [plots, reads]), form);
  if (root.dataset.drawing) {
    scene.setAttribute('role', 'group');
    scene.setAttribute('aria-label', root.dataset.drawing);
  }

  // One animation loop. It runs only while something moves and is on screen.
  let art = null, dirty = true, frame = 0, last = 0, time = 0, visible = true;
  let moving = !calm.matches, tween = null;
  const stage = {
    scene, number,
    plot: (o) => makePlot(plots, o),
    big: (o) => makePlot(scene, o),
    dom: (node) => plots.append(node),
    read(rows) {
      reads.replaceChildren(...rows.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
    },
    render: null, // set by scene3d()
    camera: null, // set by scene3d()
    before: null, // a drawing may set this to run just before each 3D frame
    redraw() { dirty = true; wake(); },
    /** The reader changed something by hand: that also pauses the story. */
    user(patch) { stop(); set(patch); },
  };

  /** Redraw everything for the current settings, moving parts included. */
  function refresh() {
    art.update(p);
    if (!moving) art.tick?.(time, p);
    dirty = true;
  }

  function wake() { frame ||= requestAnimationFrame(loop); }

  function loop(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (tween) {
      const k = Math.min(1, Math.max(0, (now - tween.start) / tween.ms)), e = k * k * (3 - 2 * k);
      for (const [id, [a, b]] of Object.entries(tween.go)) {
        p[id] = k === 1 ? b : byId[id].log ? a * (b / a) ** e : a + (b - a) * e;
      }
      if (k === 1) tween = null;
      sync();
      refresh();
    }
    const run = moving && visible && art.tick;
    if (run) { time += dt; art.tick(time, p); dirty = true; }
    if (stage.camera?.step(now)) dirty = true;
    if (dirty && stage.render) stage.render();
    dirty = false;
    if (run || tween || stage.camera?.busy) wake();
  }

  /** Change settings. With ms, sliders glide there instead of jumping. */
  function set(patch, ms = 0) {
    const go = {};
    for (const [id, v] of Object.entries(patch)) {
      const c = byId[id];
      if (!c) { console.error(`${root.dataset.viz}: no control called "${id}"`); continue; }
      if (ms && !calm.matches && c.min !== undefined && !c.jump && p[id] !== v) go[id] = [p[id], v];
      else p[id] = v;
    }
    tween = Object.keys(go).length ? { go, ms, start: performance.now() } : null;
    sync();
    refresh();
    wake();
  }

  // Controls
  const inputs = [];
  for (const c of viz.controls) {
    const name = `${root.dataset.viz}-${c.id}`;
    let box, input;
    if (c.options) {
      box = el('fieldset', { className: 'choice' }, el('legend', { textContent: c.label }));
      input = c.options.map(([v, label]) => {
        const r = el('input', { type: 'radio', name, value: v });
        r.addEventListener('change', () => stage.user({ [c.id]: v }));
        box.append(el('label', {}, r, el('span', { textContent: label })));
        return r;
      });
    } else if (typeof c.value === 'boolean') {
      input = el('input', { type: 'checkbox' });
      input.addEventListener('change', () => stage.user({ [c.id]: input.checked }));
      box = el('label', { className: 'switch' }, input, el('span', { textContent: c.label }));
    } else {
      const f = c.log ? Math.log10 : (v) => v;
      input = el('input', { type: 'range', min: f(c.min), max: f(c.max), step: c.log ? 0.05 : c.step });
      input.addEventListener('input', () => stage.user({ [c.id]: c.log ? 10 ** +input.value : +input.value }));
      box = el('label', { className: 'slide' }, el('span', { textContent: c.label }), el('output'), input);
    }
    inputs.push({ c, box, input });
    if (!only || only.includes(c.id)) form.append(box);
  }

  function sync() {
    for (const { c, box, input } of inputs) {
      const v = p[c.id];
      if (c.options) input.forEach((r) => { r.checked = r.value === String(v); });
      else if (typeof c.value === 'boolean') input.checked = v;
      else {
        input.value = c.log ? Math.log10(v) : v;
        const s = show(c, v);
        box.querySelector('output').textContent = s;
        input.setAttribute('aria-valuetext', s);
      }
      if (c.when) box.hidden = !c.when(p);
    }
  }

  // Story
  let beat = -1, timer = 0;
  const play = el('button', { type: 'button', className: 'play' });
  const words = el('p', { textContent: 'Play the story, or move the controls yourself.' });
  words.setAttribute('aria-live', 'polite');
  const back = el('button', { type: 'button', textContent: 'Back' });
  const next = el('button', { type: 'button', textContent: 'Next' });
  const dots = el('span', { className: 'dots' }, ...story.map(() => el('i')));
  caption.append(play, words, el('span', { className: 'steps' }, back, dots, next));

  function label() {
    play.textContent = timer ? 'Pause' : beat < 0 ? 'Play story' : beat === story.length - 1 ? 'Play again' : 'Continue';
    back.disabled = beat <= 0;
    next.disabled = beat === story.length - 1;
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i <= beat));
  }
  function stop() { clearTimeout(timer); timer = 0; label(); }
  function go(i, running) {
    clearTimeout(timer);
    beat = i;
    const s = story[i], glide = 1800;
    words.textContent = s.say;
    if (s.view) stage.camera?.go(s.view);
    set(Object.assign({}, ...story.slice(0, i + 1).map((b) => b.set)), glide); // each step only lists what it changes
    const read = Math.max(4200, s.say.split(/\s+/).length * 360);
    timer = running && i < story.length - 1 ? setTimeout(() => go(i + 1, true), glide + read) : 0;
    label();
  }
  play.addEventListener('click', () => {
    if (timer) stop();
    else go(beat === story.length - 1 ? 0 : beat + 1, true);
  });
  back.addEventListener('click', () => go(beat - 1, false));
  next.addEventListener('click', () => go(beat + 1, false));
  root.addEventListener('beat', (e) => go(e.detail, false)); // the guess beside the drawing asks for its step
  label();

  // The drawing itself
  try {
    art = await viz.create(stage);
  } catch (e) {
    console.error(e);
    scene.replaceChildren(el('p', { className: 'failed', textContent: 'This drawing needs WebGL, which this browser has switched off or does not support. The text beside it still works.' }));
    form.remove();
    caption.remove();
    return;
  }

  const buttons = el('div', { className: 'views' });
  for (const [id, v] of Object.entries(stage.camera?.views ?? {})) {
    if (!v.label) continue;
    const b = el('button', { type: 'button', textContent: v.label });
    b.addEventListener('click', () => stage.camera.go(id));
    buttons.append(b);
  }
  if (art.tick) {
    const b = el('button', { type: 'button' });
    const name = () => { b.textContent = moving ? 'Stop motion' : 'Start motion'; };
    b.addEventListener('click', () => { moving = !moving; name(); wake(); });
    name();
    buttons.append(b);
  }
  if (buttons.children.length) scene.append(buttons);

  if (root.dataset.view) stage.camera?.go(root.dataset.view);
  sync();
  art.update(p);
  art.tick?.(0, p);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) stage.redraw(); }).observe(root);
  stage.redraw();
  root.classList.add('ready');

  // "Try it" buttons in the text: data-set="va=-5;na=1e17"
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button.set');
    if (!b || (b.dataset.for ? b.dataset.for !== root.dataset.viz : root.closest('.lab'))) return;
    stop();
    const patch = {};
    for (const pair of b.dataset.set.split(';')) {
      const [k, v] = pair.split('=');
      if (k === 'view') stage.camera?.go(v);
      else if (byId[k]?.options) patch[k] = v;
      else patch[k] = v === 'true' ? true : v === 'false' ? false : +v;
    }
    set(patch, 900);
    const r = scene.getBoundingClientRect();
    if (r.bottom < 80 || r.top > innerHeight - 80) root.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  });
}
