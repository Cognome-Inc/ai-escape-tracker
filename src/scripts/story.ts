// The story player: the engine every story shares.
//
// One continuous stage: a single SVG scene persists across frames. Each frame
// is a camera move (the viewBox) plus eased changes to objects that carry over
// (agent dots and the stage's own objects). Nothing is redrawn between frames.
// With "reduce motion" on, frames cross-fade and show their end state.
//
// The engine owns the page around the stage, the agent dots, the camera, the
// copy, quiet frames, the step controls, the sources, "Next escape", the top
// line, autoplay and the player controls. A scene set (src/scripts/story/*.ts) draws one stage and says
// where the dots sit in each frame. `story.stage` picks the scene set.
//
// All copy comes from the incident's story data.

import { easeCubicInOut, easeCubicOut, interpolate, select } from 'd3';
import 'd3-transition';
import type { Agents, Frame, SceneCtx, SceneSet, Src, State, Tr } from './story/types';
import { MOVE, escapeHtml } from './story/util';
import { buildLibrary } from './story/library';
import { buildFilmSet } from './story/film-set';
import { buildPracticeRoom } from './story/practice-room';
import { buildExam } from './story/exam';
import { buildTestHost } from './story/test-host';

export interface StoryInput {
  id: string;
  title: string;
  sources: Src[];
  story: { stage?: string; callout?: string; frames: Frame[] };
  /**
   * A linked dot's own opening line. It plays as an intro frame before frame 1,
   * with "Skip intro".
   */
  intro: string | null;
  /** The chart color of the story's company. */
  color: string;
  /** The story's company, for the top line. */
  company: string;
  /** Where the chosen dot sits on screen, so frame 1 can start from it. */
  origin: { x: number; y: number; r: number; color: string } | null;
}

const STAGES: Record<string, (ctx: SceneCtx) => SceneSet> = {
  library: buildLibrary,
  'film-set': buildFilmSet,
  'practice-room': buildPracticeRoom,
  exam: buildExam,
  'test-host': buildTestHost,
};

/** Words-only frames: the stage fades and the copy takes the room. "intro" is the engine's own intro frame. */
const QUIET_SCENES = ['irony', 'foil', 'taken', 'noticed', 'response', 'intro'];
/** Headlines longer than this many characters get a smaller size on quiet frames. */
const LONG_HEADLINE = 80;

/** Autoplay: each frame (or step) shows for 2 s plus its words at 2.5 words a second. */
const words = (s?: string) => (s ?? '').trim().split(/\s+/).filter(Boolean).length;
const readMs = (n: number) => (2 + n / 2.5) * 1000;

const ICON = {
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

export interface StoryHandle {
  /** "Close story". */
  close: () => void;
  /** The same exit as "Next escape". */
  toChart: () => void;
}

export function startStory(root: HTMLElement, input: StoryInput, opts: {
  /** Open at this frame (1-based), skipping any intro. For review screenshots. */
  frame?: number;
  step?: number;
  reduce: boolean;
  /** "Close story": back to the chart with the story's dot selected. */
  onClose: () => void;
  /**
   * "Next escape" on the last frame: back to the chart so the reader picks the
   * next escape. Called with "under" while the story still covers the chart,
   * so the chart can reset out of sight, then with "shown" once the story has
   * faded away, so focus can move to the chart.
   */
  onChart: (phase: 'under' | 'shown') => void;
  /** The last frame's time ran out. The story stays on the last frame. */
  onEnd?: () => void;
}): StoryHandle {
  const real = input.story.frames;
  const RM = opts.reduce;
  // A linked dot's intro plays as its own quiet frame before frame 1.
  const hasIntro = !!input.intro && !opts.frame;
  const introFrame: Frame = { scene: 'intro', headline: input.intro ?? '', sources: [] };
  const frames: Frame[] = hasIntro ? [introFrame, ...real] : real;
  const off = hasIntro ? 1 : 0;
  // Sources are cited sentence by sentence in the data file. The page shows
  // no footnote numbers; the full list sits behind "Sources" on the last frame.
  const paras = (text: string) => text.split('\n').map((t) => `<p class="frame-body">${escapeHtml(t)}</p>`).join('');
  let index = Math.max(0, Math.min(frames.length - 1, (opts.frame ?? 1) - 1 + off));
  if (hasIntro) index = 0;
  let beatToken = 0;
  // The story element is reused for every story: its listeners end with this one.
  const life = new AbortController();
  const signal = life.signal;
  const storyName = input.story.callout ?? input.title;

  root.innerHTML = `
    <div class="story-bar">
      <p class="story-top"><span class="st-name">${escapeHtml(storyName)}</span><span class="st-sep" aria-hidden="true"> · </span><span class="st-company">${escapeHtml(input.company)}</span><span class="st-sep" aria-hidden="true"> · </span><span class="st-count"></span></p>
      <button type="button" class="story-close">Close story</button>
      <div class="story-progress" aria-hidden="true"><i></i></div>
    </div>
    <div class="story-body">
      <div class="story-copy" aria-live="polite"></div>
      <div class="story-stage">
        <svg class="story-svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Story illustration"></svg>
        <p class="stage-date" aria-hidden="true"></p>
        <p class="stage-caption-room" aria-hidden="true"></p>
        <p class="stage-caption"></p>
        <div class="stage-controls" hidden></div>
      </div>
    </div>
    <div class="story-ctrl" role="group" aria-label="Story controls">
      <button type="button" class="sc-btn sc-back" aria-label="Back one frame">${ICON.back}<span>Back</span></button>
      <button type="button" class="sc-btn sc-play"></button>
      <button type="button" class="sc-btn sc-next" aria-label="Next frame">${ICON.next}<span>Next</span></button>
    </div>`;
  const copy = root.querySelector('.story-copy') as HTMLElement;
  const stageEl = root.querySelector('.story-stage') as HTMLElement;
  const caption = root.querySelector('.stage-caption') as HTMLElement;
  const capRoom = root.querySelector('.stage-caption-room') as HTMLElement;
  const dateEl = root.querySelector('.stage-date') as HTMLElement;
  const controls = root.querySelector('.stage-controls') as HTMLElement;
  const ctrl = root.querySelector('.story-ctrl') as HTMLElement;
  const backBtn = root.querySelector('.sc-back') as HTMLButtonElement;
  const playBtn = root.querySelector('.sc-play') as HTMLButtonElement;
  const nextBtn = root.querySelector('.sc-next') as HTMLButtonElement;
  const count = root.querySelector('.st-count') as HTMLElement;
  const bar = root.querySelector('.story-progress i') as HTMLElement;
  const svg = select(root.querySelector('.story-svg') as SVGSVGElement);
  root.hidden = false;
  document.documentElement.classList.add('story-open');
  const portrait = stageEl.clientWidth / Math.max(1, stageEl.clientHeight) < 0.95;
  svg.classed('portrait', portrait);
  root.dataset.stage = input.story.stage ?? 'library';

  // ---------- build the stage once ----------

  const gScene = svg.append('g').attr('class', 's-scene');
  const gAgents = svg.append('g').attr('class', 's-agents');
  const gTravel = svg.append('g').attr('class', 's-travel');
  let agents: Agents;
  const build = STAGES[input.story.stage ?? 'library'] ?? buildLibrary;
  const S = build({ svg, scene: gScene, travel: gTravel, frames: real, portrait, reduce: RM, color: input.color, agents: () => agents });
  const firstState = S.states[frames[0].scene] ?? S.quiet;
  svg.attr('viewBox', firstState.camera.join(' '));

  // Agents: the cast of dots that persists through the story.
  agents = gAgents.selectAll('circle').data(Array.from({ length: S.cast }, (_, i) => i)).join('circle')
    .attr('r', 0).attr('fill', '#111111').attr('stroke', '#fff').attr('stroke-width', 1)
    .attr('cx', S.center.x).attr('cy', S.center.y) as unknown as Agents;

  /** Screen boxes of the shapes a reader can see: painted, not hidden, not faded out. */
  function visibleShapes(): DOMRect[] {
    const el = svg.node() as SVGSVGElement;
    const out: DOMRect[] = [];
    const painted = (v: string) => v !== 'none' && v !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(v) && v !== 'rgb(255, 255, 255)';
    el.querySelectorAll('circle, ellipse, rect, path, line, polyline, polygon, text, image').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width < 0.5 && r.height < 0.5) return;
      let o = 1;
      for (let a: Element | null = n; a && a !== el; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        o *= Number(cs.opacity);
        if (o < 0.05) return;
      }
      const cs = getComputedStyle(n);
      if (!painted(cs.fill) && !(painted(cs.stroke) && parseFloat(cs.strokeWidth) > 0)) return;
      out.push(r);
    });
    return out;
  }

  // The caption sits directly under the drawing, centered on it. Once the
  // camera arrives, the engine measures what is visible on the stage and puts
  // the caption just below it, then fades it in. A hidden copy of the caption
  // in the stage's flow keeps room for it at the bottom.
  function drawingBox() {
    const sb = (svg.node() as SVGSVGElement).getBoundingClientRect();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of visibleShapes()) {
      if (r.right < sb.left || r.left > sb.right || r.bottom < sb.top || r.top > sb.bottom) continue;
      x0 = Math.min(x0, Math.max(r.left, sb.left)); x1 = Math.max(x1, Math.min(r.right, sb.right));
      y0 = Math.min(y0, Math.max(r.top, sb.top)); y1 = Math.max(y1, Math.min(r.bottom, sb.bottom));
    }
    return x1 > x0 ? { x0, y0, x1, y1 } : null;
  }
  function placeCaption() {
    if (!caption.textContent) return;
    const box = drawingBox();
    const st = stageEl.getBoundingClientRect();
    const w = Math.min(caption.offsetWidth, st.width);
    const cx = box ? (box.x0 + box.x1) / 2 - st.left : st.width / 2;
    const top = box ? box.y1 - st.top + 14 : capRoom.offsetTop;
    caption.style.left = `${Math.round(Math.max(w / 2, Math.min(st.width - w / 2, cx)))}px`;
    caption.style.top = `${Math.round(Math.min(top, st.height - caption.offsetHeight - 4))}px`;
    caption.classList.add('on');
  }

  // A scene's camera is drawn for a typical window. In a short window the
  // stage's top edge can cut a heading or label that sits just above the
  // camera, right under the top line. Once the camera arrives, the engine
  // checks the top edge: a label or shape that the edge cuts, or that comes
  // closer than EDGE px, pulls the camera back just enough to show it whole.
  // Tall shapes that run past the edge on purpose (a street, a wall) and
  // anything far past it stay as drawn. The other edges are left alone.
  // The fitted camera is kept per frame until the window changes size.
  const EDGE = 10;
  const fits = new Map<State, number[]>();
  let curState: State | null = null;
  function fitCamera(animate: boolean, done: () => void) {
    const el = svg.node() as SVGSVGElement;
    const sb = el.getBoundingClientRect();
    const ctm = el.getScreenCTM();
    if (!curState || !ctm || root.classList.contains('quiet') || sb.width < 10 || sb.height < 10) { done(); return; }
    const maxY = sb.height * 0.15;
    let y0 = sb.top;
    for (const r of visibleShapes()) {
      if (r.right <= sb.left || r.left >= sb.right || r.bottom <= sb.top || r.top >= sb.bottom) continue;
      if (r.height > sb.height * 0.25) continue;
      if (r.top < sb.top + EDGE && sb.top + EDGE - r.top <= maxY) y0 = Math.min(y0, r.top - EDGE);
    }
    if (y0 === sb.top) { done(); return; }
    const x0 = sb.left, x1 = sb.right, y1 = sb.bottom;
    const inv = ctm.inverse();
    const a = new DOMPoint(x0, y0).matrixTransform(inv);
    const b = new DOMPoint(x1, y1).matrixTransform(inv);
    const to = [a.x, a.y, b.x - a.x, b.y - a.y];
    fits.set(curState, to);
    const from = (svg.attr('viewBox') || '').split(' ').map(Number);
    if (animate && !RM && from.length === 4) {
      svg.transition().duration(300).ease(easeCubicInOut).attrTween('viewBox', () => {
        const f = interpolate(from, to);
        return (t: number) => f(t).join(' ');
      }).on('end', done);
    } else { svg.attr('viewBox', to.join(' ')); done(); }
  }
  /** After the camera arrives: fit it, then place the caption. */
  function settle(animate = true) {
    fitCamera(animate, placeCaption);
  }
  let capTimer = 0;
  const onResize = () => {
    window.clearTimeout(capTimer);
    capTimer = window.setTimeout(() => {
      fits.clear();
      if (curState) { svg.interrupt(); svg.attr('viewBox', curState.camera.join(' ')); }
      settle(false);
    }, 120);
  };
  window.addEventListener('resize', onResize, { signal });

  function applyState(st: State, animate: boolean) {
    const tr: Tr = (sel: any, ms = MOVE) => (animate && !RM ? sel.transition().duration(ms).ease(easeCubicInOut) : sel);
    const from = (svg.attr('viewBox') || '').split(' ').map(Number);
    curState = st;
    const cam = fits.get(st) ?? st.camera;
    if (animate && !RM && from.length === 4) {
      svg.transition().duration(MOVE).ease(easeCubicInOut).attrTween('viewBox', () => {
        const f = interpolate(from, cam);
        return (t: number) => f(t).join(' ');
      });
    } else svg.attr('viewBox', cam.join(' '));
    for (const [k, g] of Object.entries(S.layers)) tr(g, 700).attr('opacity', st.show[k] ?? 0);
    S.apply?.(st, tr);
    tr(agents).attr('cx', (i: number) => st.agent(i).x).attr('cy', (i: number) => st.agent(i).y)
      .attr('r', (i: number) => st.agent(i).r).attr('fill', (i: number) => st.agent(i).fill).attr('opacity', (i: number) => st.agent(i).opacity);
  }

  // ---------- autoplay ----------
  //
  // One clock per frame. A frame with steps splits its time between the steps,
  // and the clock picks the step. Pause stops the clock; Back and Next move one
  // frame and stay paused. On the last frame the clock stops and the story stays.

  let playing = !RM;
  let ended = false;
  let elapsed = 0;
  let duration = 1;
  let raf = 0;
  let lastTs = 0;
  /** Start time of each step on a frame with steps. */
  let stepStarts: number[] | null = null;
  let curStep = -1;
  let stepGo: ((k: number, animate: boolean) => void) | null = null;
  let firstShow = true;

  function timeFrame(f: Frame) {
    stepStarts = null;
    if (S.stepScene && f.scene === S.stepScene && f.steps?.length) {
      let t = 0;
      stepStarts = f.steps.map((st, k) => { const at = t; t += readMs(words(st.text) + (k === 0 ? words(f.headline) : 0)); return at; });
      return t;
    }
    return readMs(words(f.headline) + words(f.text) + words(f.caption));
  }
  const stepAt = (ms: number) => {
    if (!stepStarts) return -1;
    let k = 0;
    for (let j = 0; j < stepStarts.length; j++) if (ms >= stepStarts[j]) k = j;
    return k;
  };
  const paintBar = () => { bar.style.width = `${Math.min(100, (elapsed / duration) * 100)}%`; };

  function tick(ts: number) {
    if (!playing) return;
    const dt = lastTs ? Math.min(250, ts - lastTs) : 0;
    lastTs = ts;
    elapsed = Math.min(duration, elapsed + dt);
    paintBar();
    if (stepStarts && stepGo) {
      const k = stepAt(elapsed);
      if (k !== curStep) stepGo(k, true);
    }
    if (elapsed >= duration) {
      if (index < frames.length - 1) { show(index + 1); return; }
      ended = true;
      setPlaying(false);
      // Outside the frame callback: the end hook may start the exit fade.
      if (opts.onEnd) window.setTimeout(opts.onEnd, 0);
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function paintButtons() {
    ctrl.classList.toggle('playing', playing);
    playBtn.innerHTML = `${playing ? ICON.pause : ICON.play}<span>${playing ? 'Pause' : 'Play'}</span>`;
    playBtn.setAttribute('aria-label', playing ? 'Pause story' : 'Play story');
    backBtn.disabled = index === 0;
    nextBtn.disabled = index === frames.length - 1;
  }

  function setPlaying(on: boolean) {
    cancelAnimationFrame(raf);
    lastTs = 0;
    playing = on;
    if (on && ended && index === frames.length - 1) {
      // Play after the end starts the story again.
      ended = false;
      paintButtons();
      show(0);
      return;
    }
    paintButtons();
    if (on) raf = requestAnimationFrame(tick);
  }
  const toggle = () => setPlaying(!playing);
  const step = (dir: number) => {
    const to = index + dir;
    if (to < 0 || to >= frames.length) return;
    setPlaying(false);
    show(to);
  };

  // ---------- frames ----------

  function renderCopy(f: Frame, stepText?: { text: string; sources: string[] }) {
    const body = stepText ?? (f.text ? { text: f.text, sources: f.sources } : null);
    const last = f === frames[frames.length - 1];
    copy.innerHTML = `
      ${f.label ? `<p class="frame-kicker">${escapeHtml(f.label)}</p>` : ''}
      <h2 class="frame-head${f.scene === 'irony' ? ' display' : ''}${f.headline.length > LONG_HEADLINE ? ' long' : ''}">${escapeHtml(f.headline)}</h2>
      ${body ? paras(body.text) : ''}
      ${QUIET_SCENES.includes(f.scene) && f.caption ? `<p class="frame-caption">${escapeHtml(f.caption)}</p>` : ''}
      ${f === introFrame ? '<p class="frame-actions"><button type="button" class="ctl skip-intro">Skip intro</button></p>' : ''}
      ${last ? `<p class="frame-actions"><button type="button" class="link-btn sources-btn" aria-expanded="false">Sources</button></p>
        <ol class="source-list" hidden>${input.sources.map((s) => `<li><a href="${s.url}">${escapeHtml(s.title)}</a>. ${escapeHtml(s.publisher)}.</li>`).join('')}</ol>
        <button type="button" class="btn-primary next-escape">Next escape</button>` : ''}`;
    copy.querySelector('.sources-btn')?.addEventListener('click', (e) => {
      const b = e.currentTarget as HTMLElement;
      const list = copy.querySelector('.source-list') as HTMLElement;
      list.hidden = !list.hidden;
      b.setAttribute('aria-expanded', String(!list.hidden));
    });
    copy.querySelector('.next-escape')?.addEventListener('click', toChart);
    // "Skip intro" goes straight into the main story, playing or paused as it was.
    copy.querySelector('.skip-intro')?.addEventListener('click', () => show(1));
  }

  /** The top line, the clock and the buttons for frame i. */
  function frameMeta(i: number) {
    index = Math.max(0, Math.min(frames.length - 1, i));
    const f = frames[index];
    count.textContent = f === introFrame ? 'Intro' : `${index - off + 1} of ${real.length}`;
    ended = false;
    duration = timeFrame(f);
    elapsed = 0;
    curStep = -1;
    stepGo = null;
    if (firstShow) {
      firstShow = false;
      if (stepStarts && (opts.step ?? 1) > 1) elapsed = stepStarts[Math.min(stepStarts.length - 1, (opts.step ?? 1) - 1)];
    }
    paintBar();
    paintButtons();
    cancelAnimationFrame(raf);
    lastTs = 0;
    if (playing) raf = requestAnimationFrame(tick);
    return f;
  }

  function show(i: number, animate = true) {
    beatToken++;
    svg.selectAll('*').interrupt('beat');
    gTravel.selectAll('*').remove();
    const f = frameMeta(i);
    const quiet = QUIET_SCENES.includes(f.scene);
    root.classList.toggle('quiet', quiet);
    controls.hidden = !S.stepScene || f.scene !== S.stepScene;
    dateEl.textContent = '';
    caption.textContent = f.caption ?? '';
    capRoom.textContent = f.caption ?? '';
    caption.classList.remove('on');
    window.clearTimeout(capTimer);
    capTimer = window.setTimeout(() => settle(animate), animate && !RM ? MOVE + 30 : 30);
    renderCopy(f);
    if (RM && animate) {
      // Cross-fade instead of moving.
      stageEl.style.opacity = '0';
      copy.style.opacity = '0';
      requestAnimationFrame(() => { stageEl.style.opacity = ''; copy.style.opacity = ''; });
    }
    applyState(S.states[f.scene] ?? S.quiet, animate);
    S.reset(f.scene);
    const token = beatToken;
    window.setTimeout(() => { if (token === beatToken) runBeat(f, token); }, animate && !RM ? MOVE : 0);
  }

  // One-off animations that play after the camera arrives.
  function runBeat(f: Frame, token: number) {
    const live = () => token === beatToken;
    const d = (ms: number) => (RM ? 0 : ms);
    if (S.stepScene && f.scene === S.stepScene) routeSteps(f, token);
    else S.beat(f, live, d);
  }

  // ---------- a frame with step controls ----------
  //
  // The player's clock moves through the steps. The step buttons and chips
  // pause the story and jump to a step.

  function routeSteps(f: Frame, token: number) {
    const steps = f.steps ?? [];
    controls.innerHTML = `
      <button type="button" class="ctl prev-step" aria-label="Previous step">‹</button>
      <span class="step-labels">${steps.map((s, k) => `<button type="button" class="step-chip" data-k="${k}">${escapeHtml(s.label)}</button>`).join('')}</span>
      <button type="button" class="ctl next-step" aria-label="Next step">›</button>`;
    const go = (k: number, animate: boolean) => {
      if (token !== beatToken) return;
      curStep = Math.max(0, Math.min(steps.length - 1, k));
      dateEl.textContent = steps[curStep]?.date ?? '';
      S.setStep?.(curStep, animate, steps);
      renderCopy(f, steps[curStep]);
      controls.querySelectorAll('.step-chip').forEach((b, j) => b.classList.toggle('on', j === curStep));
    };
    const jump = (k: number) => {
      setPlaying(false);
      const to = Math.max(0, Math.min(steps.length - 1, k));
      if (stepStarts) elapsed = stepStarts[to];
      paintBar();
      go(to, true);
    };
    controls.querySelector('.prev-step')!.addEventListener('click', () => jump(curStep - 1));
    controls.querySelector('.next-step')!.addEventListener('click', () => jump(curStep + 1));
    controls.querySelectorAll<HTMLElement>('.step-chip').forEach((b) => b.addEventListener('click', () => jump(Number(b.dataset.k))));
    stepGo = go;
    go(Math.max(0, stepAt(elapsed)), !RM);
  }

  // ---------- open, close, navigate ----------

  function teardown() {
    cancelAnimationFrame(raf);
    playing = false;
    root.hidden = true;
    root.innerHTML = '';
    root.classList.remove('closing', 'quiet', 'opening');
    delete root.dataset.stage;
    document.documentElement.classList.remove('story-open');
    life.abort();
  }

  let leaving = false;
  function close() {
    if (leaving) return;
    leaving = true;
    beatToken++;
    cancelAnimationFrame(raf);
    root.classList.add('closing');
    const done = () => { teardown(); opts.onClose(); };
    if (RM) done(); else window.setTimeout(done, 300);
  }

  // "Next escape": every story ends the same way. The chart resets under the
  // story, then the story cross-fades away to reveal it. The fade uses the Web
  // Animations API so it also runs with reduce motion on, where CSS
  // transitions are switched off. A fade is not movement.
  function toChart() {
    if (leaving) return;
    leaving = true;
    beatToken++;
    cancelAnimationFrame(raf);
    life.abort();
    opts.onChart('under');
    let gone = false;
    const finish = () => { if (gone) return; gone = true; teardown(); root.style.opacity = ''; opts.onChart('shown'); };
    if (typeof root.animate !== 'function') { finish(); return; }
    const fade = root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease', fill: 'forwards' });
    const done = () => { root.style.opacity = '0'; fade.cancel(); finish(); };
    fade.onfinish = done;
    // A backstop in case the browser never reports the end of the fade.
    window.setTimeout(done, 600);
  }

  backBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  playBtn.addEventListener('click', toggle);
  root.querySelector('.story-close')!.addEventListener('click', close);

  // A tap or click anywhere on the story pauses or plays it. Buttons, links,
  // the step controls and the source list keep their own jobs.
  let swipedAt = 0;
  // Check the whole event path, not the target: a button may replace its own
  // icon on click, which detaches the target before the click reaches here.
  const KEEP = 'button, a, input, select, label, .source-list, .stage-controls';
  root.addEventListener('click', (e) => {
    if (e.composedPath().some((n) => n instanceof Element && n.matches(KEEP))) return;
    if (Date.now() - swipedAt < 400) return;
    toggle();
  }, { signal });

  function onKey(e: KeyboardEvent) {
    const t = e.target as HTMLElement;
    if (t.closest('input, select, textarea')) return;
    if (e.key === ' ' || e.key === 'Spacebar') {
      // A focused button already answers Space with a click.
      if (t.closest('button, a')) return;
      e.preventDefault();
      toggle();
    } else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); step(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === 'Escape') close();
  }
  window.addEventListener('keydown', onKey, { signal });

  // Swiping moves one frame at a time, and pauses. Scrolling does nothing.
  let ty = 0, tx = 0;
  root.addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; tx = e.touches[0].clientX; }, { passive: true, signal });
  root.addEventListener('touchend', (e) => {
    if ((e.target as HTMLElement).closest('button, a, .stage-controls, .story-ctrl')) return;
    const dy = ty - e.changedTouches[0].clientY, dx = tx - e.changedTouches[0].clientX;
    const dd = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(dd) < 50) return;
    swipedAt = Date.now();
    step(dd > 0 ? 1 : -1);
  }, { signal });

  const handle: StoryHandle = { close, toChart };

  // Frame 1 starts from the dot on the chart: it moves smoothly to the stage and splits.
  if (index === 0 && !hasIntro && input.origin && !RM) {
    root.classList.add('opening');
    const ctm = (svg.node() as SVGSVGElement).getScreenCTM();
    if (ctm) {
      const C = S.center;
      const inv = ctm.inverse();
      const pt = new DOMPoint(input.origin.x, input.origin.y).matrixTransform(inv);
      const r = input.origin.r / ctm.a;
      agents.attr('cx', pt.x).attr('cy', pt.y).attr('r', (i: number) => (i === 0 ? r : 0)).attr('fill', input.origin.color);
      const big = svg.append('circle').attr('cx', pt.x).attr('cy', pt.y).attr('r', r).attr('fill', input.origin.color);
      big.transition().duration(900).ease(easeCubicInOut).attr('cx', C.x).attr('cy', C.y).attr('r', 34)
        .transition().duration(300).attr('r', 0).remove();
      agents.attr('cx', C.x).attr('cy', C.y).attr('r', 0);
      window.setTimeout(() => root.classList.remove('opening'), 60);
      frameMeta(0);
      renderCopy(frames[0]);
      caption.textContent = frames[0].caption ?? '';
      capRoom.textContent = frames[0].caption ?? '';
      curState = firstState;
      capTimer = window.setTimeout(() => settle(), 1050 + MOVE + S.cast * 20 + 30);
      S.reset(frames[0].scene);
      for (const [k, g] of Object.entries(S.layers)) g.attr('opacity', firstState.show[k] ?? 0);
      S.apply?.(firstState, (sel: any) => sel);
      window.setTimeout(() => {
        const a = (i: number) => firstState.agent(i);
        agents.attr('fill', (i: number) => a(i).fill).transition().duration(MOVE).ease(easeCubicOut).delay((i: number) => i * 20)
          .attr('cx', (i: number) => a(i).x).attr('cy', (i: number) => a(i).y).attr('r', (i: number) => a(i).r).attr('opacity', (i: number) => a(i).opacity);
        const token = beatToken;
        window.setTimeout(() => { if (token === beatToken) runBeat(frames[0], token); }, MOVE + S.cast * 20);
      }, 1050);
      playBtn.focus({ preventScroll: true });
      return handle;
    }
  }
  show(index, false);
  playBtn.focus({ preventScroll: true });
  return handle;
}
