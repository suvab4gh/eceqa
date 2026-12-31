// Put your GitHub address here, for example 'https://github.com/you/eceqa'.
// While it is empty, the "report a mistake" and "edit" links stay hidden.
export const REPO = 'https://github.com/suvab4gh/eceqa';

/** A path inside the site, correct whatever folder it is served from. */
export const to = (path) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
