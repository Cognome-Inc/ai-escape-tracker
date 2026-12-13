// The color key under the chart (src/components/CompanyKey.astro). Each company
// becomes a button that filters the chart, as the dropdown does. Pressing the
// picked company again shows all companies. The tracker and the embed both use it.

export interface CompanyKey {
  /** Hide companies with no dots under the other filters, and mark the picked one. */
  paint(shown: Set<string>, picked: string): void;
}

export function initCompanyKey(keyEl: HTMLElement, onPick: (company: string) => void): CompanyKey {
  const buttons: HTMLButtonElement[] = [];
  let picked = '';
  keyEl.querySelectorAll<HTMLLIElement>('li').forEach((li) => {
    const item = li.querySelector('.key-item');
    if (!item) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key-btn';
    b.dataset.company = li.dataset.company ?? '';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = item.innerHTML;
    item.replaceWith(b);
    buttons.push(b);
    b.addEventListener('click', () => onPick(picked === b.dataset.company ? '' : b.dataset.company ?? ''));
  });
  return {
    paint(shown, p) {
      picked = p;
      keyEl.querySelectorAll<HTMLElement>('li').forEach((li) => { li.hidden = !shown.has(li.dataset.company ?? ''); });
      keyEl.classList.toggle('has-pick', !!p);
      buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.company === p ? 'true' : 'false'));
    },
  };
}
