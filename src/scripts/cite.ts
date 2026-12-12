// "Cite this": fills in today's date and copies the citation.
// Used by the incident pages and by the chart panel (home.ts).
import { citation, localToday } from '../lib/cite';

function textFor(box: HTMLElement): string {
  const { citeId = '', citeTitle = '', citeUrl = '' } = box.dataset;
  return citation(citeId, citeTitle, citeUrl, localToday());
}

/** Puts today's date into every citation under root and shows the Copy buttons. */
export function fillCites(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('details.cite').forEach((box) => {
    const text = box.querySelector('.cite-text');
    if (text) text.textContent = textFor(box);
    const copy = box.querySelector<HTMLButtonElement>('.cite-copy');
    if (copy) copy.hidden = false;
  });
}

/** Handles a click on a Copy citation button. Returns true when it handled one. */
export async function copyCite(target: HTMLElement): Promise<boolean> {
  const copy = target.closest<HTMLButtonElement>('.cite-copy');
  const box = copy?.closest<HTMLElement>('details.cite');
  if (!copy || !box) return false;
  const text = textFor(box);
  try {
    await navigator.clipboard.writeText(text);
    copy.textContent = 'Citation copied';
  } catch {
    // Clipboard blocked: select the text so the reader can copy it by hand.
    const p = box.querySelector('.cite-text');
    if (p) window.getSelection()?.selectAllChildren(p);
    copy.textContent = 'Press Ctrl+C or Cmd+C to copy';
  }
  return true;
}
