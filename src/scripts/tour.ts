// The first-visit walkthrough: a welcome card, then 8 steps that build the
// chart up from the counter. The same steps run on wide screens and phones,
// with the real Hugging Face dot in its real position and size. home.ts
// decides when it runs.
//
// After "Start the tour" it plays on its own, like a story: each step shows
// for about 3 seconds, longer for a longer callout, and at least 1.5 seconds
// after the step's own animation ends. The bar at the bottom holds Back,
// Pause (Play when paused), the step count and Next. They work as in the story
// player: Back and Next move one step and pause; Play resumes. Space pauses and
// plays; the arrow keys move one step and pause. The tour also pauses while the
// browser tab is hidden. "Don't show this again" and "Skip tour" sit at the top
// right on every step.
//
// Each step's text sits in a callout next to the part it describes, with an
// arrow pointing at it. A light gray wash dims the rest of the page.
//
// Steps (0 is the welcome card; it is not counted):
//  0  welcome, centered under the counter
//  1  the counter
//  2  + gridlines and axes; a marker slides along the bottom axis
//  3  the side axis; OpenAI's dots appear one by one up to the Hugging Face dot
//  4  the Hugging Face dot
//  5  the size key builds out above the bottom axis, about one row a second
//  6  the key collapses; the dot pulses. Clicking the dot moves on.
//  7  + the story ring and label
//  8  the dot is selected and its panel opens. Two callouts point at the
//     panel's "Watch the story" and its ×. No timer: the tour waits. Watch the
//     story, the ×, another dot or a filter ends the tour and does its own job.
//
// The Cognome message stays hidden for the whole tour. It shows once the tour ends.
//
// The tour never leaves the page blocked. If a step cannot find the part it
// points at, the wash goes and the bar shows Back and Next.

import { REACH_LABELS, REACH_RADIUS, type Layout } from '../lib/chart';

export interface TourApi {
  /** The `.tracker` element. Step classes go here. */
  tracker: HTMLElement;
  /** The Hugging Face dot. */
  dotId: string;
  /** localStorage key for "Don't show this again". */
  storeKey: string;
  reduce: boolean;
  /** The step to open at (for review screenshots). 0 is the welcome card. */
  start: number;
  /** Run after every chart redraw. */
  setHook: (fn: (() => void) | null) => void;
  render: () => void;
  layout: () => Layout;
  svg: () => SVGSVGElement;
  /** Show only this story label, or resume the label cycle with null. */
  pin: (id: string | null) => void;
  select: (id: string) => void;
  clear: () => void;
}

const LAST = 8;
const phoneMq = window.matchMedia('(max-width: 720px), (max-height: 500px) and (orientation: landscape)');
const NS = 'http://www.w3.org/2000/svg';

// Timing. A step shows for at least STEP_MS, longer for a longer callout
// (READ_BASE_MS plus WORD_MS a word), and at least AFTER_ANIM_MS after its own
// animation ends.
const STEP_MS = 3000;
const READ_BASE_MS = 1000;
const WORD_MS = 250;
const AFTER_ANIM_MS = 1500;
/** Step 5: one size-key row about every second. */
const ROW_MS = 1000;
const ROW_FIRST_MS = 300;
/** Step 2: the marker's first pass along the axis ends at 80% of its loop. */
const MARKER_LOOP_MS = 4200;
/** Step 3: when each dot appears, and how long it takes. */
const STAIR_FIRST_MS = 300;
const STAIR_EACH_MS = 260;
const FADE_MS = 400;

const ICON = {
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>',
};

type Box = { x0: number; y0: number; x1: number; y1: number };
type Hole = Box & { round: number };
type Side = 'below' | 'above' | 'right' | 'left';

function textFor(step: number): string {
  const tap = phoneMq.matches ? 'Tap' : 'Click';
  switch (step) {
    case 0: return "Welcome to the AI Escape Tracker. Here's a 30-second tour of how it works.";
    case 1: return 'It starts with how long since the last known escape.';
    case 2: return 'Across: when the escape happened.';
    case 3: return "Up: each company's escapes add up.";
    case 4: return 'Each dot is one AI escape. The bigger the dot, the further it got.';
    case 5: return 'The bigger the dot, the further it got.';
    case 6: return `${tap} a dot to learn more about that escape.`;
    case 7: return 'Dots with an extra circle have a story you can watch.';
    case LAST: return `1. ${tap} here to watch the story`;
    default: return '';
  }
}
const closeText = () => '2. Close this panel to explore the tracker';

const rectOf = (el: Element | null, pad = 0): Box | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return null;
  return { x0: r.left - pad, y0: r.top - pad, x1: r.right + pad, y1: r.bottom + pad };
};
const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function startTour(api: TourApi) {
  const html = document.documentElement;
  const t = api.tracker;
  let step = -1;

  // "Don't show this again" is checked from the start, but stored only when the
  // visitor finishes the tour or skips it. Every write is guarded: storage can fail.
  const remember = (on: boolean) => {
    try {
      if (on) window.localStorage.setItem(api.storeKey, 'off');
      else window.localStorage.removeItem(api.storeKey);
    } catch { /* The tour simply shows again next time. */ }
  };

  const keyRows = [1, 2, 3, 4, 5].map((r) => {
    const rad = REACH_RADIUS[r];
    return `<li data-r="${r}"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="${rad}" fill="#6B6B66"/></svg><span>${REACH_LABELS[r]}</span></li>`;
  }).join('');
  const ui = document.createElement('div');
  ui.className = 'tour-ui';
  ui.innerHTML = `
    <svg class="tour-wash" aria-hidden="true"><defs><mask id="tour-mask" maskUnits="userSpaceOnUse"><rect class="tw-all" fill="#fff"/><g class="tw-holes" fill="#000"></g></mask></defs><rect class="tw-fill" mask="url(#tour-mask)"/></svg>
    <div class="tour-key" aria-hidden="true" hidden><ol>${keyRows}</ol></div>
    <div class="tour-welcome" role="dialog" aria-label="Tour" hidden>
      <p class="tw-text"></p>
      <div class="tw-btns">
        <button type="button" class="tour-start">Start the tour</button>
        <button type="button" class="tour-leave">Skip to the tracker</button>
      </div>
    </div>
    <div class="tour-callout" hidden>
      <p class="tc-text" aria-live="polite"></p>
      <i class="tc-arrow" aria-hidden="true"></i>
    </div>
    <div class="tour-callout tour-callout-2" hidden>
      <p class="tc-text"></p>
      <i class="tc-arrow" aria-hidden="true"></i>
    </div>
    <svg class="tour-lead" aria-hidden="true"></svg>
    <div class="tour-top">
      <label class="tour-dont"><input type="checkbox" checked /> Don't show this again</label>
      <button type="button" class="tour-skip">Skip tour</button>
    </div>
    <div class="tour-bar" role="region" aria-label="Tour">
      <button type="button" class="tour-back">Back</button>
      <button type="button" class="tour-play sc-btn sc-play"></button>
      <span class="tour-count"></span>
      <button type="button" class="tour-next">Next</button>
    </div>`;
  document.body.append(ui);
  const $ = <T extends Element>(s: string) => ui.querySelector(s) as T;
  const wash = $<SVGSVGElement>('.tour-wash');
  const holesG = $<SVGGElement>('.tw-holes');
  const key = $<HTMLElement>('.tour-key');
  const welcome = $<HTMLElement>('.tour-welcome');
  const callout = $<HTMLElement>('.tour-callout');
  const ctext = callout.querySelector('.tc-text') as HTMLElement;
  const callout2 = $<HTMLElement>('.tour-callout-2');
  const lead = $<SVGSVGElement>('.tour-lead');
  const bar = $<HTMLElement>('.tour-bar');
  const back = $<HTMLButtonElement>('.tour-back');
  const playBtn = $<HTMLButtonElement>('.tour-play');
  const next = $<HTMLButtonElement>('.tour-next');
  const count = $<HTMLElement>('.tour-count');
  const dont = $<HTMLInputElement>('.tour-dont input');
  $<HTMLElement>('.tw-text').textContent = textFor(0);
  (callout2.querySelector('.tc-text') as HTMLElement).textContent = closeText();

  /** Room for the bar: the page above it shrinks, so the bar covers nothing. */
  const sizeBar = () => {
    if (bar.hidden) html.style.removeProperty('--tour-h');
    else html.style.setProperty('--tour-h', `${bar.offsetHeight}px`);
  };
  const barTop = () => (bar.hidden ? window.innerHeight : bar.getBoundingClientRect().top);

  // ---------- chart geometry, in page pixels ----------
  const hfNode = () => api.layout().nodes.find((n) => n.p.id === api.dotId) ?? null;
  const toPage = () => {
    const m = api.svg().getScreenCTM();
    return m ? { x: (x: number) => m.a * x + m.e, y: (y: number) => m.d * y + m.f, k: m.a } : null;
  };
  const circleHole = (x: number, y: number, r: number): Hole => ({ x0: x - r, y0: y - r, x1: x + r, y1: y + r, round: r });
  const dotHole = (pad: number): Hole | null => {
    const n = hfNode(), p = toPage();
    return n && p ? circleHole(p.x(n.x), p.y(n.y), n.r * p.k + pad) : null;
  };
  /** OpenAI's dots up to and including the Hugging Face dot, in order. */
  const stair = () => {
    const n = hfNode();
    if (!n) return [];
    return api.layout().nodes.filter((d) => d.p.company === n.p.company && d.total <= n.total).sort((a, b) => a.total - b.total);
  };
  const dotEl = (id: string) => api.svg().querySelector<SVGAElement>(`a.dot[data-id="${CSS.escape(id)}"]`);

  // ---------- the wash ----------
  function paintWash(holes: Hole[] | null) {
    wash.style.display = holes ? '' : 'none';
    if (!holes) return;
    const w = window.innerWidth, h = window.innerHeight;
    wash.setAttribute('viewBox', `0 0 ${w} ${h}`);
    for (const r of wash.querySelectorAll('.tw-all, .tw-fill')) { r.setAttribute('width', String(w)); r.setAttribute('height', String(h)); }
    holesG.innerHTML = holes.map((b) =>
      `<rect x="${b.x0.toFixed(1)}" y="${b.y0.toFixed(1)}" width="${(b.x1 - b.x0).toFixed(1)}" height="${(b.y1 - b.y0).toFixed(1)}" rx="${b.round.toFixed(1)}"/>`).join('');
  }

  // ---------- the callout ----------
  /**
   * Put a callout beside the target, on the first side that fits on screen
   * and covers none of `avoid`. The arrow points at the target's edge, at
   * (px, py) when given. Returns the box it took.
   */
  function placeCallout(el: HTMLElement, target: Box, sides: Side[], avoid: Box[], px?: number, py?: number, floor?: number): Box {
    el.hidden = false;
    el.style.left = '0px';
    el.style.top = '0px';
    const w = el.offsetWidth, h = el.offsetHeight;
    const vw = window.innerWidth, bottom = Math.min(barTop(), floor ?? Infinity);
    const gap = 16, m = 10;
    const ax = px ?? (target.x0 + target.x1) / 2, ay = py ?? (target.y0 + target.y1) / 2;
    // Above or below: centered on the arrow. Beside: centered on the arrow, or
    // level with the target's top or bottom, whichever covers nothing.
    const at = (s: Side, align = 0) => {
      let x: number, y: number;
      if (s === 'below' || s === 'above') {
        x = Math.max(m, Math.min(vw - m - w, ax - w / 2));
        y = s === 'below' ? target.y1 + gap : target.y0 - gap - h;
      } else {
        const want = align === 0 ? ay - h / 2 : align < 0 ? target.y0 : target.y1 - h;
        y = Math.max(m + 44, Math.min(bottom - m - h, want));
        x = s === 'right' ? target.x1 + gap : target.x0 - gap - w;
      }
      return { s, x, y, box: { x0: x, y0: y, x1: x + w, y1: y + h } };
    };
    const fits = (c: ReturnType<typeof at>) => c.box.x0 >= m - 0.5 && c.box.x1 <= vw - m + 0.5 && c.box.y0 >= m && c.box.y1 <= bottom - m;
    const tries = sides.flatMap((s) => (s === 'right' || s === 'left' ? [at(s), at(s, -1), at(s, 1)] : [at(s)]));
    const pick = tries.find((c) => fits(c) && !avoid.some((a) => overlaps(c.box, a))) ?? tries.find(fits) ?? tries[0];
    el.classList.remove('s-below', 's-above', 's-right', 's-left', 's-none');
    el.classList.add(`s-${pick.s}`);
    el.style.left = `${Math.round(pick.x)}px`;
    el.style.top = `${Math.round(pick.y)}px`;
    // The arrow, along the callout's near edge, kept off its rounded corners.
    const along = pick.s === 'below' || pick.s === 'above'
      ? Math.max(22, Math.min(w - 22, ax - pick.x))
      : Math.max(22, Math.min(h - 22, ay - pick.y));
    el.style.setProperty('--a', `${Math.round(along)}px`);
    return pick.box;
  }

  /** Add a lead line (path data) with an arrowhead at (tx, ty), pointing down or right. */
  function addLead(d: string, tx: number, ty: number, dir: 'down' | 'right' = 'down') {
    lead.style.display = '';
    lead.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);
    const head = dir === 'down'
      ? `M${f(tx - 6)},${f(ty - 9)} L${f(tx)},${f(ty)} L${f(tx + 6)},${f(ty - 9)}`
      : `M${f(tx - 9)},${f(ty - 6)} L${f(tx)},${f(ty)} L${f(tx - 9)},${f(ty + 6)}`;
    for (const path of [d, head]) {
      const el = document.createElementNS(NS, 'path');
      el.setAttribute('d', path);
      lead.append(el);
    }
  }
  const f = (n: number) => n.toFixed(1);

  /** The size key builds out above the bottom axis, so it covers no axis labels. */
  function placeKey() {
    const l = api.layout(), p = toPage();
    if (!p) return;
    const left = l.slice ? p.x(l.slice.breakX) + 14 : p.x(l.plot.left) + 8;
    key.style.left = `${Math.round(left)}px`;
    key.style.bottom = `${Math.round(window.innerHeight - p.y(l.plot.bottom) + 10)}px`;
  }

  // ---------- step 5: the size key, one row about every second ----------
  let rows = 0;
  let rowTimers: number[] = [];
  function setRows(n: number) {
    rows = n;
    key.querySelectorAll<HTMLElement>('li').forEach((li) => {
      const r = Number(li.dataset.r);
      li.classList.toggle('shown', r <= rows);
      li.classList.toggle('on', r === rows);
    });
  }
  function buildRows() {
    rowTimers.forEach((id) => window.clearTimeout(id));
    rowTimers = [];
    if (api.reduce) { setRows(5); return; }
    setRows(0);
    for (let r = 1; r <= 5; r++) rowTimers.push(window.setTimeout(() => { if (step === 5) setRows(r); }, ROW_FIRST_MS + (r - 1) * ROW_MS));
  }

  // ---------- each step's look, after every redraw ----------
  let seq = false;
  let seqTimer = 0;
  let safe = false;
  function paint() {
    if (step < 0) return;
    const svg = api.svg();
    const l = api.layout();
    const p = toPage();
    const hf = dotEl(api.dotId);

    // Which dots show: OpenAI's staircase from step 3, every dot on the last step.
    const ids = new Set(step >= 3 ? stair().map((n) => n.p.id) : []);
    svg.querySelectorAll<SVGAElement>('a.dot').forEach((a) => {
      const on = ids.has(a.dataset.id ?? '');
      if (!on) { a.classList.remove('tour-show'); a.style.transitionDelay = ''; }
    });
    const shown = stair().map((n) => dotEl(n.p.id)).filter((a): a is SVGAElement => !!a);
    if (step >= 3) {
      if (seq && !api.reduce) {
        // Step 3: the dots appear one by one and stack up, ending on the Hugging Face dot.
        seq = false;
        shown.forEach((a) => a.classList.remove('tour-show'));
        void svg.getBoundingClientRect();
        shown.forEach((a, i) => { a.style.transitionDelay = `${STAIR_FIRST_MS + i * STAIR_EACH_MS}ms`; a.classList.add('tour-show'); });
        window.clearTimeout(seqTimer);
        seqTimer = window.setTimeout(() => shown.forEach((a) => { a.style.transitionDelay = ''; }), STAIR_FIRST_MS + shown.length * STAIR_EACH_MS + 500);
      } else {
        seq = false;
        shown.forEach((a) => a.classList.add('tour-show'));
      }
    }
    svg.querySelectorAll('a.dot.tour-focus').forEach((d) => { if (d !== hf) d.classList.remove('tour-focus'); });
    hf?.classList.add('tour-focus');

    // Step 6: a big pulse round the dot.
    svg.querySelectorAll('.tour-pulse').forEach((c) => c.remove());
    if (hf && step === 6) {
      const m = hf.querySelector('circle.mark') as SVGCircleElement;
      for (const k of [0, 1]) {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('class', `tour-pulse${k ? ' late' : ''}`);
        c.setAttribute('cx', m.getAttribute('cx') ?? '0');
        c.setAttribute('cy', m.getAttribute('cy') ?? '0');
        c.setAttribute('r', String(Number(m.getAttribute('r')) + 4));
        c.setAttribute('fill', 'none');
        c.setAttribute('stroke', m.getAttribute('fill') ?? '#111');
        hf.insertBefore(c, hf.firstChild);
      }
    }

    // Step 2: a marker slides along the bottom axis, from the first month to now.
    svg.querySelectorAll('.tour-marker').forEach((c) => c.remove());
    if (step === 2) {
      const x0 = l.xOf(l.slice?.months[0] ?? l.months[0]);
      const x1 = l.xOf(l.months[l.months.length - 1]);
      const y = l.plot.bottom;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'tour-marker');
      g.innerHTML = '<circle r="11" class="tm-halo"/><circle r="6.5" class="tm-dot"/>';
      svg.append(g);
      const at = (x: number) => `translate(${x}px, ${y}px)`;
      g.style.transform = at(x1);
      if (!api.reduce && typeof g.animate === 'function') {
        // The loop keeps its place across redraws, so the slide never restarts mid-step.
        const a = g.animate([{ transform: at(x0), offset: 0 }, { transform: at(x0), offset: 0.1 }, { transform: at(x1), offset: 0.8 }, { transform: at(x1), offset: 1 }],
          { duration: MARKER_LOOP_MS, iterations: Infinity, easing: 'ease-in-out' });
        a.currentTime = (performance.now() - stepStart) % MARKER_LOOP_MS;
      }
    }

    // The size key: it builds on step 5 and collapses on step 6.
    key.hidden = step !== 5 && step !== 6;
    key.classList.toggle('collapsed', step === 6);
    if (!key.hidden) placeKey();

    // The wash, the welcome card and the callouts.
    welcome.hidden = step !== 0;
    callout.hidden = true;
    callout2.hidden = true;
    lead.style.display = 'none';
    lead.replaceChildren();
    ctext.textContent = textFor(step);
    // The safety net: a step that cannot find its part leaves the page as it
    // is, with Back and Next in the bar.
    safe = !p;
    if (safe) { paintWash(null); applyBar(); return; }
    if (!p) return;
    const svgBox = svg.getBoundingClientRect();
    const base = p.y(l.plot.bottom);
    const holes: Hole[] = [];
    const H = (b: Box | null, round = 12): Hole | null => (b ? { ...b, round } : null);

    if (step === 0) {
      // Centered in the empty space under the counter.
      const sign = rectOf(document.querySelector('.sign-foot')) ?? rectOf(document.querySelector('.sign-strip'));
      const top = sign ? sign.y1 : 0, bottom = barTop();
      welcome.style.left = `${Math.round((window.innerWidth - welcome.offsetWidth) / 2)}px`;
      welcome.style.top = `${Math.round(top + (bottom - top - welcome.offsetHeight) / 2)}px`;
    } else if (step === 1) {
      const strip = rectOf(document.querySelector('.sign-strip'), 6);
      const foot = rectOf(document.querySelector('.sign-foot'), 6);
      const flip = rectOf(document.getElementById('flip'));
      const sign = strip && foot ? { x0: strip.x0, y0: strip.y0, x1: strip.x1, y1: foot.y1 } : strip;
      if (sign) {
        holes.push({ ...sign, round: 16 });
        placeCallout(callout, sign, ['below'], [], flip ? (flip.x0 + flip.x1) / 2 + 40 : undefined);
      } else safe = true;
    } else if (step === 2) {
      const band: Hole = { x0: p.x(l.plot.left) - 14, y0: base - 14, x1: p.x(l.plot.right + 36) + 8, y1: svgBox.bottom, round: 12 };
      holes.push(band);
      placeCallout(callout, band, ['above'], []);
    } else if (step === 3) {
      const band: Hole = { x0: svgBox.left - 2, y0: p.y(l.plot.top) - 16, x1: p.x(l.plot.left) + 6, y1: base + 12, round: 12 };
      holes.push(band);
      for (const n of stair()) holes.push(circleHole(p.x(n.x), p.y(n.y), n.r * p.k + 7));
      placeCallout(callout, band, ['right', 'above'], holes.slice(1), undefined, undefined, base - 4);
    } else if (step === 4) {
      const d = dotHole(10);
      if (d) { holes.push(d); placeCallout(callout, d, ['right', 'below', 'left', 'above'], [...holes, ...stairBoxes()]); } else safe = true;
    } else if (step === 5) {
      // The key keeps its full size while the rows appear, so the callout never moves.
      const k = rectOf(key, 4), sk = rectOf(document.querySelector('#size-key svg'), 5);
      if (sk) holes.push({ ...sk, round: 14 });
      if (k) {
        holes.push({ ...k, round: 16 });
        placeCallout(callout, k, ['right', 'above'], [...holes, ...stairBoxes()], undefined, undefined, base - 4);
      } else safe = true;
    } else if (step === 6) {
      const d = dotHole(30);
      if (d) { holes.push(d); placeCallout(callout, d, ['right', 'below', 'left', 'above'], [...holes, ...stairBoxes()]); } else safe = true;
    } else if (step === 7) {
      const d = dotHole(12);
      const lab = H(rectOf(svg.querySelector(`a.callout[data-id="${CSS.escape(api.dotId)}"] text`), 6), 10);
      if (d) holes.push(d);
      if (lab) holes.push(lab);
      if (d) placeCallout(callout, d, ['below', 'left', 'right', 'above'], [...holes, ...stairBoxes()]); else safe = true;
    } else if (step === LAST && readyLast) {
      // Only once the panel is fully open and its buttons have stopped moving
      // (waitPanel). Two callouts over the chart, clear of the panel's summary:
      // 1 beside "Watch the story", 2 with a line over the panel's top to its ×.
      const panel = rectOf(document.getElementById('panel'));
      const btn = rectOf(document.querySelector('#panel .panel-play'), 6);
      const x = rectOf(document.querySelector('#panel .panel-close'), 2);
      const summary = rectOf(document.querySelector('#panel .panel-summary'), 4);
      const titleBox = rectOf(document.querySelector('#panel .panel-title'), 4);
      const keep = [summary, titleBox, panel && phoneMq.matches ? null : panel].filter((b): b is Box => !!b);
      if (panel && btn && x) placeLast(panel, btn, x, keep, svgBox);
    }
    if (safe) { callout.hidden = true; paintWash(null); } else paintWash(step === LAST ? null : holes);
    applyBar();
  }

  /** The last step's two callouts. */
  function placeLast(panel: Box, btn: Box, x: Box, keep: Box[], svgBox: DOMRect) {
    const m = 10, gap = 16;
    const phone = phoneMq.matches && panel.x0 < 40;
    if (!phone) {
      // Wide screens: the panel sits beside the chart. Callout 1 points left-to-right at
      // the button; callout 2 sits higher, and its line arcs over the panel's top to the ×.
      const b1 = placeCallout(callout, btn, ['left', 'above', 'below'], keep);
      callout2.hidden = false;
      callout2.classList.remove('s-below', 's-above', 's-right', 's-left');
      callout2.classList.add('s-none');
      const w = callout2.offsetWidth, h = callout2.offsetHeight;
      // The nearest spot to the panel's top left that covers no dot, no story
      // label and not callout 1.
      const p = toPage();
      const busy: Box[] = [{ x0: b1.x0 - 8, y0: b1.y0 - 8, x1: b1.x1 + 8, y1: b1.y1 + 8 }];
      if (p) for (const n of api.layout().nodes) busy.push(circleHole(p.x(n.x), p.y(n.y), n.r * p.k + 6));
      api.svg().querySelectorAll('a.callout text').forEach((el) => { const b = rectOf(el, 4); if (b) busy.push(b); });
      const right = panel.x0 - gap;
      // Covering something costs far more than distance, so a crowded chart
      // gets the spot that covers the least.
      let best = { x: right - w, y: Math.max(svgBox.top + m, panel.y0) }, bestD = Infinity;
      for (let y = svgBox.top + m; y + h <= b1.y0 - gap; y += 8) {
        for (let x = right - w; x >= svgBox.left + 40; x -= 10) {
          const b = { x0: x, y0: y, x1: x + w, y1: y + h };
          const d = (right - w - x) + Math.abs(y - panel.y0) * 0.6 + busy.filter((a) => overlaps(a, b)).length * 5000;
          if (d < bestD) { bestD = d; best = { x, y }; }
        }
      }
      callout2.style.left = `${Math.round(best.x)}px`;
      callout2.style.top = `${Math.round(best.y)}px`;
      // The line leaves the callout's right edge, rises to just above the
      // panel, runs along over its top edge and drops onto the ×.
      const sx = best.x + w, sy = best.y + Math.min(26, h / 2);
      const tx = (x.x0 + x.x1) / 2, ty = x.y0;
      const top = Math.min(sy, panel.y0 - 9);
      const r = Math.min(12, Math.max(0, ty - top));
      addLead(`M${f(sx)},${f(sy)} C${f(sx + 18)},${f(sy)} ${f(panel.x0 - 18)},${f(top)} ${f(panel.x0)},${f(top)} L${f(tx - r)},${f(top)} Q${f(tx)},${f(top)} ${f(tx)},${f(top + r)} L${f(tx)},${f(ty)}`, tx, ty);
    } else {
      // Phones: the panel pulls up from the bottom. Both callouts sit over the
      // chart above it: 2 at the right, its line dropping onto the ×; 1 below
      // it, its line dropping onto "Watch the story".
      callout.hidden = false;
      callout.classList.remove('s-below', 's-above', 's-right', 's-left');
      callout.classList.add('s-none');
      callout2.hidden = false;
      callout2.classList.remove('s-below', 's-above', 's-right', 's-left');
      callout2.classList.add('s-none');
      const vw = window.innerWidth;
      const w2 = callout2.offsetWidth, h2 = callout2.offsetHeight;
      const w1 = callout.offsetWidth, h1 = callout.offsetHeight;
      const room = panel.y0 - 24;
      const y1 = Math.max(m + 44, room - h1);
      const y2 = Math.max(m + 44, y1 - 10 - h2);
      callout2.style.left = `${Math.round(vw - m - w2)}px`;
      callout2.style.top = `${Math.round(y2)}px`;
      callout.style.left = `${Math.round(m)}px`;
      callout.style.top = `${Math.round(y1)}px`;
      const xx = (x.x0 + x.x1) / 2;
      addLead(`M${f(vw - m - 24)},${f(y2 + h2)} L${f(xx)},${f(x.y0)}`, xx, x.y0);
      // Callout 1's line runs down the panel's left margin, clear of its text,
      // and turns right into "Watch the story".
      const real = rectOf(document.querySelector('#panel .panel-play'));
      if (real) {
        const lx = Math.max(3, (panel.x0 + real.x0) / 2);
        const sx = m + 24, sy = y1 + h1, by = (real.y0 + real.y1) / 2;
        const turn = Math.min(sy + 28, panel.y0 + 12);
        addLead(`M${f(sx)},${f(sy)} C${f(sx)},${f(turn)} ${f(lx)},${f(sy)} ${f(lx)},${f(turn)} L${f(lx)},${f(by - 8)} Q${f(lx)},${f(by)} ${f(lx + 8)},${f(by)} L${f(real.x0 - 2)},${f(by)}`, real.x0 - 2, by, 'right');
      }
    }
  }

  /**
   * The bar: Back, Pause or Play, the step count and Next. Not on the welcome
   * card. On the last step, Back only. The safety net always shows Back and Next.
   */
  function applyBar() {
    const wasHidden = bar.hidden;
    bar.hidden = step === 0;
    const last = step === LAST && !safe;
    next.hidden = last;
    count.hidden = last;
    playBtn.hidden = step === LAST;
    if (wasHidden !== bar.hidden) sizeBar();
  }

  /** The last step: wait until the panel is fully open and its button is still for 3 frames. */
  let readyLast = false;
  let waitRaf = 0;
  function waitPanel() {
    readyLast = false;
    cancelAnimationFrame(waitRaf);
    const t0 = performance.now();
    let last = '';
    let same = 0;
    const loop = () => {
      if (step !== LAST) return;
      const panel = document.getElementById('panel');
      const r = document.querySelector('#panel .panel-play')?.getBoundingClientRect();
      const moving = !panel || panel.hidden || !r || !r.width ||
        (typeof panel.getAnimations === 'function' && panel.getAnimations({ subtree: true }).some((a) => a.playState === 'running'));
      const k = r ? `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}` : '';
      same = !moving && k === last ? same + 1 : 0;
      last = k;
      // After 3 seconds, place the callouts wherever the panel is.
      if (same >= 3 || performance.now() - t0 > 3000) {
        // A short panel (a sideways phone) scrolls so its button shows.
        document.querySelector('#panel .panel-play')?.scrollIntoView({ block: 'nearest' });
        readyLast = true; paint(); fadeIn(); return;
      }
      waitRaf = requestAnimationFrame(loop);
    };
    waitRaf = requestAnimationFrame(loop);
  }

  /** The staircase dots as boxes, so a callout covers none of them. */
  const stairBoxes = (): Box[] => {
    const p = toPage();
    if (!p) return [];
    return stair().map((n) => circleHole(p.x(n.x), p.y(n.y), n.r * p.k + 4));
  };

  /** Paint every frame for a moment: the panel slides in and the chart redraws to fit. */
  let settleUntil = 0;
  let settleRaf = 0;
  function settle() {
    settleUntil = performance.now() + 900;
    cancelAnimationFrame(settleRaf);
    const loop = () => { paint(); if (performance.now() < settleUntil) settleRaf = requestAnimationFrame(loop); };
    settleRaf = requestAnimationFrame(loop);
  }

  /** Reduce motion: no movement, so each step cross-fades in instead. */
  function fadeIn() {
    if (!api.reduce) return;
    for (const el of [callout, callout2, key, welcome, lead as unknown as HTMLElement]) {
      if (typeof el.animate === 'function') el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
    }
  }

  // ---------- autoplay ----------
  //
  // One clock per step, as in the story player. Pause stops the clock; Back and
  // Next move one step and pause; Play resumes. A hidden tab stops the clock
  // without pausing, so the tour carries on when the tab comes back. The last
  // step has no clock.

  let playing = false;
  let elapsed = 0;
  let duration = STEP_MS;
  let stepStart = performance.now();
  let lastTs = 0;
  let clockRaf = 0;

  /** How long a step shows: its words, its own animation, at least STEP_MS. */
  function durationFor(s: number): number {
    const read = Math.max(STEP_MS, READ_BASE_MS + words(textFor(s)) * WORD_MS);
    let anim = 0;
    if (!api.reduce) {
      if (s === 2) anim = MARKER_LOOP_MS * 0.8;
      else if (s === 3) anim = STAIR_FIRST_MS + Math.max(0, stair().length - 1) * STAIR_EACH_MS + FADE_MS;
      else if (s === 5) anim = ROW_FIRST_MS + 4 * ROW_MS + 300;
    }
    return Math.max(read, anim ? anim + AFTER_ANIM_MS : 0);
  }
  function tick(ts: number) {
    clockRaf = 0;
    if (!playing || step < 1 || step >= LAST) return;
    // A long gap (a hidden tab, a busy page) does not count as time shown.
    const dt = lastTs ? Math.min(ts - lastTs, 100) : 0;
    lastTs = ts;
    if (!document.hidden) elapsed += dt;
    if (elapsed >= duration) { go(step + 1); return; }
    clockRaf = requestAnimationFrame(tick);
  }
  function runClock() {
    cancelAnimationFrame(clockRaf);
    lastTs = 0;
    if (playing && step >= 1 && step < LAST) clockRaf = requestAnimationFrame(tick);
  }
  function paintPlay() {
    playBtn.innerHTML = `${playing ? ICON.pause : ICON.play}<span>${playing ? 'Pause' : 'Play'}</span>`;
    playBtn.setAttribute('aria-label', playing ? 'Pause tour' : 'Play tour');
    playBtn.classList.toggle('paused', !playing);
  }
  function setPlaying(on: boolean) {
    playing = on;
    paintPlay();
    runClock();
  }
  const onVisible = () => { lastTs = 0; if (!document.hidden) runClock(); };
  document.addEventListener('visibilitychange', onVisible);

  function go(s: number) {
    const from = step;
    s = Math.max(0, Math.min(LAST, s));
    step = s;
    safe = false;
    elapsed = 0;
    stepStart = performance.now();
    duration = durationFor(step);
    const cls: Record<string, boolean> = {
      'tour-on': true,
      't-grid': step >= 2,
      't-size': step >= 5,
      't-ring': step >= 7,
      't-click': step === 6,
      't-all': step === LAST,
    };
    for (const [c, on] of Object.entries(cls)) t.classList.toggle(c, on);
    html.classList.add('touring');
    if (step === 3 && from !== 3) seq = true;
    if (step === 5) buildRows();
    else if (step === 6) setRows(5);

    applyBar();
    count.textContent = `Step ${step} of ${LAST}`;

    api.pin(step >= 7 ? api.dotId : null);
    if (step === LAST) { api.select(api.dotId); waitPanel(); } else api.clear();
    sizeBar();
    api.render();
    settle();
    if (step !== LAST) fadeIn();
    runClock();
    if (from === step) return;
    // Keyboard focus: the start button, the panel's "Watch the story", or the
    // bar (Pause, unless a bar button already has it).
    if (step === 0) $<HTMLButtonElement>('.tour-start').focus({ preventScroll: true });
    else if (step === LAST) (document.querySelector('#panel .panel-play') as HTMLElement | null)?.focus({ preventScroll: true });
    else if (!bar.contains(document.activeElement)) playBtn.focus({ preventScroll: true });
  }

  /** Back and Next: one step, and the tour pauses. */
  function manual(s: number) {
    playing = false;
    paintPlay();
    go(s);
  }

  function end() {
    remember(dont.checked);
    ui.remove();
    for (const c of ['tour-on', 't-grid', 't-size', 't-ring', 't-click', 't-all']) t.classList.remove(c);
    html.classList.remove('touring');
    html.style.removeProperty('--tour-h');
    cancelAnimationFrame(settleRaf);
    cancelAnimationFrame(waitRaf);
    cancelAnimationFrame(clockRaf);
    playing = false;
    window.clearTimeout(seqTimer);
    rowTimers.forEach((id) => window.clearTimeout(id));
    const svg = api.svg();
    svg.querySelectorAll('.tour-pulse, .tour-marker').forEach((c) => c.remove());
    svg.querySelectorAll<SVGAElement>('a.dot').forEach((d) => { d.classList.remove('tour-focus', 'tour-show'); d.style.transitionDelay = ''; });
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('visibilitychange', onVisible);
    t.removeEventListener('change', onFilter);
    api.setHook(null);
    api.pin(null);
    api.render();
  }

  back.addEventListener('click', () => manual(step - 1));
  next.addEventListener('click', () => manual(step + 1));
  playBtn.addEventListener('click', () => setPlaying(!playing));
  // "Skip tour" and "Skip to the tracker" store the choice and end the tour.
  $<HTMLButtonElement>('.tour-skip').addEventListener('click', end);
  $<HTMLButtonElement>('.tour-leave').addEventListener('click', end);
  $<HTMLButtonElement>('.tour-start').addEventListener('click', () => { playing = true; paintPlay(); go(1); });

  // Clicks on the page. Step 6: the dot moves on. The last step: "Watch the
  // story", the ×, another dot, a story label or a company button ends the tour
  // and does its own job. Anything else on the tracker does nothing until then.
  const stop = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
  const onClick = (e: MouseEvent) => {
    const el = e.target as Element;
    if (!el?.closest || ui.contains(el)) return;
    if (step === LAST) {
      if (el.closest('#panel .panel-play, #panel .panel-close, a.dot, a.callout, .cbtn') || (el.closest('.chart-svg') && !el.closest('a'))) end();
      return;
    }
    if (step === 6 && el.closest(`a.dot[data-id="${CSS.escape(api.dotId)}"]`)) { stop(e); go(7); return; }
    // With the safety net up, nothing is blocked.
    if (safe) return;
    if (el.closest('.tracker, .site-header')) stop(e);
  };
  document.addEventListener('click', onClick, true);
  const onFilter = (e: Event) => { if (step === LAST && (e.target as Element).closest?.('select')) end(); };
  t.addEventListener('change', onFilter);
  // Space pauses and plays; the arrow keys move one step and pause; Escape ends the tour.
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); end(); return; }
    if (step < 1 || e.metaKey || e.ctrlKey || e.altKey) return;
    const tgt = e.target as Element | null;
    const onControl = !!tgt?.closest?.('button, a, input, select, textarea, label, summary');
    if (e.key === ' ' && !onControl) {
      if (step === LAST) return;
      e.preventDefault();
      setPlaying(!playing);
    } else if (e.key === 'ArrowRight' && step < LAST) {
      e.preventDefault();
      manual(step + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      manual(step - 1);
    }
  };
  document.addEventListener('keydown', onKey);
  const onResize = () => { sizeBar(); paint(); };
  window.addEventListener('resize', onResize);

  paintPlay();
  api.setHook(paint);
  go(api.start);
}
