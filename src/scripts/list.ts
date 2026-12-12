// List page: search, sort and status filter on top of the plain table.
// The table works without this script, in the chart's order.
// State lives in the address (?q=, ?sort=disclosed, ?status=), so a view can be shared.
const form = document.getElementById('list-controls') as HTMLFormElement | null;
const tbody = document.querySelector<HTMLTableSectionElement>('#incident-table tbody');
if (form && tbody) {
  const search = document.getElementById('l-search') as HTMLInputElement;
  const sort = document.getElementById('l-sort') as HTMLSelectElement;
  const status = document.getElementById('l-status') as HTMLSelectElement;
  const count = document.getElementById('l-count') as HTMLElement;
  const empty = document.getElementById('l-empty') as HTMLElement;
  // The build order is the chart order: newest escape first.
  const rows = Array.from(tbody.rows).map((tr, n) => ({ tr, n }));
  const total = rows.length;

  const params = new URLSearchParams(location.search);
  search.value = params.get('q') ?? '';
  if (params.get('sort') === 'disclosed') sort.value = 'disclosed';
  if ([...status.options].some((o) => o.value && o.value === params.get('status'))) status.value = params.get('status')!;

  const apply = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const st = status.value;
    const order = sort.value === 'disclosed'
      ? [...rows].sort((a, b) => (b.tr.dataset.disclosed ?? '').localeCompare(a.tr.dataset.disclosed ?? '') || a.n - b.n)
      : rows;
    let shown = 0;
    for (const { tr } of order) {
      const hay = tr.dataset.search ?? '';
      const ok = words.every((w) => hay.includes(w)) && (!st || (tr.dataset.status ?? '').split('|').includes(st));
      tr.hidden = !ok;
      if (ok) shown++;
      tbody.appendChild(tr);
    }
    count.textContent = shown === total ? `${total} incidents` : `${shown} of ${total} incidents`;
    empty.hidden = shown > 0;
    const p = new URLSearchParams();
    if (search.value.trim()) p.set('q', search.value.trim());
    if (sort.value === 'disclosed') p.set('sort', 'disclosed');
    if (st) p.set('status', st);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  };

  form.addEventListener('submit', (e) => e.preventDefault());
  search.addEventListener('input', apply);
  sort.addEventListener('change', apply);
  status.addEventListener('change', apply);
  document.getElementById('l-clear')?.addEventListener('click', () => { search.value = ''; status.value = ''; apply(); search.focus(); });
  form.hidden = false;
  apply();
}
