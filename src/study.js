// What this reader has done, kept only in this browser. No account, no server.
//   done:  { lesson: time }            lessons marked as understood
//   guess: { lesson: { ok, n, at } }   last answer, right answers in a row, when
//   last:  { id, at }                  the lesson opened most recently
const KEY = 'eceqa', DAY = 86400e3;
/** Days until a question comes back, after 0, 1, 2... right answers in a row. */
const GAP = [1, 3, 7, 21, 60];

export function load() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* storage off or damaged: start empty */ }
  return { done: {}, guess: {}, last: null, ...s };
}

export function save(change) {
  const s = load();
  change(s);
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window: progress lasts for this page only */ }
  dispatchEvent(new CustomEvent('study', { detail: s }));
  return s;
}

/** Note an answer. A wrong one starts the count again. */
export const answer = (id, ok, now = Date.now()) => save((s) => { s.guess[id] = { ok, n: ok ? (s.guess[id]?.n ?? 0) + 1 : 0, at: now }; });

/** Questions whose time has come, the longest overdue first. */
export function due(guess, now = Date.now()) {
  const late = ([, g]) => now - g.at - GAP[Math.min(g.n, GAP.length - 1)] * DAY;
  return Object.entries(guess).filter((e) => late(e) >= 0).sort((a, b) => late(b) - late(a)).map(([id]) => id);
}

/** Next question: one that is due, then one never asked about a finished lesson, then any never asked, then the oldest. */
export function pick(ids, s, not, now = Date.now()) {
  const free = ids.filter((id) => id !== not), back = due(s.guess, now).filter((id) => free.includes(id));
  if (back.length) return back[0];
  const fresh = free.filter((id) => !s.guess[id]), read = fresh.filter((id) => s.done[id]), from = read.length ? read : fresh;
  if (from.length) return from[Math.floor(Math.random() * from.length)];
  return free.sort((a, b) => s.guess[a].at - s.guess[b].at)[0];
}

/** A fixed mixed order for each question, so that the right answer is not always first. */
export function shuffle(list, seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) + i; const j = (h >>> 0) % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
