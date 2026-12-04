// The first-visit walkthrough: 13 steps that build the chart up from the
// counter. The same steps run on wide screens and phones, with the real Hugging
// Face dot in its real position and size. home.ts decides when it runs.
//
// Steps:
//  1      the counter strip and footnote only
//  2      + gridlines and both axes
//  3      + the Hugging Face dot only
//  4-8    the size key builds out in place, one row a step
//  9      the key collapses; the dot pulses
//  10     + the story ring and label
//  11     the dot is selected and its panel opens
//  12     the story plays; when it ends, the tour continues
//  13     the full chart

import { REACH_LABELS, REACH_RADIUS } from '../lib/chart';

export interface TourApi {
  /** The `.tracker` element. Step classes go here. */
  tracker: HTMLElement;
  /** The Hugging Face dot. */
  dotId: string;
  /** localStorage key for "Don't show this again". */
  storeKey: string;
  reduce: boolean;
  upright: () => boolean;
  /** The step to open at (for review screenshots). */
  start: number;
  /** Run after every chart redraw. */
  setHook: (fn: (() => void) | null) => void;
  render: () => void;
  dot: () => SVGAElement | null;
  /** Show only this story label, or resume the label cycle with null. */
  pin: (id: string | null) => void;
  select: (id: string) => void;
  clear: () => void;
  /** Play a dot's story. `done` runs when it ends, closes or reaches "Next escape". */
  play: (id: string, done: () => void) => void;
  stopStory: () => void;
  storyOpen: () => boolean;
}

const LAST = 13;
const phoneMq = window.matchMedia('(max-width: 720px), (max-height: 500px) and (orientation: landscape)');

function textFor(step: number): string {
  const phone = phoneMq.matches;
  const tap = phone ? 'Tap' : 'Click';
  if (step === 1) return 'It starts with how long since the last known escape.';
  if (step === 2) {
    return phone
      ? 'Across: when it happened. Up: how many escapes each company has had.'
      : 'Across: when the escape happened. Up: how many escapes each company has had so far.';
  }
  if (step === 3) return 'Each dot is one AI escape. The bigger the dot, the further it got.';
  if (step <= 8) return 'The bigger the dot, the further it got.';
  if (step === 9) return `${tap} a dot to learn more about that escape.`;
  if (step === 10) return 'Dots with an extra circle have a story you can watch.';
  if (step === 11) return 'This one is the swarm that hit Hugging Face.';
  if (step === 12) return '';
  return `Now you try. ${tap} any dot.`;
}

export function startTour(api: TourApi) {
  const html = document.documentElement;
  const t = api.tracker;
  let step = 0;

  // "Don't show this again": checked, and stored, from the start. Every read
  // and write is guarded: storage can fail.
  const remember = (on: boolean) => {
    try {
      if (on) window.localStorage.setItem(api.storeKey, 'off');
      else window.localStorage.removeItem(api.storeKey);
    } catch { /* The tour simply shows again next time. */ }
  };
  remember(true);

  const keyRows = [1, 2, 3, 4, 5].map((r) => {
    const rad = REACH_RADIUS[r];
    return `<li data-r="${r}"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="${rad}" fill="#6B6B66"/></svg><span>${REACH_LABELS[r]}</span></li>`;
  }).join('');
  const ui = document.createElement('div');
  ui.className = 'tour-ui';
  ui.innerHTML = `
    <button type="button" class="tour-skip">Skip tour</button>
    <div class="tour-dock" role="region" aria-label="How to read the tracker">
      <div class="tour-copy">
        <p class="tour-text" aria-live="polite"></p>
        <label class="tour-dont"><input type="checkbox" checked /> Don't show this again</label>
      </div>
      <div class="tour-btns">
        <button type="button" class="tour-back">Back</button>
        <button type="button" class="tour-next">Next</button>
      </div>
    </div>
    <div class="tour-key" aria-hidden="true"><ol>${keyRows}</ol></div>`;
  document.body.append(ui);
  const dock = ui.querySelector('.tour-dock') as HTMLElement;
  const text = ui.querySelector('.tour-text') as HTMLElement;
  const back = ui.querySelector('.tour-back') as HTMLButtonElement;
  const next = ui.querySelector('.tour-next') as HTMLButtonElement;
  const skip = ui.querySelector('.tour-skip') as HTMLButtonElement;
  const key = ui.querySelector('.tour-key') as HTMLElement;
  (ui.querySelector('.tour-dont input') as HTMLInputElement).addEventListener('change', (e) => remember((e.target as HTMLInputElement).checked));

  /** Room for the dock: the page above it shrinks, so the dock covers nothing. */
  const sizeDock = () => { html.style.setProperty('--tour-h', `${dock.offsetHeight}px`); };

  /** The size key builds out from where the size key sits: up from its left end, or its right end when it sits on the right. */
  function placeKey() {
    const sk = document.querySelector('#size-key svg') as SVGElement | null;
    if (!sk) return;
    const r = sk.getBoundingClientRect();
    const right = r.left + r.width / 2 > window.innerWidth / 2;
    key.classList.toggle('from-right', right);
    key.style.bottom = `${Math.round(window.innerHeight - r.top + 6)}px`;
    key.style.left = right ? '' : `${Math.round(r.left - 8)}px`;
    key.style.right = right ? `${Math.round(window.innerWidth - r.right - 8)}px` : '';
  }

  /** Mark the tour's dot, and pulse it on step 9. Runs after every redraw. */
  function decorate() {
    const a = api.dot();
    document.querySelectorAll('a.dot.tour-focus').forEach((d) => { if (d !== a) d.classList.remove('tour-focus'); });
    document.querySelectorAll('.tour-pulse').forEach((c) => c.remove());
    if (!a) return;
    a.classList.add('tour-focus');
    if (step === 9) {
      const m = a.querySelector('circle.mark') as SVGCircleElement;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('class', 'tour-pulse');
      c.setAttribute('cx', m.getAttribute('cx') ?? '0');
      c.setAttribute('cy', m.getAttribute('cy') ?? '0');
      c.setAttribute('r', String(Number(m.getAttribute('r')) + 7));
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', m.getAttribute('fill') ?? '#111');
      a.insertBefore(c, a.firstChild);
    }
    placeKey();
  }

  function go(s: number) {
    const from = step;
    step = Math.max(1, Math.min(LAST, s));
    if (from === 12 && step !== 12 && api.storyOpen()) api.stopStory();
    const cls: Record<string, boolean> = {
      'tour-on': true,
      't-grid': step >= 2,
      't-dot': step >= 3,
      't-size': step >= 4,
      't-ring': step >= 10,
      't-story': step === 12,
      't-all': step === LAST,
    };
    for (const [c, on] of Object.entries(cls)) t.classList.toggle(c, on);
    html.classList.add('touring');
    text.textContent = textFor(step);
    back.disabled = step === 1;
    next.textContent = step === 11 ? 'Watch the story' : step === LAST ? 'Done' : 'Next';
    skip.hidden = step === LAST;

    // The size key: rows 1 to 5 on steps 4 to 8; collapsed from step 9.
    const rows = step >= 4 && step <= 8 ? step - 3 : 0;
    key.hidden = step < 4 || step >= 12;
    key.classList.toggle('collapsed', step >= 9);
    key.querySelectorAll<HTMLElement>('li').forEach((li) => {
      const r = Number(li.dataset.r);
      li.hidden = step <= 8 && r > rows;
      li.classList.toggle('on', r === rows);
    });

    api.pin(step >= 10 && step < LAST ? api.dotId : null);
    if (step === 11) api.select(api.dotId);
    else if (step !== 12) api.clear();
    sizeDock();
    api.render();
    if (step === 12) {
      if (!api.storyOpen()) api.play(api.dotId, () => { if (step === 12) go(LAST); });
      return;
    }
    if (from !== step) next.focus({ preventScroll: true });
  }

  function end() {
    ui.remove();
    for (const c of ['tour-on', 't-grid', 't-dot', 't-size', 't-ring', 't-story', 't-all']) t.classList.remove(c);
    html.classList.remove('touring');
    html.style.removeProperty('--tour-h');
    document.querySelectorAll('.tour-pulse').forEach((c) => c.remove());
    document.querySelectorAll('a.dot.tour-focus').forEach((d) => d.classList.remove('tour-focus'));
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKey);
    t.removeEventListener('click', onChartClick, true);
    api.setHook(null);
    api.pin(null);
    api.render();
  }

  back.addEventListener('click', () => go(step === LAST ? 11 : step - 1));
  next.addEventListener('click', () => (step === LAST ? end() : go(step + 1)));
  skip.addEventListener('click', () => { if (step === 12 && api.storyOpen()) api.stopStory(); else go(LAST); });
  // On the last step, a click on a dot ends the tour and selects the dot.
  const onChartClick = (e: Event) => {
    if (step === LAST && (e.target as Element).closest?.('a.dot, a.callout')) end();
  };
  t.addEventListener('click', onChartClick, true);
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !api.storyOpen()) end(); };
  document.addEventListener('keydown', onKey);
  const onResize = () => { sizeDock(); placeKey(); };
  window.addEventListener('resize', onResize);

  api.setHook(decorate);
  go(api.start);
}
