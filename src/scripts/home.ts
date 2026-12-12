// Tracker page layer: the split-flap counter, the interactive chart, the
// incident panel and the story. Everything is self-hosted. The page is
// complete without this script.

import { easeCubicOut, select } from 'd3';
// Registers selection.transition(); the bundler would otherwise drop it.
import 'd3-transition';
import { companyColor } from '../lib/companies';
import { METHODS } from '../lib/methods';
import {
  chartPath,
  daysBetween,
  dotAria,
  esc,
  axisSvg,
  LABEL_PX,
  layoutChart,
  REACH_LABELS,
  statusText,
  type Layout,
  type Node as ChartNode,
  type Point,
} from '../lib/chart';
import { renderPanel } from '../lib/panel';
import { copyCite, fillCites } from './cite';
import { embedCode } from '../lib/embed';
import { initCompanyPicker, type CompanyPicker } from './company-picker';
import { todayUTC } from '../lib/dates';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
// Layouts: phone upright (narrow), phone sideways (short and wide), and wide.
// The CSS uses the same media queries.
const narrowMq = window.matchMedia('(max-width: 720px)');
const sidewaysMq = window.matchMedia('(max-height: 500px) and (orientation: landscape)');
const sideways = () => sidewaysMq.matches;
const upright = () => narrowMq.matches && !sidewaysMq.matches;
/** The walkthrough's dot: the swarm that hit Hugging Face. */
const TOUR_DOT = '2026-07-openai-exploitgym-breakout-hugging-face';

flipCounter();
const dataEl = document.getElementById('tracker-data');
if (dataEl) initTracker(JSON.parse(dataEl.textContent || '{}'));

// ---------- the safety strip: a split-flap counter ----------

/**
 * Days from the newest counting date (data-from) to today, in UTC like the
 * build. The HTML holds the number on the build day; it is the floor, so a
 * visitor clock set in the past never shows a smaller number.
 */
function currentDays(el: HTMLElement): number {
  const built = Number(el.dataset.days);
  const from = el.dataset.from;
  if (!from) return built;
  const now = daysBetween(from, todayUTC());
  return Number.isFinite(now) ? Math.max(built, now) : built;
}

function flipCounter() {
  const el = document.getElementById('flip');
  if (!el || !el.dataset.days) return;
  const target = currentDays(el);
  const width = Math.max(2, String(target).length);
  const pad = (v: number) => String(v).padStart(width, '0');
  if (target !== Number(el.dataset.days)) {
    el.dataset.days = String(target);
    el.setAttribute('aria-label', `${target} days`);
    // Show the current number at once, in the same cards as the build.
    el.innerHTML = pad(target).split('').map((d) => `<span class="flip-card" aria-hidden="true"><span class="flip-face">${d}</span></span>`).join('');
  }
  if (reduce || target === 0) return; // The HTML now shows the final number.

  // One split-flap card per digit: static top and bottom halves, plus two
  // flaps that fold over when the digit changes.
  el.innerHTML = '';
  const cards = pad(0).split('').map((d) => {
    const c = document.createElement('span');
    c.className = 'flap';
    c.setAttribute('aria-hidden', 'true');
    c.innerHTML = `<span class="flap-top"><b>${d}</b></span><span class="flap-bottom"><b>${d}</b></span>` +
      `<span class="flap-fold-top"><b>${d}</b></span><span class="flap-fold-bottom"><b>${d}</b></span>`;
    el.append(c);
    return c;
  });
  const set = (c: HTMLElement, sel: string, d: string) => { c.querySelector(`${sel} b`)!.textContent = d; };
  const flipTo = (c: HTMLElement, from: string, to: string) => {
    set(c, '.flap-top', to);          // revealed behind the falling top flap
    set(c, '.flap-fold-top', from);   // falls away
    set(c, '.flap-fold-bottom', to);  // falls into place
    set(c, '.flap-bottom', from);     // covered as the bottom flap lands
    c.classList.remove('flipping');
    void c.offsetWidth;
    c.classList.add('flipping');
    window.setTimeout(() => set(c, '.flap-bottom', to), 90);
  };

  // One number at a time, about 10 numbers per second.
  let value = 0;
  const STEP = 100;
  const tick = () => {
    const prev = pad(value);
    value += 1;
    const next = pad(value);
    next.split('').forEach((d, i) => { if (d !== prev[i]) flipTo(cards[i], prev[i], d); });
    if (value < target) window.setTimeout(tick, STEP);
  };
  window.setTimeout(tick, 600);
}

// ---------- the tracker ----------

interface Data {
  today: string; start: string; base: string;
  points: Point[]; stories: Record<string, any>; selected: string | null;
  salesLines: { number: number; question: string; linkText: string; href: string }[];
}

// ---------- the Cognome message ----------

/**
 * The messages in number order, looping. `next()` moves on one message and
 * saves its number in localStorage, so the next visit continues from there.
 * If storage fails, the rotation starts at a random message.
 */
function salesRotation(lines: Data['salesLines']) {
  const KEY = 'ai-escape-tracker.sales-line';
  let i: number;
  let store = true;
  try {
    const last = Number(window.localStorage.getItem(KEY));
    const at = lines.findIndex((l) => l.number === last);
    i = at; // -1 when nothing is stored: next() shows the first message.
  } catch {
    store = false;
    i = Math.floor(Math.random() * lines.length) - 1;
  }
  return {
    next() {
      i = (i + 1) % lines.length;
      if (store) { try { window.localStorage.setItem(KEY, String(lines[i].number)); } catch { store = false; } }
      return lines[i];
    },
  };
}

function initTracker(data: Data) {
  const area = document.getElementById('chart-area')!;
  const controls = document.getElementById('controls')!;
  const card = document.getElementById('hovercard')!;
  const empty = document.getElementById('chart-empty')!;
  const panel = document.getElementById('panel')!;
  const row = document.getElementById('stage-row')!;
  const prompt = document.getElementById('chart-prompt')!;
  // On phones the prompt sits in the line under the chart, where the pull-up panel appears.
  const promptFoot = document.getElementById('chart-prompt-foot');
  const now = new Date().toISOString().slice(0, 10);
  const today = now > data.today ? now : data.today;
  const byId = new Map(data.points.map((p) => [p.id, p]));
  controls.hidden = false;

  const state = { company: '', method: '', status: '', selected: null as string | null };
  const filtered = () =>
    data.points.filter(
      (p) =>
        (!state.company || p.company === state.company) &&
        (!state.method || p.method === state.method) &&
        (!state.status || p.status.includes(state.status as Point['status'][number])),
    );

  area.innerHTML = '';
  const svg = select(area).append('svg').attr('class', 'chart-svg live').attr('role', 'group').attr('tabindex', '-1')
    .attr('aria-label', "Escapes over time. Each dot is one incident. Dots climb as each company's total grows.");
  const bg = svg.append('rect').attr('class', 'chart-bg').attr('fill', 'transparent');
  const gGrid = svg.append('g').attr('class', 'grid');
  const gDots = svg.append('g').attr('class', 'dots');
  const gCallouts = svg.append('g').attr('class', 'callouts');
  let layout: Layout;

  function render(animate: boolean) {
    hideCard();
    const list = filtered();
    const width = Math.max(300, area.clientWidth);
    const height = Math.max(220, area.clientHeight);
    // Phones show a color key under the chart; wide screens use the company buttons.
    // Upright phones show the y-axis title as text above the chart.
    const compact = narrowMq.matches || sideways();
    layout = layoutChart(list, { width, height, start: data.start, end: today.slice(0, 7), compact, yTitle: !upright() });
    paintKey(list);
    const t = animate && !reduce ? 650 : 0;
    const tr = (x: any): any => (t ? x.transition().duration(t).ease(easeCubicOut) : x);
    svg.attr('viewBox', `0 0 ${layout.width} ${layout.height}`).attr('width', layout.width).attr('height', layout.height);
    bg.attr('width', layout.width).attr('height', layout.height);
    empty.hidden = list.length > 0;

    gGrid.html(axisSvg(layout));

    const sel = gDots.selectAll<SVGAElement, ChartNode>('a.dot').data(layout.nodes, (d) => d.p.id);
    if (t) sel.exit().transition().duration(t).style('opacity', 0).remove(); else sel.exit().remove();
    const enter = sel.enter().append('a').attr('class', 'dot').attr('href', (d) => chartPath(data.base, d.p.id))
      .attr('data-id', (d) => d.p.id).attr('aria-label', (d) => dotAria(d.p)).style('opacity', t ? 0 : 1);
    enter.append('circle').attr('class', 'ring').attr('fill', 'none').attr('stroke-width', 1);
    enter.append('circle').attr('class', 'mark').attr('stroke', '#fff').attr('stroke-width', 0.75);
    enter.selectAll<SVGCircleElement, ChartNode>('circle').attr('cx', (d) => d.x).attr('cy', (d) => d.y);
    const all = enter.merge(sel as any) as unknown as typeof sel;
    all.order();
    all.classed('has-story', (d) => d.p.hasStory);
    // Fade in, then drop the inline opacity so the dimmed class can apply.
    if (t) all.transition().duration(t).ease(easeCubicOut).style('opacity', 1).on('end', function () { select(this).style('opacity', null); });
    else all.style('opacity', null);
    all.select<SVGCircleElement>('circle.mark').attr('fill', (d) => d.color);
    tr(all.select<SVGCircleElement>('circle.mark')).attr('cx', (d: ChartNode) => d.x).attr('cy', (d: ChartNode) => d.y).attr('r', (d: ChartNode) => d.r);
    all.select<SVGCircleElement>('circle.ring').attr('stroke', (d) => d.color);
    tr(all.select<SVGCircleElement>('circle.ring')).attr('cx', (d: ChartNode) => d.x).attr('cy', (d: ChartNode) => d.y).attr('r', (d: ChartNode) => d.r + 3.5);

    // Callouts beside ringed dots. One shows at a time (see the label cycle).
    // Clicking a callout selects its dot. The dot itself carries the name for
    // keyboards and screen readers, so callouts stay out of the tab order.
    gCallouts.selectAll('*').remove();
    for (const c of layout.callouts) {
      const a = gCallouts.append('a').attr('class', 'callout').attr('href', chartPath(data.base, c.id)).attr('data-id', c.id)
        .attr('tabindex', -1).attr('aria-hidden', 'true');
      a.append('path').attr('fill', 'none').attr('stroke', '#8A8A85').attr('stroke-width', 0.75)
        .attr('d', `M${c.ax},${c.ay} Q${(c.ax + c.x) / 2},${c.ay} ${c.lx},${c.ly}`);
      const txt = a.append('text').attr('class', 'callout-text').attr('x', c.x).attr('y', c.y).attr('text-anchor', c.anchor);
      c.lines.forEach((line, k) => txt.append('tspan').attr('x', c.x).attr('dy', k ? LABEL_PX + 2 : 0).text(line));
    }
    const ids = layout.callouts.map((c) => c.id);
    showCallout(calloutAt && ids.includes(calloutAt) ? calloutAt : ids[0] ?? null);

    paintSelection();
    placeSalesLine();
    tourHook?.();
  }

  // ---------- story labels: one at a time ----------
  //
  // The chart shows one story label at a time and moves to the next story dot
  // every 2.8 s. Selecting a story dot shows its label and restarts the cycle
  // from there. The tour can pin one label.
  const CYCLE_MS = 2800;
  let calloutAt: string | null = null;
  let cycleTimer = 0;
  let pinned: string | null = null;
  function showCallout(id: string | null) {
    calloutAt = pinned ?? id;
    gCallouts.selectAll<SVGAElement, unknown>('a.callout').classed('cyc-on', function () { return this.dataset.id === calloutAt; });
  }
  function startCycle(from?: string) {
    window.clearInterval(cycleTimer);
    if (from) showCallout(from);
    cycleTimer = window.setInterval(() => {
      if (pinned || document.documentElement.classList.contains('story-open')) return;
      const ids = layout.callouts.map((c) => c.id);
      if (!ids.length) return;
      const i = calloutAt ? ids.indexOf(calloutAt) : -1;
      showCallout(ids[(i + 1) % ids.length]);
    }, CYCLE_MS);
  }

  // ---------- the color key under the chart ----------
  // Each company becomes a button that filters the chart, as the dropdown does.
  // Pressing the picked company again shows all companies. A company with no
  // dots under the method and events filters leaves the key.
  const keyEl = document.getElementById('chart-key');
  const keyBtns: HTMLButtonElement[] = [];
  keyEl?.querySelectorAll<HTMLLIElement>('li').forEach((li) => {
    const item = li.querySelector('.key-item');
    if (!item) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key-btn';
    b.dataset.company = li.dataset.company ?? '';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = item.innerHTML;
    item.replaceWith(b);
    keyBtns.push(b);
  });
  function paintKey(_list: Point[]) {
    if (!keyEl) return;
    const shown = new Set(
      data.points
        .filter((p) => (!state.method || p.method === state.method) && (!state.status || p.status.includes(state.status as Point['status'][number])))
        .map((p) => p.company),
    );
    keyEl.querySelectorAll<HTMLElement>('li').forEach((li) => { li.hidden = !shown.has(li.dataset.company ?? ''); });
    keyEl.classList.toggle('has-pick', !!state.company);
    keyBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.company === state.company ? 'true' : 'false'));
  }
  let tourHook: (() => void) | null = null;

  // The Cognome message: one fixed-size card in the top left of the chart.
  // On the all-companies view it sits between the 10 and 15 gridlines. It
  // must never cover a dot, a selection ring or a callout:
  // if a view leaves no room, it hides for that view. On phones it sits under
  // the chart. It is hidden while a story plays (CSS).
  //
  // The next message shows on every redraw: page load, a company filter, the
  // method or events dropdown, and the end of a story.
  // Selecting a dot, hovering and resizing only re-place the card.
  const lineEl = document.getElementById('sales-line');
  const lineSlot = document.getElementById('sales-line-slot');
  const chartFig = document.getElementById('chart');
  const rotation = data.salesLines.length ? salesRotation(data.salesLines) : null;
  let line: Data['salesLines'][number] | null = null;
  // The close button hides the card until the end of the next story. Not saved.
  let lineClosed = false;
  const fill = (el: HTMLElement, l: Data['salesLines'][number]) => {
    (el.querySelector('.sl-question') as HTMLElement).textContent = l.question;
    const a = el.querySelector('.sl-btn') as HTMLAnchorElement;
    a.textContent = l.linkText;
    a.href = l.href;
    el.dataset.number = String(l.number);
  };
  if (lineEl && rotation) {
    lineEl.innerHTML =
      '<button type="button" class="sl-close" aria-label="Close message">×</button>' +
      '<div class="sl-group"><p class="sl-question"></p><a class="sl-btn" href="#"></a></div>';
    lineEl.querySelector('.sl-close')!.addEventListener('click', () => {
      lineClosed = true;
      showLine(false);
      (svg.node() as SVGSVGElement).focus({ preventScroll: true });
    });
  }
  /** Show the next message. Called only on a redraw. */
  function nextLine() {
    if (!lineEl || !rotation || lineClosed) return;
    line = rotation.next();
    fill(lineEl, line);
    lineFade = true;
  }
  /**
   * Fix the card's height to the tallest message at its width, so it never
   * changes size between messages. On wide screens the width is fixed by CSS.
   */
  let sizedFor = -1;
  function sizeLine() {
    if (!lineEl || !line) return;
    const width = lineEl.offsetWidth;
    if (!width || width === sizedFor) return;
    sizedFor = width;
    const probe = lineEl.cloneNode(true) as HTMLElement;
    probe.removeAttribute('id');
    probe.hidden = false;
    Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', left: '-9999px', top: '0', width: `${width}px`, height: 'auto' });
    document.body.appendChild(probe);
    let tallest = 0;
    for (const l of data.salesLines) { fill(probe, l); tallest = Math.max(tallest, probe.offsetHeight); }
    probe.remove();
    lineEl.style.height = `${Math.ceil(tallest)}px`;
  }
  const measure = document.createElement('canvas').getContext('2d');
  const textWidth = (s: string, font: string) => {
    if (!measure) return s.length * 7;
    measure.font = font;
    return measure.measureText(s).width;
  };
  type Box = { x0: number; y0: number; x1: number; y1: number };
  const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  function lineCollides(box: Box): boolean {
    for (const n of layout.nodes) {
      // The ring is r + 3.5; keep a little air beyond it.
      const r = n.r + 3.5 + 3;
      const cx = Math.max(box.x0, Math.min(n.x, box.x1)), cy = Math.max(box.y0, Math.min(n.y, box.y1));
      if ((n.x - cx) ** 2 + (n.y - cy) ** 2 < r * r) return true;
    }
    for (const c of layout.callouts) {
      const w = textWidth(c.text, `600 ${LABEL_PX}px Inter`);
      const x0 = c.anchor === 'end' ? c.x - w : c.x;
      if (overlaps(box, { x0: x0 - 3, y0: c.y - LABEL_PX - 1, x1: x0 + w + 3, y1: c.y + 5 })) return true;
      // The leader line from the dot to the label.
      const ex = c.lx, ey = c.ly, qx = (c.ax + c.x) / 2;
      for (let t = 0; t <= 1; t += 0.05) {
        const x = (1 - t) ** 2 * c.ax + 2 * (1 - t) * t * qx + t * t * ex;
        const y = (1 - t) ** 2 * c.ay + 2 * (1 - t) * t * c.ay + t * t * ey;
        if (x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1) return true;
      }
    }
    const ctm = (svg.node() as SVGSVGElement).getScreenCTM();
    if (ctm && !prompt.hidden && getComputedStyle(prompt).display !== 'none') {
      // The prompt is HTML: convert its page box into chart units.
      const p = prompt.getBoundingClientRect(), k = ctm.a || 1;
      const u = (x: number, y: number) => ({ x: (x - ctm.e) / k, y: (y - ctm.f) / k });
      const a = u(p.left, p.top), b = u(p.right, p.bottom);
      if (overlaps(box, { x0: a.x - 6, y0: a.y - 4, x1: b.x + 6, y1: b.y + 4 })) return true;
    }
    return false;
  }
  let lineFade = true;
  function showLine(on: boolean) {
    if (!lineEl) return;
    lineEl.hidden = !on;
    if (!on) { lineEl.classList.remove('sl-in'); return; }
    if (lineFade || !lineEl.classList.contains('sl-in')) {
      // A gentle fade after the chart draws. Reduce motion shows it at once (CSS).
      lineFade = false;
      lineEl.classList.remove('sl-in');
      void lineEl.offsetWidth;
      window.setTimeout(() => requestAnimationFrame(() => lineEl.classList.add('sl-in')), reduce ? 0 : 350);
    }
  }
  function placeSalesLine() {
    if (!lineEl || !line || !chartFig || !lineSlot) return;
    if (lineClosed) { showLine(false); return; }
    if (narrowMq.matches || sideways()) {
      // Phones: under the tap row (upright). Sideways phones hide it (CSS).
      if (lineEl.parentElement !== lineSlot) lineSlot.appendChild(lineEl);
      lineEl.classList.remove('on-chart');
      lineEl.style.left = lineEl.style.top = '';
      lineEl.hidden = false;
      sizeLine();
      showLine(true);
      return;
    }
    if (lineEl.parentElement !== chartFig) chartFig.insertBefore(lineEl, card);
    lineEl.classList.add('on-chart');
    // Chart units to page pixels. The SVG can be drawn smaller than its
    // layout (for example when the "no escapes" note takes room), so map
    // through its actual on-screen transform instead of assuming 1:1.
    const ctm = (svg.node() as SVGSVGElement).getScreenCTM();
    if (!ctm) { showLine(false); return; }
    const fig = chartFig.getBoundingClientRect();
    const k = ctm.a || 1;
    // Measure while invisible, then decide, in chart units.
    const wasHidden = lineEl.hidden;
    lineEl.style.visibility = 'hidden';
    lineEl.hidden = false;
    sizeLine();
    const w = lineEl.offsetWidth / k, h = lineEl.offsetHeight / k;
    lineEl.style.visibility = '';
    lineEl.hidden = wasHidden;
    const left = layout.plot.left + 8;
    const clear = 6 / k; // clear space above and below, so it touches neither gridline
    const pad = 4 / k;
    let spot: { x: number; y: number } | null = null;
    if (left + w + pad <= layout.plot.right) {
      // Try the gaps between gridlines from the top down, staying in the upper
      // half of the plot. A gap may span several gridlines on small scales.
      const ticks = [...layout.yTicks].sort((a, b) => b - a);
      const mid = (layout.plot.top + layout.plot.bottom) / 2;
      outer: for (let i = 0; i < ticks.length - 1; i++) {
        const y0 = layout.yOf(ticks[i]);
        if (y0 > mid) break;
        for (let j = i + 1; j < ticks.length; j++) {
          const y1 = layout.yOf(ticks[j]);
          if (y1 - y0 < h + 2 * clear) continue;
          const y = (y0 + y1) / 2 - h / 2;
          if (!lineCollides({ x0: left - pad, y0: y - pad, x1: left + w + pad, y1: y + h + pad })) spot = { x: left, y };
          break;
        }
        if (spot) break outer;
      }
    }
    if (!spot) { showLine(false); return; }
    lineEl.style.left = `${ctm.e + k * spot.x - fig.left}px`;
    lineEl.style.top = `${ctm.f + k * spot.y - fig.top}px`;
    showLine(true);
  }

  function paintSelection() {
    gDots.selectAll<SVGAElement, ChartNode>('a.dot')
      .classed('selected', (d) => d.p.id === state.selected)
      .classed('dimmed', (d) => !!state.selected && d.p.id !== state.selected);
    gCallouts.selectAll<SVGAElement, unknown>('a.callout').classed('dimmed', function () {
      return !!state.selected && (this as SVGAElement).dataset.id !== state.selected;
    });
  }

  // ---------- selection, panel and address ----------

  const linksFor = (p: Point) => ({
    // The address the visitor is on, so the link works on previews and before the www.cognome.com proxy.
    shareUrl: new URL(chartPath(data.base, p.id), location.href).href,
    pageUrl: p.url,
    playUrl: `${chartPath(data.base, p.id)}?play=1`,
  });

  function selectDot(id: string, opts: { push?: boolean } = {}) {
    const p = byId.get(id);
    if (!p) return;
    const wasOpen = !!state.selected;
    state.selected = id;
    if (p.hasStory) startCycle(id);
    panel.innerHTML = renderPanel(p, linksFor(p));
    fillCites(panel);
    panel.hidden = false;
    prompt.hidden = true;
    if (promptFoot) promptFoot.hidden = true;
    row.classList.add('has-panel');
    if (opts.push !== false) history.pushState({ id }, '', chartPath(data.base, id));
    document.title = `${p.title} | AI Escape Tracker`;
    // The chart narrows to make room on wide screens.
    if (!wasOpen) window.setTimeout(() => render(true), reduce ? 0 : 280);
    else paintSelection();
  }

  /** Re-render after a filter change. If the selected dot is now hidden, clear the selection. */
  function applyFilters() {
    if (state.selected && !filtered().some((p) => p.id === state.selected)) clearSelection({ replace: true });
    else render(true);
  }

  function clearSelection(opts: { push?: boolean; replace?: boolean; instant?: boolean; focus?: boolean } = {}) {
    if (!state.selected) return;
    const id = state.selected;
    state.selected = null;
    panel.hidden = true;
    panel.innerHTML = '';
    prompt.hidden = false;
    if (promptFoot) promptFoot.hidden = false;
    if (opts.replace) history.replaceState({ id: null }, '', data.base);
    else if (opts.push !== false) history.pushState({ id: null }, '', data.base);
    document.title = 'AI Escape Tracker | Cognome';
    if (opts.instant) {
      // Out of sight (under a story): the chart widens and redraws at once.
      row.classList.add('snap');
      row.classList.remove('has-panel');
      void row.offsetWidth;
      render(false);
      row.classList.remove('snap');
      return;
    }
    row.classList.remove('has-panel');
    window.setTimeout(() => {
      render(true);
      if (opts.focus !== false) (gDots.select<SVGAElement>(`a.dot[data-id="${CSS.escape(id)}"]`).node() as SVGAElement | null)?.focus({ preventScroll: true });
    }, reduce ? 0 : 280);
  }

  window.addEventListener('popstate', () => {
    const m = location.pathname.match(/\/chart\/([^/]+)\/?$/);
    if (m && byId.has(m[1])) selectDot(m[1], { push: false });
    else clearSelection({ push: false });
  });

  panel.addEventListener('click', async (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('.panel-close')) clearSelection();
    const play = t.closest('[data-play]') as HTMLElement | null;
    if (play) { e.preventDefault(); openStory(play.dataset.play!); }
    if (await copyCite(t)) return;
    const copy = t.closest('.share-copy') as HTMLElement | null;
    if (copy) {
      try { await navigator.clipboard.writeText(copy.dataset.url!); copy.textContent = 'Link copied'; }
      catch { copy.textContent = copy.dataset.url!; }
    }
  });

  // ---------- controls ----------

  // The company dropdown and the color key stay in step.
  let picker: CompanyPicker | null = null;
  // "Embed this chart": the code carries the company filter, as ?company= does.
  const embedBox = document.getElementById('embed-box') as HTMLDetailsElement | null;
  const embedText = document.getElementById('embed-code') as HTMLTextAreaElement | null;
  const embedCopy = document.getElementById('embed-copy') as HTMLButtonElement | null;
  const paintEmbed = () => { if (embedText) embedText.value = embedCode(embedText.dataset.live ?? '', state.company); };
  if (embedBox && embedText && embedCopy) {
    embedCopy.hidden = false;
    embedCopy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(embedText.value); embedCopy.textContent = 'Copied'; }
      catch { embedText.select(); embedCopy.textContent = 'Press Ctrl+C or Cmd+C to copy'; }
      setTimeout(() => { embedCopy.textContent = 'Copy'; }, 2500);
    });
    embedBox.addEventListener('toggle', () => { if (embedBox.open) embedText.select(); });
    // Escape or a click outside closes the box.
    embedBox.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && embedBox.open) { e.stopPropagation(); embedBox.open = false; embedBox.querySelector('summary')?.focus(); }
    });
    document.addEventListener('click', (e) => { if (embedBox.open && !embedBox.contains(e.target as Node)) embedBox.open = false; });
  }
  const setCompany = (c: string) => {
    state.company = c;
    picker?.set(c);
    paintEmbed();
  };
  const cpick = document.getElementById('cpick');
  if (cpick) picker = initCompanyPicker(cpick, (c) => { setCompany(c); nextLine(); applyFilters(); });
  keyBtns.forEach((b) =>
    b.addEventListener('click', () => { setCompany(state.company === b.dataset.company ? '' : b.dataset.company ?? ''); nextLine(); applyFilters(); }),
  );
  // Phones read "All methods"; wide screens "All escape methods".
  const methodAll = document.querySelector<HTMLOptionElement>('#f-method option[data-short]');
  const methodLong = methodAll?.textContent ?? '';
  const paintMethodAll = () => { if (methodAll) methodAll.textContent = narrowMq.matches || sideways() ? methodAll.dataset.short! : methodLong; };
  paintMethodAll();
  (document.getElementById('f-method') as HTMLSelectElement).addEventListener('change', (e) => { state.method = (e.target as HTMLSelectElement).value; nextLine(); applyFilters(); });
  (document.getElementById('f-status') as HTMLSelectElement).addEventListener('change', (e) => { state.status = (e.target as HTMLSelectElement).value; nextLine(); applyFilters(); });
  // "?company=<name>" opens the chart filtered to one company.
  const preset = params.get('company');
  if (preset && data.points.some((p) => p.company === preset)) setCompany(preset);

  // ---------- hover card: small, no links ----------

  const dotOf = (t: EventTarget | null) => (t instanceof Element ? (t.closest('a.dot, a.callout') as SVGAElement | null) : null);

  function showCard(a: Element) {
    const p = byId.get((a as HTMLElement).dataset.id || '');
    if (!p) return;
    card.innerHTML =
      `<p class="hc-title">${esc(p.title)}</p>` +
      `<p class="hc-company"><span class="cdot" style="background:${companyColor(p.company)}"></span>${esc(p.company)} · ${esc(p.dateLabel)}</p>` +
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

  // Click or Enter selects. Clicking empty chart space clears.
  area.addEventListener('click', (e) => {
    const a = dotOf(e.target);
    if (a) { e.preventDefault(); hideCard(); selectDot(a.dataset.id!); return; }
    if ((e.target as Element).closest('svg')) clearSelection();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.documentElement.classList.contains('story-open')) clearSelection();
  });

  // ---------- story ----------

  /** Open a dot's story. Resolves false if the story could not open. */
  async function openStory(fromId: string): Promise<boolean> {
    const p = byId.get(fromId);
    if (!p?.storyId || !data.stories[p.storyId]) return false;
    const node = gDots.select<SVGAElement>(`a.dot[data-id="${CSS.escape(fromId)}"] circle.mark`).node() as SVGCircleElement | null;
    const box = node?.getBoundingClientRect();
    // The story's code loads on demand. It can fail, for example when a newer
    // deploy has replaced the file since the page loaded.
    let startStory: typeof import('./story').startStory;
    try { ({ startStory } = await import('./story')); } catch { return false; }
    hideCard();
    const info = data.stories[p.storyId];
    const company = byId.get(p.storyId)?.company ?? p.company;
    const frame = params.get('frame') ? Number(params.get('frame')) : undefined;
    const handle = startStory(document.getElementById('story')!, {
      id: p.storyId,
      title: info.title,
      sources: info.sources,
      story: info.story,
      intro: p.intro,
      color: companyColor(company),
      company,
      origin: box ? { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2, color: companyColor(p.company) } : null,
    }, {
      reduce,
      frame,
      step: Number(params.get('step') || 1),
      onClose: () => {
        // The visitor lands on the chart with the dot selected.
        history.replaceState({ id: fromId }, '', chartPath(data.base, fromId));
        selectDot(fromId, { push: false });
        storyEnded();
      },
      // "Next escape", the same for every story: back to the chart page with no
      // dot selected and the prompt showing, so the reader picks the next one.
      // Filters stay as the reader left them.
      onChart: (phase) => {
        if (phase === 'under') {
          if (state.selected) clearSelection({ replace: true, instant: true });
          else history.replaceState({ id: null }, '', data.base);
          storyEnded();
          return;
        }
        // Keyboard and screen reader users land on the chart.
        (svg.node() as SVGSVGElement).focus({ preventScroll: true });
      },
    });
    storyHandle = handle;
    return true;
  }
  let storyHandle: { close: () => void; toChart: () => void } | null = null;

  // The end of a story is a redraw: a closed message comes back, with the next one.
  function storyEnded() {
    lineClosed = false;
    nextLine();
    placeSalesLine();
  }

  // Turning a phone switches layouts: redraw for the new shape.
  let resizeTimer = 0;
  const relayout = () => { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => { paintMethodAll(); render(false); }, 150); };
  window.addEventListener('resize', relayout);
  narrowMq.addEventListener?.('change', relayout);
  sidewaysMq.addEventListener?.('change', relayout);
  // Anything that changes the chart's room (the Cognome message moving under
  // the chart on phones, the walkthrough's dock) redraws it to fit.
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (!layout) return;
      const w = Math.max(300, area.clientWidth), h = Math.max(220, area.clientHeight);
      if (Math.abs(w - layout.width) > 1 || Math.abs(h - layout.height) > 1) relayout();
    }).observe(area);
  }

  nextLine();
  render(false);
  startCycle();
  // Size and place again once the self-hosted fonts have loaded.
  document.fonts?.ready.then(() => { sizedFor = -1; placeSalesLine(); });
  if (data.selected) {
    selectDot(data.selected, { push: false });
    if (params.get('play') === '1') openStory(data.selected);
  }

  // ---------- first-visit walkthrough ----------
  //
  // First visit to the home page only. "Don't show this again" is stored in
  // localStorage; if storage fails, the tour does not show. `?tour=1` (with
  // `&tourstep=<n>`, 0 for the welcome card) opens it, paused, for review
  // screenshots; `?tour=0` keeps it shut.
  const TOUR_KEY = 'ai-escape-tracker.tour';
  let wantTour = params.get('tour') === '1';
  if (!wantTour && params.get('tour') !== '0' && !data.selected && !preset) {
    try { wantTour = window.localStorage.getItem(TOUR_KEY) !== 'off'; } catch { wantTour = false; }
  }
  const hf = data.points.find((p) => p.id === TOUR_DOT) ?? data.points.find((p) => p.hasStory && p.storyId === p.id);
  if (wantTour && hf) {
    // Load the story's code now, so "Watch the story" on the tour's last step opens at once.
    import('./story').catch(() => { /* openStory reports the failure. */ });
    import('./tour').then(({ startTour }) => startTour({
      tracker: document.querySelector('.tracker') as HTMLElement,
      dotId: hf.id,
      storeKey: TOUR_KEY,
      reduce,
      start: Number(params.get('tourstep') || 0),
      setHook: (fn) => { tourHook = fn; },
      render: () => render(false),
      layout: () => layout,
      svg: () => svg.node() as SVGSVGElement,
      pin: (id) => { pinned = id; showCallout(id ?? calloutAt); if (!id) startCycle(); },
      select: (id) => selectDot(id, { push: false }),
      clear: () => { if (state.selected) clearSelection({ replace: true, focus: false }); },
    }));
  }
}

