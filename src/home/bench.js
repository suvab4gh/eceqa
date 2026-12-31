// The signal path on the home page: draws every step of chain.js, and plays it.
import { C } from '../viz/lib/colors.js';
import { number, sup } from '../viz/lib/plot.js';
import { RATE, send, strings } from './chain.js';

const VIEW = 0.0095; // seconds of sound in each window
const say = {
  sound: () => 'sa re ga pa sa, starting from 220 Hz',
  amp: (r) => (r.clipped > 0.001 ? `the supply cuts off ${number(+(100 * r.clipped).toFixed(1))}% of the wave` : 'inside its supply: clean'),
  filter: (r, p) => (p.cut >= 0.47 * RATE ? 'open: everything passes' : p.cut > p.fs / 2 ? 'too wide for this sampler' : 'keeps out what the sampler cannot take'),
  sampler: (r, p) => (p.cut > (p.fs / 2) * 1.02 ? `too slow: tones above ${number(Math.round(p.fs / 2))} Hz come back as false ones` : 'more than two samples for every cycle'),
  bits: (r, p) => `${number(2 ** p.bits)} levels, about ${Math.round(6.02 * p.bits)} dB`,
  radio: (r) => (r.p < 1e-9 ? 'practically no errors' : r.p < 1e-3 ? `one wrong bit in 10${sup(Math.round(-Math.log10(r.p)))}` : `one bit in ${Math.round(1 / r.p)} is wrong`),
  ear: (r) => `${number(r.rate / 1000)} kbit/s, ${r.bad === 0 ? 'no wrong bits' : r.bad === 1 ? '1 wrong bit' : `${number(r.bad)} wrong bits`} in this tune`,
};
const gauss = (k) => { const a = Math.abs(Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1, b = Math.abs(Math.sin(k * 78.233 + 1.7) * 12543.123) % 1; return Math.sqrt(-2 * Math.log(a || 1e-9)) * Math.cos(2 * Math.PI * b); };

export function bench(root) {
  const src = strings(), T = src.length / RATE, sliders = [...root.querySelectorAll('input[type=range]')], cells = [...root.querySelectorAll('[data-step]')];
  const [arrive, original] = root.querySelectorAll('[data-play]'), note = root.querySelector('.told');
  let p = {}, r = null, at = 0.475, audio = null, node = null, playing = null, began = 0, stale = false;

  const read = () => { p = Object.fromEntries(sliders.map((s) => [s.name, s.dataset.log ? 10 ** +s.value : +s.value])); p.cut = Math.round(p.cut); p.fs = Math.round(p.fs); };
  const label = { gain: (v) => `× ${number(+v.toFixed(1))}`, cut: (v) => (v >= 0.47 * RATE ? 'no filter' : `${number(+(v / 1000).toFixed(1))} kHz`), fs: (v) => `${number(+(v / 1000).toFixed(1))} kHz`, bits: (v) => `${v}`, snr: (v) => `${v} dB` };

  function draw() {
    const from = Math.max(0, Math.min(T - VIEW, at)), i0 = Math.floor(from * RATE), n = Math.floor(VIEW * RATE), k0 = Math.ceil(from * p.fs), k1 = Math.floor((from + VIEW) * p.fs);
    for (const cell of cells) {
      const canvas = cell.querySelector('canvas'), d = devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight, g = canvas.getContext('2d');
      if (!W) continue;
      if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) { canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      const X = (i) => ((i - i0) / n) * W, Y = (v) => H / 2 - v * H * 0.42;
      const line = (a, color, width, scale = 1) => { g.beginPath(); for (let i = 0; i <= n; i++) { const y = Y(scale * (a[i0 + i] ?? 0)); if (i) g.lineTo(X(i0 + i), y); else g.moveTo(0, y); } g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round'; g.stroke(); };
      const rule = (y, color, dash = []) => { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.setLineDash(dash); g.strokeStyle = color; g.lineWidth = 1; g.stroke(); g.setLineDash([]); };
      const step = cell.dataset.step;
      if (step !== 'radio') rule(H / 2, C.grid);
      if (step === 'sound') line(r.src, C.blue, 2);
      if (step === 'amp') {
        rule(Y(1), C.amber, [5, 4]); rule(Y(-1), C.amber, [5, 4]); line(r.amp, C.blue, 2);
        g.beginPath(); for (let i = 0; i < n; i++) if (Math.abs(p.gain * r.src[i0 + i]) > 1) { g.moveTo(X(i0 + i), Y(r.amp[i0 + i])); g.lineTo(X(i0 + i + 1), Y(r.amp[i0 + i])); } g.strokeStyle = C.red; g.lineWidth = 4; g.stroke();
      }
      if (step === 'filter') { line(r.amp, C.pale, 2); line(r.fil, C.blue, 2); }
      if (step === 'sampler') { line(r.fil, C.pale, 2); g.fillStyle = C.ink; const size = Math.max(1.4, Math.min(3.4, (W / (k1 - k0 + 1)) * 0.36)); for (let k = k0; k <= k1; k++) { g.beginPath(); g.arc(X(r.at[k]), Y(r.fil[r.at[k]]), size, 0, 7); g.fill(); } }
      if (step === 'bits') { if (p.bits <= 4) for (let c = 0; c < 2 ** p.bits; c++) rule(Y(r.value(c)), C.grid); g.beginPath(); for (let k = Math.max(0, k0 - 1); k <= k1; k++) { const y = Y(r.value(r.sent[k])); g.lineTo(X(r.at[k]), y); g.lineTo(X(r.at[k + 1] ?? r.at[k]), y); } g.strokeStyle = C.red; g.lineWidth = 2; g.stroke(); }
      if (step === 'radio') {
        const spread = Math.sqrt(10 ** (-p.snr / 10) / 2), many = 26; rule(H / 2, C.muted, [5, 4]);
        for (let j = 0; j < many; j++) {
          const q = k0 * p.bits + j, k = Math.floor(q / p.bits), b = p.bits - 1 - (q % p.bits), was = (r.sent[k] >> b) & 1, is = (r.got[k] >> b) & 1; let v = (was ? 1 : -1) + spread * gauss(q);
          if (v > 0 !== !!is) v = (is ? 1 : -1) * (0.08 + Math.abs(v) * 0.3); // the drawn noise must agree with the bit that was received
          const x = ((j + 0.5) / many) * W; g.beginPath(); g.moveTo(x, H / 2); g.lineTo(x, Y(v * 0.72)); g.strokeStyle = was === is ? C.blue : C.red; g.lineWidth = was === is ? 3 : 5; g.stroke();
        }
      }
      if (step === 'ear') { line(r.src, C.pale, 2, Math.min(1.9, p.gain)); line(r.out, C.red, 2); }
    }
  }

  const tell = () => {
    for (const cell of cells) cell.querySelector('.effect').textContent = say[cell.dataset.step](r, p);
    for (const s of sliders) { const t = label[s.name](s.dataset.log ? p[s.name] : +s.value); s.closest('label').querySelector('output').textContent = t; s.setAttribute('aria-valuetext', t); }
  };

  // Sound. It loops, so that you can turn a knob and hear what it does.
  function start(which) {
    audio ??= new AudioContext(); audio.resume();
    const from = playing ? (audio.currentTime - began) % T : 0, data = which === 'arrive' ? r.out : r.src.map((v) => 1.8 * v), buffer = audio.createBuffer(1, data.length, RATE), next = audio.createBufferSource(), g = audio.createGain();
    buffer.copyToChannel(data, 0); next.buffer = buffer; next.loop = true; next.connect(g).connect(audio.destination);
    g.gain.setValueAtTime(0, audio.currentTime); g.gain.linearRampToValueAtTime(0.45, audio.currentTime + 0.02);
    hush(); next.start(0, from); began = audio.currentTime - from; node = { next, g };
    const fresh = !playing; playing = which; names(); if (fresh) frame();
  }
  function hush() { if (!node) return; const { next, g } = node, t = audio.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.02); next.stop(t + 0.03); node = null; }
  function stop() { hush(); playing = null; names(); }
  const names = () => { arrive.textContent = playing === 'arrive' ? 'Stop' : 'Hear what arrives'; original.textContent = playing === 'original' ? 'Stop' : 'Hear the string itself'; };
  function frame() { if (!playing) return; at = (((audio.currentTime - began) % T) + T) % T; draw(); requestAnimationFrame(frame); }

  function change() { // at most once a frame, however fast the slider moves
    if (stale) return; stale = true;
    requestAnimationFrame(() => { stale = false; read(); r = send(src, p); tell(); if (playing === 'arrive') start('arrive'); else draw(); });
  }
  const tries = root.querySelectorAll('[data-try]'), mark = (b) => tries.forEach((x) => x.setAttribute('aria-pressed', x === b));
  root.addEventListener('input', (e) => { if (e.target.type === 'range') { note.textContent = ''; mark(null); change(); } });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b === arrive) return playing === 'arrive' ? stop() : start('arrive');
    if (b === original) return playing === 'original' ? stop() : start('original');
    if (b.dataset.try) {
      for (const [k, v] of Object.entries(JSON.parse(b.dataset.try))) { const s = sliders.find((x) => x.name === k); s.value = s.dataset.log ? Math.log10(v) : v; }
      mark(b); note.textContent = b.dataset.told; change();
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
  new ResizeObserver(() => r && draw()).observe(root);
  read(); r = send(src, p); tell(); names(); draw();
}
