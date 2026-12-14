// Old addresses that moved, for example the page of a removed incident.
// The data lives in src/data/redirects.json. Paths are relative to the site's
// base. The site is static, so each old address gets a small page
// (src/pages/[...redirect].astro) with a meta refresh, a canonical link to the
// new address, a plain link and noindex. The sitemap leaves these pages out.
import data from '../data/redirects.json';
import { excludedAnchor, getExcluded } from './excluded';

export interface Redirect {
  /** The old path, for example "incidents/<old id>/". */
  from: string;
  /** The new path, with an optional anchor, for example "excluded/#aet-028". */
  to: string;
  /** One or two sentences for visitors whose browsers do not redirect. */
  text: string;
}

/** Fails the build on a malformed entry, or on an old path that a live page uses again. */
export function getRedirects(livePaths: string[]): Redirect[] {
  const items = data as Redirect[];
  const anchors = getExcluded().flatMap((e) => (e.former_id ? [excludedAnchor(e.former_id)] : []));
  items.forEach((r, n) => {
    const where = `src/data/redirects.json entry ${n + 1} (${r.from ?? 'no from'})`;
    if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*\/$/.test(r.from ?? '')) throw new Error(`${where}: from must be a path such as "incidents/<old id>/".`);
    if (!/^([a-z0-9-]+\/)*(#[a-z0-9-]+)?$/.test(r.to ?? '')) throw new Error(`${where}: to must be a path such as "excluded/#aet-028".`);
    if (!r.text) throw new Error(`${where}: text is required.`);
    if (livePaths.includes(r.from)) throw new Error(`${where}: a live page uses ${r.from}. Remove the redirect.`);
    if (items.findIndex((x) => x.from === r.from) !== n) throw new Error(`${where}: ${r.from} is listed twice.`);
    const [page, hash] = r.to.split('#');
    if (page === 'excluded/' && hash && !anchors.includes(hash)) throw new Error(`${where}: no excluded entry has former_id for #${hash}.`);
  });
  return items;
}
