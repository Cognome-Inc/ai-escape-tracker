// The embeddable chart (/embed/): filters, the live chart and the hover card.
// A dot is a plain link to the incident's page on the main site; it opens in a
// new tab (target="_blank"), so there is no panel and no selection here.

import { easeCubicOut, select } from 'd3';
import 'd3-transition';
import { companyColor, companyName } from '../lib/companies';
import { initCompanyPicker, type CompanyPicker } from './company-picker';
import { initCompanyKey } from './company-key';
import { METHODS } from '../lib/methods';
import { axisSvg, dotAria, esc, layoutChart, REACH_LABELS, statusText, type Node as ChartNode, type Point } from '../lib/chart';

document.documentElement.classList.add('js');

interface Data {
  today: string;
  start: string;
  points: Point[];
}

const dataEl = document.getElementById('embed-data');
if (dataEl) init(JSON.parse(dataEl.textContent || '{}') as Data);

function init(data: Data) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrowMq = window.matchMedia('(max-width: 719px)');
  const area = document.getElementById('em-area')!;
  const card = document.getElementById('em-card')!;
  const empty = document.getElementById('em-empty')!;
  const controls = document.getElementById('em-controls')!;
  const keyEl = document.getElementById('em-key');
  const now = new Date().toISOString().slice(0, 10);
  const today = now > data.today ? now : data.today;
  const byId = new Map(data.points.map((p) => [p.id, p]));
  controls.hidden = false;

  const state = { company: '', method: '', status: '' };
  const filtered = () =>
    data.points.filter(
      (p) =>
        (!state.company || p.company === state.company) &&
        (!state.method || p.method === state.method) &&
        (!state.status || p.status.includes(state.status as Point['status'][number])),
    );

  area.innerHTML = '';
  const svg = select(area).append('svg').attr('class', 'chart-svg live').attr('role', 'group')
    .attr('aria-label', "Escapes over time. Each dot is one incident. Dots climb as each company's total grows.");
  const gGrid = svg.append('g').attr('class', 'grid');
  const gDots = svg.append('g').attr('class', 'dots');

  function render(animate: boolean) {
    hideCard();
    const list = filtered();
    const width = Math.max(300, area.clientWidth);
    const height = Math.max(200, area.clientHeight);
    const layout = layoutChart(list, { width, height, start: data.start, end: today.slice(0, 7), compact: narrowMq.matches });
    // The key keeps every company with dots under the method and events filters.
    companyKey?.paint(new Set(data.points
      .filter((p) => (!state.method || p.method === state.method) && (!state.status || p.status.includes(state.status as Point['status'][number])))
      .map((p) => p.company)), state.company);
    const t = animate && !reduce ? 650 : 0;
    const tr = (x: any): any => (t ? x.transition().duration(t).ease(easeCubicOut) : x);
    svg.attr('viewBox', `0 0 ${layout.width} ${layout.height}`).attr('width', layout.width).attr('height', layout.height);
    empty.hidden = list.length > 0;
    gGrid.html(axisSvg(layout));

    const sel = gDots.selectAll<SVGAElement, ChartNode>('a.dot').data(layout.nodes, (d) => d.p.id);
    if (t) sel.exit().transition().duration(t).style('opacity', 0).remove(); else sel.exit().remove();
    const enter = sel.enter().append('a').attr('class', 'dot').attr('href', (d) => d.p.url)
      .attr('target', '_blank').attr('rel', 'noopener')
      .attr('data-id', (d) => d.p.id).attr('aria-label', (d) => `${dotAria(d.p)} Opens in a new tab.`).style('opacity', t ? 0 : 1);
    enter.append('circle').attr('class', 'mark').attr('stroke', '#fff').attr('stroke-width', 0.75)
      .attr('cx', (d) => d.x).attr('cy', (d) => d.y);
    const all = enter.merge(sel as any) as unknown as typeof sel;
    all.order();
    if (t) all.transition().duration(t).ease(easeCubicOut).style('opacity', 1).on('end', function () { select(this).style('opacity', null); });
    else all.style('opacity', null);
    all.select<SVGCircleElement>('circle.mark').attr('fill', (d) => d.color);
    tr(all.select<SVGCircleElement>('circle.mark')).attr('cx', (d: ChartNode) => d.x).attr('cy', (d: ChartNode) => d.y).attr('r', (d: ChartNode) => d.r);
  }

  // ---------- filters ----------
  // The company dropdown and the color key stay in step, as on the tracker.
  let picker: CompanyPicker | null = null;
  const setCompany = (c: string) => { state.company = c; picker?.set(c); };
  const cpick = document.getElementById('cpick');
  if (cpick) picker = initCompanyPicker(cpick, (c) => { setCompany(c); render(true); });
  const companyKey = keyEl ? initCompanyKey(keyEl, (c) => { setCompany(c); render(true); }) : null;
  (document.getElementById('e-method') as HTMLSelectElement).addEventListener('change', (e) => { state.method = (e.target as HTMLSelectElement).value; render(true); });
  (document.getElementById('e-status') as HTMLSelectElement).addEventListener('change', (e) => { state.status = (e.target as HTMLSelectElement).value; render(true); });
  // Narrow frames read "All methods"; wide frames "All escape methods".
  const methodAll = document.querySelector<HTMLOptionElement>('#e-method option[data-short]');
  const longMethod = methodAll?.textContent ?? '';
  const nameMethod = () => { if (methodAll) methodAll.textContent = narrowMq.matches ? methodAll.dataset.short ?? longMethod : longMethod; };
  nameMethod();
  // "?company=<name>" opens the chart filtered to one company, as on the main chart.
  const preset = new URLSearchParams(location.search).get('company');
  if (preset && data.points.some((p) => p.company === preset)) setCompany(preset);

  // ---------- hover card: small, no links ----------
  const dotOf = (t: EventTarget | null) => (t instanceof Element ? (t.closest('a.dot') as SVGAElement | null) : null);
  function showCard(a: Element) {
    const p = byId.get((a as HTMLElement).dataset.id || '');
    if (!p) return;
    card.innerHTML =
      `<p class="hc-title">${esc(p.title)}</p>` +
      `<p class="hc-company"><span class="cdot" style="background:${companyColor(p.company)}"></span>${esc(companyName(p.company))} · ${esc(p.dateLabel)}</p>` +
      `<dl><dt>How far</dt><dd>${p.reach} of 5: ${esc(REACH_LABELS[p.reach])}</dd>` +
      `<dt>Method</dt><dd>${esc(METHODS[p.method].label)}</dd>` +
      `<dt>Status</dt><dd>${esc(statusText(p.status))}</dd></dl>`;
    card.hidden = false;
    const wrap = card.parentElement!.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    const cw = card.offsetWidth, ch = card.offsetHeight;
    let left = r.left - wrap.left + r.width / 2 - cw / 2;
    left = Math.max(4, Math.min(left, wrap.width - cw - 4));
    let top = r.top - wrap.top - ch - 10;
    if (top < 0) top = r.bottom - wrap.top + 10;
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }
  function hideCard() { card.hidden = true; }
  area.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') { const a = dotOf(e.target); if (a) showCard(a); } });
  area.addEventListener('pointerout', (e) => { if (dotOf(e.target)) hideCard(); });
  area.addEventListener('focusin', (e) => { const a = dotOf(e.target); if (a) showCard(a); });
  area.addEventListener('focusout', () => hideCard());

  // ---------- size ----------
  // Redraw when the frame changes size. Skip redraws that would not change the chart.
  let drawn = { w: 0, h: 0 };
  const draw = (animate: boolean) => { drawn = { w: area.clientWidth, h: area.clientHeight }; nameMethod(); render(animate); };
  draw(false);
  let raf = 0;
  new ResizeObserver(() => {
    if (Math.abs(area.clientWidth - drawn.w) <= 1 && Math.abs(area.clientHeight - drawn.h) <= 1) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => draw(false));
  }).observe(area);
}
