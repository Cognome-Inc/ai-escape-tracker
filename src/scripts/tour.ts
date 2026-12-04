// The first-visit walkthrough: 15 steps that build the chart up from the
// counter. The same steps run on wide screens and phones, with the real Hugging
// Face dot in its real position and size. home.ts decides when it runs.
//
// Each step's text sits in a callout next to the part it describes, with an
// arrow pointing at it. A light gray wash dims the rest of the page. A bar at
// the bottom holds Back, the step count and Next. "Don't show this again" and
// "Skip tour" sit at the top right on every step.
//
// Steps:
//  1      welcome, centered under the counter
//  2      the counter
//  3      + gridlines and axes; a marker slides along the bottom axis
//  4      the side axis; OpenAI's dots appear one by one up to the Hugging Face dot
//  5      the Hugging Face dot
//  6-10   the size key builds out, one row a step
//  11     the key collapses; the dot pulses; clicking it moves on
//  12     + the story ring and label
//  13     the dot is selected and its panel opens; its "Watch the story" moves on.
//         After 2 seconds a Next button in the bar does the same.
//  14     the story plays; when it ends or closes, the tour continues
//  15     the full chart: "Now you try". A dot, a filter or the × ends the tour.
//
// The Cognome message stays hidden for the whole tour, "Now you try" included.
// It shows once the tour ends.
//
// The tour never leaves the page blocked. Step 14 starts only once the story
// is open. If a step cannot find the part it points at, or the story cannot
// open, the wash goes and the bar shows Back and Next.

import { REACH_LABELS, REACH_RADIUS, type Layout } from '../lib/chart';

export interface TourApi {
  /** The `.tracker` element. Step classes go here. */
  tracker: HTMLElement;
  /** The Hugging Face dot. */
  dotId: string;
  /** localStorage key for "Don't show this again". */
  storeKey: string;
  reduce: boolean;
  /** The step to open at (for review screenshots). */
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
  /** Play a dot's story. `done` runs when it ends or closes. Resolves false if the story could not open. */
  play: (id: string, done: () => void) => Promise<boolean>;
  stopStory: () => void;
  storyOpen: () => boolean;
}

const LAST = 15;
const phoneMq = window.matchMedia('(max-width: 720px), (max-height: 500px) and (orientation: landscape)');
const NS = 'http://www.w3.org/2000/svg';

type Box = { x0: number; y0: number; x1: number; y1: number };
type Hole = Box & { round: number };
type Side = 'below' | 'above' | 'right' | 'left';

function textFor(step: number): string {
  const tap = phoneMq.matches ? 'Tap' : 'Click';
  switch (step) {
    case 1: return "Welcome to the AI Escape Tracker. Here's a one-minute tour of how it works.";
    case 2: return 'It starts with how long since the last known escape.';
    case 3: return 'Across: when the escape happened.';
    case 4: return "Up: each company's escapes add up.";
    case 5: return 'Each dot is one AI escape. The bigger the dot, the further it got.';
    case 11: return `${tap} a dot to learn more about that escape.`;
    case 12: return 'Dots with an extra circle have a story you can watch.';
    case 13: return `${tap} Watch the story.`;
    case 15: return `Now you try. ${tap} any dot.`;
    default: return step >= 6 && step <= 10 ? 'The bigger the dot, the further it got.' : '';
  }
}

const rectOf = (el: Element | null, pad = 0): Box | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return null;
  return { x0: r.left - pad, y0: r.top - pad, x1: r.right + pad, y1: r.bottom + pad };
};
const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

export function startTour(api: TourApi) {
  const html = document.documentElement;
  const t = api.tracker;
  let step = 0;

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
      <button type="button" class="tc-x" aria-label="Close" hidden>×</button>
      <i class="tc-arrow" aria-hidden="true"></i>
    </div>
    <div class="tour-top">
      <label class="tour-dont"><input type="checkbox" checked /> Don't show this again</label>
      <button type="button" class="tour-skip">Skip tour</button>
    </div>
    <div class="tour-bar" role="region" aria-label="Tour">
      <button type="button" class="tour-back">Back</button>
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
  const ctext = $<HTMLElement>('.tc-text');
  const cx = $<HTMLButtonElement>('.tc-x');
  const bar = $<HTMLElement>('.tour-bar');
  const back = $<HTMLButtonElement>('.tour-back');
  const next = $<HTMLButtonElement>('.tour-next');
  const count = $<HTMLElement>('.tour-count');
  const dont = $<HTMLInputElement>('.tour-dont input');
  $<HTMLElement>('.tw-text').textContent = textFor(1);

  /** Room for the bar: the page above it shrinks, so the bar covers nothing. */
  const sizeBar = () => {
    if (step === LAST) html.style.removeProperty('--tour-h');
    else html.style.setProperty('--tour-h', `${bar.offsetHeight}px`);
  };
  const barTop = () => (bar.hidden || step === LAST ? window.innerHeight : bar.getBoundingClientRect().top);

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
   * Put the callout beside the target, on the first side that fits on screen
   * and covers none of `avoid`. The arrow points at the target's edge, at
   * (px, py) when given.
   */
  function placeCallout(target: Box, sides: Side[], avoid: Box[], px?: number, py?: number, floor?: number) {
    callout.hidden = false;
    callout.style.left = '0px';
    callout.style.top = '0px';
    const w = callout.offsetWidth, h = callout.offsetHeight;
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
    callout.className = `tour-callout s-${pick.s}`;
    callout.style.left = `${Math.round(pick.x)}px`;
    callout.style.top = `${Math.round(pick.y)}px`;
    // The arrow, along the callout's near edge, kept off its rounded corners.
    const along = pick.s === 'below' || pick.s === 'above'
      ? Math.max(22, Math.min(w - 22, ax - pick.x))
      : Math.max(22, Math.min(h - 22, ay - pick.y));
    callout.style.setProperty('--a', `${Math.round(along)}px`);
  }

  /** The size key builds out above the bottom axis, so it covers no axis labels. */
  function placeKey() {
    const l = api.layout(), p = toPage();
    if (!p) return;
    const left = l.slice ? p.x(l.slice.breakX) + 14 : p.x(l.plot.left) + 8;
    key.style.left = `${Math.round(left)}px`;
    key.style.bottom = `${Math.round(window.innerHeight - p.y(l.plot.bottom) + 10)}px`;
  }

  // ---------- each step's look, after every redraw ----------
  let seq = false;
  let seqTimer = 0;
  function paint() {
    const svg = api.svg();
    const l = api.layout();
    const p = toPage();
    const hf = dotEl(api.dotId);

    // Which dots show: OpenAI's staircase from step 4, every dot on the last step.
    const ids = new Set(step >= 4 ? stair().map((n) => n.p.id) : []);
    svg.querySelectorAll<SVGAElement>('a.dot').forEach((a) => {
      const on = ids.has(a.dataset.id ?? '');
      if (!on) { a.classList.remove('tour-show'); a.style.transitionDelay = ''; }
    });
    const shown = stair().map((n) => dotEl(n.p.id)).filter((a): a is SVGAElement => !!a);
    if (step >= 4) {
      if (seq && !api.reduce) {
        // Step 4: the dots appear one by one and stack up, ending on the Hugging Face dot.
        seq = false;
        shown.forEach((a) => a.classList.remove('tour-show'));
        void svg.getBoundingClientRect();
        shown.forEach((a, i) => { a.style.transitionDelay = `${300 + i * 260}ms`; a.classList.add('tour-show'); });
        window.clearTimeout(seqTimer);
        seqTimer = window.setTimeout(() => shown.forEach((a) => { a.style.transitionDelay = ''; }), 300 + shown.length * 260 + 500);
      } else {
        seq = false;
        shown.forEach((a) => a.classList.add('tour-show'));
      }
    }
    svg.querySelectorAll('a.dot.tour-focus').forEach((d) => { if (d !== hf) d.classList.remove('tour-focus'); });
    hf?.classList.add('tour-focus');

    // Step 11: a big pulse round the dot.
    svg.querySelectorAll('.tour-pulse').forEach((c) => c.remove());
    if (hf && step === 11) {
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

    // Step 3: a marker slides along the bottom axis, from the first month to now.
    svg.querySelectorAll('.tour-marker').forEach((c) => c.remove());
    if (step === 3) {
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
        g.animate([{ transform: at(x0), offset: 0 }, { transform: at(x0), offset: 0.1 }, { transform: at(x1), offset: 0.8 }, { transform: at(x1), offset: 1 }],
          { duration: 4200, iterations: Infinity, easing: 'ease-in-out' });
      }
    }

    // The size key: rows 1 to 5 on steps 6 to 10; it collapses on step 11.
    const rows = step >= 6 && step <= 10 ? step - 5 : 0;
    key.hidden = step < 6 || step > 11;
    key.classList.toggle('collapsed', step === 11);
    key.querySelectorAll<HTMLElement>('li').forEach((li) => {
      const r = Number(li.dataset.r);
      li.hidden = step <= 10 && r > rows;
      li.classList.toggle('on', r === rows);
    });
    if (!key.hidden) placeKey();

    // The wash, the welcome card and the callout.
    welcome.hidden = step !== 1;
    callout.hidden = true;
    cx.hidden = step !== LAST;
    ctext.textContent = textFor(step);
    if (api.storyOpen()) { safe = false; paintWash(null); applyBar(); return; }
    // The safety net: a step that cannot find its part, or a story that cannot
    // open, leaves the page as it is, with Back and Next in the bar.
    safe = !p;
    if (stuck || safe) { paintWash(null); applyBar(); return; }
    if (!p) return;
    const svgBox = svg.getBoundingClientRect();
    const base = p.y(l.plot.bottom);
    const holes: Hole[] = [];
    const H = (b: Box | null, round = 12): Hole | null => (b ? { ...b, round } : null);

    if (step === 1) {
      // Centered in the empty space under the counter.
      const sign = rectOf(document.querySelector('.sign-foot')) ?? rectOf(document.querySelector('.sign-strip'));
      const top = sign ? sign.y1 : 0, bottom = barTop();
      welcome.style.left = `${Math.round((window.innerWidth - welcome.offsetWidth) / 2)}px`;
      welcome.style.top = `${Math.round(top + (bottom - top - welcome.offsetHeight) / 2)}px`;
    } else if (step === 2) {
      const strip = rectOf(document.querySelector('.sign-strip'), 6);
      const foot = rectOf(document.querySelector('.sign-foot'), 6);
      const flip = rectOf(document.getElementById('flip'));
      const sign = strip && foot ? { x0: strip.x0, y0: strip.y0, x1: strip.x1, y1: foot.y1 } : strip;
      if (sign) {
        holes.push({ ...sign, round: 16 });
        placeCallout(sign, ['below'], [], flip ? (flip.x0 + flip.x1) / 2 + 40 : undefined);
      } else safe = true;
    } else if (step === 3) {
      const band: Hole = { x0: p.x(l.plot.left) - 14, y0: base - 14, x1: p.x(l.plot.right + 36) + 8, y1: svgBox.bottom, round: 12 };
      holes.push(band);
      placeCallout(band, ['above'], []);
    } else if (step === 4) {
      const band: Hole = { x0: svgBox.left - 2, y0: p.y(l.plot.top) - 16, x1: p.x(l.plot.left) + 6, y1: base + 12, round: 12 };
      holes.push(band);
      for (const n of stair()) holes.push(circleHole(p.x(n.x), p.y(n.y), n.r * p.k + 7));
      placeCallout(band, ['right', 'above'], holes.slice(1), undefined, undefined, base - 4);
    } else if (step === 5) {
      const d = dotHole(10);
      if (d) { holes.push(d); placeCallout(d, ['right', 'below', 'left', 'above'], [...holes, ...stairBoxes()]); } else safe = true;
    } else if (step >= 6 && step <= 10) {
      const k = rectOf(key, 4), sk = rectOf(document.querySelector('#size-key svg'), 5);
      if (sk) holes.push({ ...sk, round: 14 });
      if (k) {
        holes.push({ ...k, round: 16 });
        const lit = rectOf(key.querySelector('li.on'));
        placeCallout(k, ['right', 'above'], [...holes, ...stairBoxes()], undefined, lit ? (lit.y0 + lit.y1) / 2 : undefined, base - 4);
      } else safe = true;
    } else if (step === 11) {
      const d = dotHole(30);
      if (d) { holes.push(d); placeCallout(d, ['right', 'below', 'left', 'above'], [...holes, ...stairBoxes()]); } else safe = true;
    } else if (step === 12) {
      const d = dotHole(12);
      const lab = H(rectOf(svg.querySelector(`a.callout[data-id="${CSS.escape(api.dotId)}"] text`), 6), 10);
      if (d) holes.push(d);
      if (lab) holes.push(lab);
      if (d) placeCallout(d, ['below', 'left', 'right', 'above'], [...holes, ...stairBoxes()]); else safe = true;
    } else if (step === 13) {
      // Only once the panel is fully open and its button has stopped moving
      // (waitPanel). Until then the page stays dimmed.
      if (ready13) {
        const panel = H(rectOf(document.getElementById('panel'), 0), 0);
        const btn = rectOf(document.querySelector('#panel .panel-play'), 6);
        if (panel && btn) { holes.push(panel); placeCallout(btn, ['left', 'above', 'below'], [btn]); } else safe = true;
      }
    } else if (step === LAST) {
      // Over the middle of the chart, with a close button.
      callout.hidden = false;
      callout.className = 'tour-callout s-none';
      // The nearest spot to the middle that covers no dot and no label.
      const w = callout.offsetWidth, h = callout.offsetHeight;
      const mx = svgBox.left + svgBox.width / 2, my = svgBox.top + svgBox.height / 2 - 20;
      const busy: Box[] = l.nodes.map((n) => circleHole(p.x(n.x), p.y(n.y), n.r * p.k + 6));
      svg.querySelectorAll('a.callout text').forEach((el) => { const b = rectOf(el, 4); if (b) busy.push(b); });
      let best = { x: mx - w / 2, y: my - h / 2 }, bestD = Infinity;
      for (let dy = -svgBox.height / 2; dy <= svgBox.height / 2; dy += 10) {
        for (let dx = -svgBox.width / 2; dx <= svgBox.width / 2; dx += 10) {
          const b = { x0: mx + dx - w / 2, y0: my + dy - h / 2, x1: mx + dx + w / 2, y1: my + dy + h / 2 };
          if (b.x0 < p.x(l.plot.left) || b.x1 > svgBox.right - 8 || b.y0 < svgBox.top + 8 || b.y1 > base - 8) continue;
          const d = Math.hypot(dx, dy * 1.6);
          if (d < bestD && !busy.some((a) => overlaps(a, b))) { bestD = d; best = { x: b.x0, y: b.y0 }; }
        }
      }
      callout.style.left = `${Math.round(best.x)}px`;
      callout.style.top = `${Math.round(best.y)}px`;
    }
    if (safe) { callout.hidden = true; paintWash(null); } else paintWash(step === LAST ? null : holes);
    applyBar();
  }

  /**
   * The bar: Back, the step count and Next. Not on the welcome, the story or
   * the last step. On the panel step, Back only at first: the panel's button
   * moves on, and a Next button that does the same follows after 2 seconds.
   * The safety net always shows Back and Next.
   */
  let safe = false;
  let stuck = false;
  let backup = false;
  function applyBar() {
    const rescue = safe || stuck;
    const wasHidden = bar.hidden;
    bar.hidden = !rescue && (step === 1 || step === 14 || step === LAST);
    const nx = rescue || step !== 13 || backup;
    next.hidden = !nx;
    count.hidden = !nx;
    if (wasHidden !== bar.hidden) sizeBar();
  }

  /** Step 13: wait until the panel is fully open and its button is still for 3 frames. */
  let ready13 = false;
  let waitRaf = 0;
  function waitPanel() {
    ready13 = false;
    cancelAnimationFrame(waitRaf);
    const t0 = performance.now();
    let last = '';
    let same = 0;
    const loop = () => {
      if (step !== 13) return;
      const panel = document.getElementById('panel');
      const r = document.querySelector('#panel .panel-play')?.getBoundingClientRect();
      const moving = !panel || panel.hidden || !r || !r.width ||
        (typeof panel.getAnimations === 'function' && panel.getAnimations({ subtree: true }).some((a) => a.playState === 'running'));
      const k = r ? `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}` : '';
      same = !moving && k === last ? same + 1 : 0;
      last = k;
      if (same >= 3) { ready13 = true; paint(); return; }
      if (performance.now() - t0 > 3000) { stuck = true; paint(); return; }
      waitRaf = requestAnimationFrame(loop);
    };
    waitRaf = requestAnimationFrame(loop);
  }

  /** "Watch the story" and the step 13 Next: step 14 starts only once the story is open. */
  let opening = false;
  /** The story could not open: Next moves on to "Now you try" instead. */
  let storyFailed = false;
  async function watch() {
    if (opening) return;
    opening = true;
    const ok = await api.play(api.dotId, () => { if (step === 14) go(LAST); });
    opening = false;
    if (ok && step === 13) go(14);
    else if (ok && api.storyOpen()) api.stopStory();
    else if (!ok) { stuck = true; storyFailed = true; paint(); }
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

  let backupTimer = 0;
  function go(s: number) {
    const from = step;
    s = Math.max(1, Math.min(LAST, s));
    // The story step exists only while the story is open.
    if (s === 14 && !api.storyOpen()) {
      if (step !== 13) go(13);
      void watch();
      return;
    }
    step = s;
    safe = false;
    stuck = false;
    storyFailed = false;
    backup = false;
    window.clearTimeout(backupTimer);
    if (from === 14 && step !== 14 && api.storyOpen()) api.stopStory();
    const cls: Record<string, boolean> = {
      'tour-on': true,
      't-grid': step >= 3,
      't-size': step >= 6,
      't-ring': step >= 12,
      't-click': step === 11 || step === 13,
      't-all': step === LAST,
    };
    for (const [c, on] of Object.entries(cls)) t.classList.toggle(c, on);
    html.classList.add('touring');
    html.classList.toggle('tour-last', step === LAST);
    if (step === 4 && from !== 4) seq = true;

    applyBar();
    count.textContent = `Step ${step} of ${LAST}`;
    $<HTMLElement>('.tour-skip').hidden = false;

    api.pin(step >= 12 && step < LAST ? api.dotId : null);
    if (step === 13) {
      api.select(api.dotId);
      waitPanel();
      backupTimer = window.setTimeout(() => { if (step === 13) { backup = true; applyBar(); } }, 2000);
    } else if (step !== 14) api.clear();
    sizeBar();
    api.render();
    settle();
    if (step === 14) return;
    if (from === step) return;
    if (step === 1) $<HTMLButtonElement>('.tour-start').focus({ preventScroll: true });
    else if (step === 13) (document.querySelector('#panel .panel-play') as HTMLElement | null)?.focus({ preventScroll: true });
    else if (step === LAST) api.svg().focus({ preventScroll: true });
    else next.focus({ preventScroll: true });
  }

  function end() {
    remember(dont.checked);
    ui.remove();
    for (const c of ['tour-on', 't-grid', 't-size', 't-ring', 't-click', 't-all']) t.classList.remove(c);
    html.classList.remove('touring', 'tour-last');
    html.style.removeProperty('--tour-h');
    cancelAnimationFrame(settleRaf);
    cancelAnimationFrame(waitRaf);
    window.clearTimeout(seqTimer);
    window.clearTimeout(backupTimer);
    const svg = api.svg();
    svg.querySelectorAll('.tour-pulse, .tour-marker').forEach((c) => c.remove());
    svg.querySelectorAll<SVGAElement>('a.dot').forEach((d) => { d.classList.remove('tour-focus', 'tour-show'); d.style.transitionDelay = ''; });
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('click', onClick, true);
    t.removeEventListener('change', onFilter);
    api.setHook(null);
    api.pin(null);
    api.render();
  }

  /** "Skip tour" and "Skip to the tracker": store the choice, then "Now you try". */
  function skip() {
    remember(dont.checked);
    if (step === 14 && api.storyOpen()) api.stopStory();
    else if (step === LAST) end();
    else go(LAST);
  }

  back.addEventListener('click', () => go(step - 1));
  next.addEventListener('click', () => {
    if (step === 13 && !storyFailed) void watch();
    else go(step === 13 ? LAST : step + 1);
  });
  $<HTMLButtonElement>('.tour-skip').addEventListener('click', skip);
  $<HTMLButtonElement>('.tour-start').addEventListener('click', () => go(2));
  $<HTMLButtonElement>('.tour-leave').addEventListener('click', skip);
  cx.addEventListener('click', end);

  // Clicks on the page. The story works as it does outside the tour. Step 11:
  // the dot moves on. Step 13: the panel's "Watch the story" moves on. The last
  // step: a dot or a company button ends the tour and does its own job.
  // Anything else on the tracker does nothing until the tour ends.
  const stop = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
  const onClick = (e: MouseEvent) => {
    const el = e.target as Element;
    if (!el?.closest || ui.contains(el)) return;
    if (api.storyOpen() && el.closest('#story')) return;
    if (step === LAST) {
      if (el.closest('a.dot, a.callout, .cbtn')) end();
      return;
    }
    if (step === 11 && el.closest(`a.dot[data-id="${CSS.escape(api.dotId)}"]`)) { stop(e); go(12); return; }
    if (step === 13 && el.closest('#panel .panel-play')) { stop(e); void watch(); return; }
    // With the safety net up, nothing is blocked.
    if (safe || stuck) return;
    if (el.closest('.tracker, .site-header')) stop(e);
  };
  document.addEventListener('click', onClick, true);
  const onFilter = (e: Event) => { if (step === LAST && (e.target as Element).closest?.('select')) end(); };
  t.addEventListener('change', onFilter);
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !api.storyOpen()) { e.preventDefault(); end(); } };
  document.addEventListener('keydown', onKey);
  const onResize = () => { sizeBar(); paint(); };
  window.addEventListener('resize', onResize);

  api.setHook(paint);
  go(api.start);
}
