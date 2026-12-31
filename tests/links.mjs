// Asks every outside link in the lessons and data files whether it still works.
// Needs the internet, so it is run by hand or on a schedule: npm run links
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../src/', import.meta.url);
const files = [
  ...readdirSync(new URL('content/topics/', root)).map((f) => `content/topics/${f}`),
  ...readdirSync(new URL('data/', root)).map((f) => `data/${f}`),
  'pages/library.astro',
];
const where = new Map();
for (const f of files)
  for (const [, url] of readFileSync(new URL(f, root), 'utf8').matchAll(/["'](https?:\/\/[^"'\s]+)["']/g))
    where.set(url, [...(where.get(url) ?? []), f]);

let broken = 0;
for (const [url, used] of where) {
  let status;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (eceqa link check)' } });
    status = r.status;
    await r.body?.cancel();
  } catch (e) { status = e.name; }
  if (status === 404 || status === 410 || typeof status === 'string') { broken++; console.log(`BROKEN ${status}  ${url}\n       in ${used.join(', ')}`); }
  else if (status >= 400) console.log(`check by hand (${status})  ${url}`); // some sites refuse scripts
}
console.log(`${where.size} links, ${broken} broken`);
process.exitCode = broken ? 1 : 0;
