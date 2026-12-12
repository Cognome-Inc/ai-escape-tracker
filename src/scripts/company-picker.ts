// The company filter on the tracker: a dropdown that shows each company's
// color dot and escape count. A native <select> cannot show colored dots, so
// this is a button that opens a listbox (the WAI-ARIA listbox pattern).
//
// Keyboard: Enter, Space, Down or Up opens it. In the list, Up and Down move,
// Home and End jump, a letter jumps to the next company that starts with it,
// Enter or Space picks, Escape closes, Tab closes. Focus moves to the options
// themselves, not aria-activedescendant, so VoiceOver on iPhone reads them.
//
// The list is position: fixed. The controls row scrolls sideways on narrow
// screens, and a list inside it would be cut off.

export interface CompanyPicker {
  /** Show a company as picked, without calling onPick. "" is all companies. */
  set(company: string): void;
}

export function initCompanyPicker(root: HTMLElement, onPick: (company: string) => void): CompanyPicker {
  const btn = root.querySelector<HTMLButtonElement>('.cpick-btn')!;
  const value = root.querySelector<HTMLElement>('.cpick-value')!;
  const list = root.querySelector<HTMLUListElement>('.cpick-list')!;
  const opts = [...list.querySelectorAll<HTMLLIElement>('.cpick-opt')];
  let current = '';

  const isOpen = () => !list.hidden;
  const indexOf = (company: string) => Math.max(0, opts.findIndex((o) => (o.dataset.company ?? '') === company));

  function set(company: string) {
    current = company;
    const pick = opts[indexOf(company)];
    opts.forEach((o) => o.setAttribute('aria-selected', o === pick ? 'true' : 'false'));
    value.innerHTML = pick.innerHTML;
    root.dataset.value = company;
  }

  function place() {
    const r = btn.getBoundingClientRect();
    const vh = window.innerHeight;
    const below = vh - r.bottom - 8;
    const above = r.top - 8;
    list.style.minWidth = `${Math.max(r.width, 200)}px`;
    list.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - list.offsetWidth - 8))}px`;
    // Open upward only when there is clearly more room above.
    if (below < 180 && above > below) {
      list.style.top = '';
      list.style.bottom = `${vh - r.top + 4}px`;
      list.style.maxHeight = `${above}px`;
    } else {
      list.style.bottom = '';
      list.style.top = `${r.bottom + 4}px`;
      list.style.maxHeight = `${below}px`;
    }
  }

  function open(focusAt?: number) {
    if (!isOpen()) {
      list.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      place();
    }
    const i = focusAt ?? indexOf(current);
    opts[Math.max(0, Math.min(opts.length - 1, i))].focus();
  }

  function close(returnFocus: boolean) {
    if (!isOpen()) return;
    list.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (returnFocus) btn.focus();
  }

  function pick(o: HTMLLIElement) {
    const company = o.dataset.company ?? '';
    close(true);
    if (company === current) return;
    set(company);
    onPick(company);
    // Lets other scripts (the walkthrough) hear the change, as from a <select>.
    root.dispatchEvent(new Event('change', { bubbles: true }));
  }

  btn.addEventListener('click', () => (isOpen() ? close(true) : open()));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); open(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); open(); }
  });

  list.addEventListener('click', (e) => {
    const o = (e.target as Element).closest<HTMLLIElement>('.cpick-opt');
    if (o) pick(o);
  });
  list.addEventListener('keydown', (e) => {
    const i = opts.indexOf(document.activeElement as HTMLLIElement);
    const go = (n: number) => { e.preventDefault(); opts[Math.max(0, Math.min(opts.length - 1, n))].focus(); };
    switch (e.key) {
      case 'ArrowDown': go(i + 1); break;
      case 'ArrowUp': go(i - 1); break;
      case 'Home': case 'PageUp': go(0); break;
      case 'End': case 'PageDown': go(opts.length - 1); break;
      case 'Enter': case ' ': e.preventDefault(); if (i >= 0) pick(opts[i]); break;
      case 'Escape': e.preventDefault(); e.stopPropagation(); close(true); break;
      case 'Tab': close(false); break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const k = e.key.toLowerCase();
          const order = [...opts.slice(i + 1), ...opts.slice(0, i + 1)];
          const hit = order.find((o) => (o.textContent ?? '').trim().toLowerCase().startsWith(k));
          if (hit) { e.preventDefault(); hit.focus(); }
        }
    }
  });
  // Close when focus or a tap goes elsewhere, or the page moves under the list.
  root.addEventListener('focusout', (e) => {
    const to = e.relatedTarget as Node | null;
    if (to && !root.contains(to)) close(false);
  });
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !root.contains(e.target as Node)) close(false); });
  window.addEventListener('resize', () => close(false));
  window.addEventListener('scroll', () => close(false));

  set('');
  return { set };
}
