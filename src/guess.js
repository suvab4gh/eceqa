// One question with three answers. The first answer in the data is the right one.
import { answer, shuffle } from './study.js';

const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

/** Put question g of lesson id into box. after(ok) runs once an answer is chosen. */
export function ask(box, id, g, after) {
  const told = el('p', { className: 'verdict' });
  told.setAttribute('aria-live', 'polite');
  let said = false;
  const buttons = shuffle(g.a, id).map((text) => {
    const b = el('button', { type: 'button', textContent: text });
    b.addEventListener('click', () => {
      if (said) return;
      said = true;
      const ok = text === g.a[0];
      for (const o of buttons) { o.setAttribute('aria-disabled', 'true'); if (o.textContent === g.a[0]) o.classList.add('right'); else if (o === b) o.classList.add('wrong'); }
      told.replaceChildren(el('strong', { textContent: ok ? 'Yes.' : 'Not that one.' }), ` ${g.why}`);
      answer(id, ok);
      after(ok);
    });
    return b;
  });
  box.replaceChildren(el('p', { className: 'ask', textContent: g.q }), el('div', { className: 'options' }, ...buttons), told);
}
