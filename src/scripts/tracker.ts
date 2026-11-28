// Interactive layer for the home page chart.
// The page works without this script. It adds the view toggle, the time range,
// the filters, live counts, the "Escapes over time" view and the hover card.
// It loads from the site itself. It makes no network requests.

import {
  companyColors,
  computeStats,
  dotSvg,
  esc,
  monthLabel,
  orderCompanies,
  rangeStart,
  renderLines,
  renderTimeline,
  RANGES,
  METHODS,
  type Point,
  type Range,
} from '../lib/chart';

type View = 'timeline' | 'lines';
type FilterKey = 'method' | 'company' | 'environment' | 'status';

const dataEl = document.getElementById('tracker-data');
const controls = document.getElementById('chart-controls');
const scroll = document.getElementById('chart-scroll');
const card = document.getElementById('hovercard');

if (dataEl && controls && scroll && card) init();

function init() {
  const { today, points } = JSON.parse(dataEl!.textContent || '{}') as { today: string; points: Point[] };
  // Count days from the visitor's date, not the build date.
  const now = new Date().toISOString().slice(0, 10);
  const day = now > today ? now : today;

  const allCompanies = orderCompanies(points.map((p) => p.company));
  const colors = companyColors(allCompanies);
  const byId = new Map(points.map((p) => [p.id, p]));

  const state = {
    view: 'timeline' as View,
    range: 'all' as Range,
    off: { method: new Set<string>(), company: new Set<string>(), environment: new Set<string>(), status: new Set<string>() },
  };

  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
  const heading = $('chart-heading');
  const legendMethods = $('legend-methods');
  const legendCompanies = $('legend-companies');
  const caption = $('chart-caption');
  const empty = $('chart-empty');

  controls!.hidden = false;
  document.documentElement.classList.add('js');

  function filtered(): Point[] {
    const start = rangeStart(state.range, day, points);
    return points.filter(
      (p) =>
        p.month >= start &&
        !state.off.method.has(p.method) &&
        !state.off.company.has(p.company) &&
        !state.off.environment.has(p.environment) &&
        !state.off.status.has(p.status),
    );
  }

  /** Points that pass every filter except the time range (for running totals). */
  function filteredAllTime(): Point[] {
    return points.filter(
      (p) =>
        !state.off.method.has(p.method) &&
        !state.off.company.has(p.company) &&
        !state.off.environment.has(p.environment) &&
        !state.off.status.has(p.status),
    );
  }

  function updateStats(list: Point[]) {
    const s = computeStats(list, day);
    $('stat-shown')!.textContent = String(s.shown);
    $('stat-days')!.textContent = s.daysSinceLast === null ? '—' : String(s.daysSinceLast);
    $('stat-companies')!.textContent = String(s.companies);
    $('stat-realworld')!.textContent = String(s.realWorld);
    const label = RANGES.find((r) => r.key === state.range)!.label.toLowerCase();
    $('stat-note')!.textContent =
      `Counts follow the filters and the range (${label}). Days since last escape uses the latest date the sources allow.`;
  }

  function render() {
    hideCard();
    const list = filtered();
    updateStats(list);
    const start = rangeStart(state.range, day, points);
    const end = day.slice(0, 7);
    const width = Math.max(scroll!.clientWidth, 320);
    const companies = allCompanies.filter((c) => !state.off.company.has(c));

    const allTime = filteredAllTime();
    const nothing = state.view === 'timeline' ? list.length === 0 : allTime.length === 0;
    empty!.hidden = !nothing;
    heading!.textContent = state.view === 'timeline' ? 'Timeline' : 'Escapes over time';
    legendMethods!.hidden = state.view !== 'timeline';
    legendCompanies!.hidden = state.view !== 'lines';
    if (caption) {
      caption.textContent =
        state.view === 'timeline'
          ? `${monthLabel(start)} to ${monthLabel(end)}. Each dot is one incident. Dots in the same month stack. Select a dot for details.`
          : `${monthLabel(start)} to ${monthLabel(end)}. Running total of escapes for each company, including escapes before the range. Hover or tap the chart for monthly totals.`;
    }

    if (nothing) {
      scroll!.innerHTML = '';
      legendCompanies!.innerHTML = '';
      return;
    }
    if (state.view === 'timeline') {
      scroll!.innerHTML = renderTimeline(list, { start, end, width, companies: orderCompanies(list.map((p) => p.company)) });
      // Show the latest months first on narrow screens.
      scroll!.scrollLeft = scroll!.scrollWidth;
    } else {
      const shown = orderCompanies(allTime.map((p) => p.company));
      const layout = renderLines(allTime.filter((p) => companies.includes(p.company)), {
        start,
        end,
        width,
        companies: shown,
        colors,
      });
      scroll!.innerHTML = layout.svg;
      legendCompanies!.innerHTML = shown
        .map(
          (c) =>
            `<li><svg width="22" height="10" aria-hidden="true"><line x1="1" x2="21" y1="5" y2="5" stroke="${colors.get(c)}" stroke-width="3"${c === 'Company not named' ? ' stroke-dasharray="5 3"' : ''}/></svg>${esc(c)}</li>`,
        )
        .join('');
      wireCrosshair(layout);
    }
  }

  // ---------- controls ----------

  controls!.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('button');
    if (!btn) return;
    if (btn.dataset.view) {
      state.view = btn.dataset.view as View;
      press(btn, '[data-view]');
    } else if (btn.dataset.range) {
      state.range = btn.dataset.range as Range;
      press(btn, '[data-range]');
    } else if (btn.dataset.filter) {
      const set = state.off[btn.dataset.filter as FilterKey];
      const v = btn.dataset.value!;
      if (set.has(v)) set.delete(v);
      else set.add(v);
      btn.setAttribute('aria-pressed', set.has(v) ? 'false' : 'true');
    } else if (btn.id === 'reset-filters') {
      Object.values(state.off).forEach((s) => s.clear());
      controls!.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', 'true'));
    }
    render();
  });

  function press(btn: HTMLElement, selector: string) {
    controls!.querySelectorAll(selector).forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
  }

  // ---------- hover card ----------

  let pinned: string | null = null;
  let hideTimer = 0;

  function showCard(a: Element) {
    const p = byId.get((a as HTMLElement).dataset.id || '');
    if (!p) return;
    window.clearTimeout(hideTimer);
    card!.innerHTML =
      `<p class="hc-title">${esc(p.title)}</p>` +
      `<dl>` +
      `<dt>Company</dt><dd>${esc(p.company)}</dd>` +
      `<dt>Date</dt><dd>${esc(p.dateLabel)}</dd>` +
      `<dt>Method</dt><dd class="method"><svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">${dotSvg(9, 9, p.method, p.hollow, 7)}</svg>${esc(METHODS[p.method].label)}</dd>` +
      `<dt>Status</dt><dd>${esc(p.status)}</dd>` +
      `</dl>` +
      `<a class="hc-link" href="${esc(p.url)}">Open incident →</a>`;
    card!.hidden = false;
    const wrap = card!.parentElement!.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    const cw = card!.offsetWidth;
    const ch = card!.offsetHeight;
    let left = r.left - wrap.left + r.width / 2 - cw / 2;
    left = Math.max(4, Math.min(left, wrap.width - cw - 4));
    let top = r.top - wrap.top - ch - 10;
    if (top < 0) top = r.bottom - wrap.top + 10;
    card!.style.left = `${left}px`;
    card!.style.top = `${top}px`;
  }

  function hideCard() {
    pinned = null;
    card!.hidden = true;
  }

  function scheduleHide() {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      if (!pinned && !card!.matches(':hover') && !card!.contains(document.activeElement)) card!.hidden = true;
    }, 150);
  }

  const dotOf = (t: EventTarget | null) => (t instanceof Element ? t.closest('a.dot') : null);

  scroll!.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const a = dotOf(e.target);
    if (a) showCard(a);
  });
  scroll!.addEventListener('pointerout', (e) => {
    if (e.pointerType === 'touch') return;
    if (dotOf(e.target) && !pinned) scheduleHide();
  });
  card!.addEventListener('pointerleave', () => {
    if (!pinned) scheduleHide();
  });
  scroll!.addEventListener('focusin', (e) => {
    const a = dotOf(e.target);
    if (a) showCard(a);
  });
  scroll!.addEventListener('focusout', (e) => {
    if (dotOf(e.target) && !card!.contains(e.relatedTarget as Node)) scheduleHide();
  });

  // Touch: the first tap on a dot shows the card. A second tap, or the card's
  // link, opens the incident. A mouse click or Enter opens the incident at once.
  let lastPointer = 'mouse';
  scroll!.addEventListener('pointerdown', (e) => {
    lastPointer = e.pointerType;
  });
  scroll!.addEventListener('click', (e) => {
    const a = dotOf(e.target);
    if (!a || lastPointer !== 'touch') return;
    const id = (a as HTMLElement).dataset.id!;
    if (pinned !== id) {
      e.preventDefault();
      showCard(a);
      pinned = id;
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (pinned && !dotOf(e.target) && !card!.contains(e.target as Node)) hideCard();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideCard();
  });

  // ---------- crosshair for "Escapes over time" ----------

  function wireCrosshair(layout: ReturnType<typeof renderLines>) {
    const svg = scroll!.querySelector('svg')!;
    const line = svg.querySelector('.crosshair') as SVGLineElement;
    const move = (clientX: number) => {
      const box = svg.getBoundingClientRect();
      const x = ((clientX - box.left) / box.width) * svg.viewBox.baseVal.width;
      if (x < layout.plot.left - 10 || x > layout.plot.right + 10) return leave();
      let best = 0;
      layout.xs.forEach((p, i) => {
        if (Math.abs(p.x - x) < Math.abs(layout.xs[best].x - x)) best = i;
      });
      const px = layout.xs[best].x;
      line.setAttribute('x1', String(px));
      line.setAttribute('x2', String(px));
      line.setAttribute('visibility', 'visible');
      const rows = layout.series
        .filter((s) => s.values.at(-1)! > 0)
        .sort((a, b) => b.values[best] - a.values[best])
        .map((s) => `<dt>${esc(s.company)}</dt><dd>${s.values[best]}</dd>`)
        .join('');
      card!.innerHTML = `<p class="hc-title">${esc(monthLabel(layout.xs[best].month))}</p><dl>${rows}</dl>`;
      card!.hidden = false;
      const wrap = card!.parentElement!.getBoundingClientRect();
      const sx = box.left - wrap.left + (px / svg.viewBox.baseVal.width) * box.width;
      const cw = card!.offsetWidth;
      card!.style.left = `${Math.max(4, Math.min(sx + 12, wrap.width - cw - 4))}px`;
      card!.style.top = `12px`;
    };
    const leave = () => {
      line.setAttribute('visibility', 'hidden');
      card!.hidden = true;
    };
    svg.addEventListener('pointermove', (e) => move(e.clientX));
    svg.addEventListener('pointerdown', (e) => move(e.clientX));
    svg.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'touch') leave();
    });
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(render, 150);
  });

  render();
}
