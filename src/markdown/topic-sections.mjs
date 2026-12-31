// Small conveniences for topic files:
//  1. Each "## Heading" becomes a <section>. The headings below mark the text
//     that belongs to one reading level, so the page can show the right one.
//  2. A link like [Try it](#set:va=-5;na=1e17) becomes a button that moves the
//     drawing's controls.
//     [Try it](#set@lab-id:x=1) moves the lab of that name instead.
//  3. A link like [What it shows](#lab:lab-id) alone in a paragraph becomes a
//     small drawing of its own, src/viz/lab-id.js.
//  4. $$...$$ alone on a line is a display equation (remark-math on its own
//     wants the dollar signs on separate lines).
const LEVELS = { 'BTech level': 'btech', "Master's level": 'masters', 'PhD refresher': 'phd' };

const text = (node) => node.value ?? (node.children ?? []).map(text).join('');

function setButtons(node) {
  for (const child of node.children ?? []) {
    const href = child.properties?.href;
    const only = child.tagName === 'p' && child.children.length === 1 && child.children[0], lab = only?.properties?.href?.match(/^#lab:(.+)/)?.[1];
    if (child.tagName === 'a' && /^#set[:@]/.test(href)) {
      const [, id, set] = decodeURIComponent(href).match(/^#set(?:@([^:]+))?:(.*)$/);
      child.tagName = 'button';
      child.properties = { type: 'button', className: ['set'], dataSet: set, ...(id && { dataFor: id }) };
    } else if (lab) {
      const says = text(only);
      child.tagName = 'figure';
      child.properties = { className: ['lab'] };
      child.children = [
        { type: 'element', tagName: 'figcaption', properties: {}, children: only.children },
        { type: 'element', tagName: 'div', properties: { className: ['stage'], dataViz: lab, dataDrawing: says }, children: [{ type: 'element', tagName: 'p', properties: { className: ['loading'] }, children: [{ type: 'text', value: 'Loading the drawing' }] }] },
      ];
    }
    setButtons(child);
  }
}

export const displayMaths = () => (tree) => {
  for (const node of tree.children) {
    const only = node.type === 'paragraph' && node.children.length === 1 && node.children[0];
    if (only?.type === 'inlineMath') only.data.hProperties.className = ['language-math', 'math-display'];
  }
};

export default () => (tree) => {
  const out = [];
  let section = null;
  for (const node of tree.children) {
    if (node.tagName === 'h2') {
      const heading = text(node).replace('’', "'");
      section = { type: 'element', tagName: 'section', properties: {}, children: [] };
      if (LEVELS[heading]) section.properties.dataFor = LEVELS[heading];
      out.push(section);
    }
    (section ? section.children : out).push(node);
  }
  tree.children = out;
  setButtons(tree);
};
