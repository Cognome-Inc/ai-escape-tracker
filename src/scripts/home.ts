// Home page layer: the flip counter, the interactive chart and the story.
// Everything here is self-hosted. The page is complete without it.

import { easeCubicOut, select } from 'd3';
// Registers selection.transition(); the bundler would otherwise drop it.
import 'd3-transition';
import { COMPANY_LOGOS } from '../lib/companies';
import { METHODS } from '../lib/methods';
import {
  daysSinceLastEscape,
  dotAria,
  esc,
  layoutChart,
  REACH_LABELS,
  STATUS_LABELS,
  xTicks,
  type Layout,
  type Node as ChartNode,
  type Point,
} from '../lib/chart';

const params = new URLSearchParams(location.search);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('static');

flipCounter();

const dataEl = document.getElementById('tracker-data');
if (dataEl) initChart(JSON.parse(dataEl.textContent || '{}'));

// ---------- the safety sign ----------

function flipCounter() {
  const el = document.getElementById('flip');
  if (!el || !el.dataset.days) return;
  const target = Number(el.dataset.days);
  const width = Math.max(2, String(target).length);
  const cards = () => [...el.querySelectorAll<HTMLElement>('.flip-card')];
  const setValue = (v: number, animate: boolean) => {
    const s = String(v).padStart(width, '0');
    let cs = cards();
    while (cs.length < s.length) { const c = document.createElement('span'); c.className = 'flip-card'; c.setAttribute('aria-hidden', 'true'); el.prepend(c); cs = cards(); }
    s.split('').forEach((d, i) => {
      if (cs[i].textContent !== d) {
        cs[i].textContent = d;
        if (animate) { cs[i].classList.remove('flipping'); void cs[i].offsetWidth; cs[i].classList.add('flipping'); }
      }
    });
  };
  if (reduce || target === 0) { setValue(target, false); return; }
  // From 00 up to the real number in about 2 seconds: fast first, slow at the end.
  setValue(0, false);
  const startT = performance.now();
  const D = 2000;
  const tick = (now: number) => {
    const t = Math.min(1, (now - startT) / D);
    const eased = 1 - Math.pow(1 - t, 4);
    setValue(Math.round(target * eased), true);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // Animation frames pause in background tabs. Always land on the real number.
  window.setTimeout(() => setValue(target, false), D + 250);
}

// ---------- the chart ----------

interface Data { today: string; start: string; points: Point[]; stories: Record<string, any> }

function initChart(data: Data) {
  const area = document.getElementById('chart-area')!;
  const controls = document.getElementById('controls')!;
  const card = document.getElementById('hovercard')!;
  const empty = document.getElementById('chart-empty')!;
  const chartSection = document.querySelector('.chart-section') as HTMLElement;
  const intro = document.querySelector('.intro') as HTMLElement;
  const storyEl = document.getElementById('story')!;
  const now = new Date().toISOString().slice(0, 10);
  const today = now > data.today ? now : data.today;
  const byId = new Map(data.points.map((p) => [p.id, p]));
  controls.hidden = false;

  // Keep the sign current with the visitor's date.
  const flip = document.getElementById('flip');
  const live = daysSinceLastEscape(data.points, today);
  if (flip && live !== null) flip.setAttribute('aria-label', `${live} days`);

  const state = { company: '', method: '', status: '', exact: false };
  const filtered = () =>
    data.points.filter(
      (p) =>
        (!state.company || p.company === state.company) &&
        (!state.method || p.method === state.method) &&
        (!state.status || p.status === state.status) &&
        (!state.exact || p.exact),
    );

  area.innerHTML = '';
  const svg = select(area).append('svg').attr('class', 'chart-svg').attr('role', 'group')
    .attr('aria-label', "Escapes over time. Each dot is one incident. Dots climb as each company's total grows.");
  const gGrid = svg.append('g').attr('class', 'grid');
  const gDots = svg.append('g').attr('class', 'dots');
  const gLabels = svg.append('g').attr('class', 'labels');
  let layout: Layout;

  function render(animate: boolean) {
    hideCard();
    const list = filtered();
    const width = Math.max(320, Math.min(area.clientWidth, 1100));
    layout = layoutChart(list, { width, start: data.start, end: today.slice(0, 7) });
    const t = animate && !reduce ? 650 : 0;
    svg.attr('viewBox', `0 0 ${layout.width} ${layout.height}`).attr('width', layout.width).attr('height', layout.height);
    empty.hidden = list.length > 0;

    // Grid: hairlines and recessive labels.
    gGrid.selectAll('*').remove();
    for (const v of layout.yTicks) {
      gGrid.append('line').attr('x1', layout.plot.left).attr('x2', layout.plot.right + 40).attr('y1', layout.yOf(v)).attr('y2', layout.yOf(v))
        .attr('stroke', '#E4E3DE').attr('stroke-width', 0.5);
      gGrid.append('text').attr('class', 'axis').attr('x', layout.plot.left - 8).attr('y', layout.yOf(v) + 4).attr('text-anchor', 'end').text(v);
    }
    for (const m of xTicks(layout.months)) {
      gGrid.append('text').attr('class', 'axis').attr('x', layout.xOf(m)).attr('y', layout.height - 10).attr('text-anchor', 'middle').text(m.slice(0, 4));
    }

    // Dots, keyed by incident. Larger dots are drawn first.
    // With motion reduced (or on first draw), apply changes at once, not through transitions.
    const tr = (x: any): any => (t ? x.transition().duration(t).ease(easeCubicOut) : x);
    const sel = gDots.selectAll<SVGAElement, ChartNode>('a.dot').data(layout.nodes, (d) => d.p.id);
    if (t) sel.exit().transition().duration(t).style('opacity', 0).remove();
    else sel.exit().remove();
    const enter = sel.enter().append('a').attr('class', (d) => `dot${d.p.hasStory ? ' has-story' : ''}`)
      .attr('href', (d) => d.p.url).attr('data-id', (d) => d.p.id).attr('aria-label', (d) => dotAria(d.p)).style('opacity', t ? 0 : 1);
    enter.filter((d) => d.p.hasStory).append('circle').attr('class', 'ring').attr('fill', 'none').attr('stroke-width', 1);
    enter.append('circle').attr('class', 'mark').attr('stroke', '#fff').attr('stroke-width', 0.75);
    enter.selectAll<SVGCircleElement, ChartNode>('circle').attr('cx', (d) => d.x).attr('cy', (d) => d.y);
    const all = enter.merge(sel as any) as unknown as typeof sel;
    all.order();
    tr(all).style('opacity', 1);
    all.select<SVGCircleElement>('circle.mark').attr('fill', (d) => d.color);
    tr(all.select<SVGCircleElement>('circle.mark')).attr('cx', (d: ChartNode) => d.x).attr('cy', (d: ChartNode) => d.y).attr('r', (d: ChartNode) => d.r);
    all.select<SVGCircleElement>('circle.ring').attr('stroke', (d) => d.color);
    tr(all.select<SVGCircleElement>('circle.ring')).attr('cx', (d: ChartNode) => d.x).attr('cy', (d: ChartNode) => d.y).attr('r', (d: ChartNode) => d.r + 3.5);

    // End labels on the chart, not in a legend.
    const lab = gLabels.selectAll<SVGTextElement, Layout['labels'][number]>('text').data(layout.labels, (d) => d.company);
    lab.exit().remove();
    const le = lab.enter().append('text').attr('class', 'end-label').attr('x', (d) => d.x).attr('y', (d) => d.y + 4);
    le.append('tspan').attr('font-weight', 600);
    le.append('tspan').attr('class', 'muted');
    const lm = le.merge(lab);
    lm.select('tspan').text((d) => d.company);
    lm.select('tspan.muted').text((d) => ` ${d.total}`);
    tr(lm).attr('x', (d: Layout['labels'][number]) => d.x).attr('y', (d: Layout['labels'][number]) => d.y + 4);
  }

  // ---------- controls ----------

  controls.querySelectorAll<HTMLButtonElement>('.cbtn').forEach((b) =>
    b.addEventListener('click', () => {
      state.company = b.dataset.company ?? '';
      controls.querySelectorAll('.cbtn').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      render(true);
    }),
  );
  (document.getElementById('f-method') as HTMLSelectElement).addEventListener('change', (e) => { state.method = (e.target as HTMLSelectElement).value; render(true); });
  (document.getElementById('f-status') as HTMLSelectElement).addEventListener('change', (e) => { state.status = (e.target as HTMLSelectElement).value; render(true); });
  (document.getElementById('f-exact') as HTMLInputElement).addEventListener('change', (e) => { state.exact = (e.target as HTMLInputElement).checked; render(true); });

  // ---------- hover card ----------

  let pinned: string | null = null;
  let hideTimer = 0;
  const dotOf = (t: EventTarget | null) => (t instanceof Element ? (t.closest('a.dot') as SVGAElement | null) : null);

  function showCard(a: Element) {
    const p = byId.get((a as HTMLElement).dataset.id || '');
    if (!p) return;
    window.clearTimeout(hideTimer);
    const node = layout.nodes.find((n) => n.p.id === p.id);
    const logo = COMPANY_LOGOS[p.company];
    card.innerHTML =
      `<p class="hc-title">${esc(p.title)}</p>` +
      `<p class="hc-company">${logo ? `<img src="${logo}" alt="" height="16">` : ''}<span class="cdot" style="background:${node?.color ?? '#999'}"></span>${esc(p.company)}</p>` +
      `<dl>` +
      `<dt>Date</dt><dd>${esc(p.dateLabel)}</dd>` +
      `<dt>How far</dt><dd>${p.reach} of 5: ${esc(REACH_LABELS[p.reach])}</dd>` +
      `<dt>Method</dt><dd>${esc(METHODS[p.method].label)}</dd>` +
      `<dt>Status</dt><dd>${esc(STATUS_LABELS[p.status])}</dd>` +
      `</dl>` +
      (p.hasStory
        ? `<p class="hc-links"><button type="button" class="hc-story" data-id="${esc(p.id)}">Play the story →</button> <a href="${esc(p.url)}">Incident page</a></p>`
        : `<p class="hc-links"><a href="${esc(p.url)}">Open incident →</a></p>`);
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
  function hideCard() { pinned = null; card.hidden = true; }
  function scheduleHide() {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      if (!pinned && !card.matches(':hover') && !card.contains(document.activeElement)) card.hidden = true;
    }, 160);
  }

  area.addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') { const a = dotOf(e.target); if (a) showCard(a); } });
  area.addEventListener('pointerout', (e) => { if (e.pointerType !== 'touch' && dotOf(e.target) && !pinned) scheduleHide(); });
  card.addEventListener('pointerleave', () => { if (!pinned) scheduleHide(); });
  area.addEventListener('focusin', (e) => { const a = dotOf(e.target); if (a) showCard(a); });
  area.addEventListener('focusout', (e) => { if (dotOf(e.target) && !card.contains(e.relatedTarget as Node)) scheduleHide(); });
  card.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('.hc-story') as HTMLElement | null;
    if (b) openStory(b.dataset.id!);
  });

  // Mouse click or Enter opens the incident, or the story for a ringed dot.
  // On touch, the first tap shows the card and the second tap opens it.
  let lastPointer = 'mouse';
  area.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; });
  area.addEventListener('click', (e) => {
    const a = dotOf(e.target);
    if (!a) return;
    const id = a.dataset.id!;
    if (lastPointer === 'touch' && pinned !== id) { e.preventDefault(); showCard(a); pinned = id; lastPointer = 'mouse'; return; }
    if (byId.get(id)?.hasStory) { e.preventDefault(); openStory(id); }
  });
  document.addEventListener('pointerdown', (e) => { if (pinned && !dotOf(e.target) && !card.contains(e.target as Node)) hideCard(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && storyEl.hidden) hideCard(); });

  // ---------- story ----------

  async function openStory(id: string, frame?: number) {
    const info = data.stories[id];
    if (!info) return;
    hideCard();
    const target = gDots.select<SVGAElement>(`a.dot[data-id="${CSS.escape(id)}"]`);
    if (!reduce && frame === undefined && !target.empty()) {
      // The other dots fade; the chosen dot grows.
      gDots.selectAll<SVGAElement, ChartNode>('a.dot').filter((d) => d.p.id !== id).transition().duration(450).style('opacity', 0.06);
      gLabels.transition().duration(450).style('opacity', 0);
      await target.select('circle.mark').transition().duration(550).ease(easeCubicOut).attr('r', 40).end().catch(() => {});
    }
    const { startStory } = await import('./story');
    chartSection.hidden = true;
    intro.hidden = true;
    startStory(storyEl, { id, ...info }, {
      frame,
      reduce,
      onClose: () => {
        chartSection.hidden = false;
        intro.hidden = false;
        gLabels.style('opacity', 1);
        render(false);
        const back = gDots.select<SVGAElement>(`a.dot[data-id="${CSS.escape(id)}"]`).node();
        chartSection.scrollIntoView({ block: 'start' });
        back?.focus({ preventScroll: true });
        history.replaceState(null, '', location.pathname);
      },
    });
    history.replaceState(null, '', `${location.pathname}?story=${encodeURIComponent(id)}`);
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => render(false), 150); });

  render(false);

  const deep = params.get('story');
  if (deep && data.stories[deep]) openStory(deep, Number(params.get('frame') || 1));
}
