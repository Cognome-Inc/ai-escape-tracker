// The story player: the engine every story shares.
//
// One continuous stage: a single SVG scene persists across frames. Each frame
// is a camera move (the viewBox) plus eased changes to objects that carry over
// (agent dots and the stage's own objects). Nothing is redrawn between frames.
// With "reduce motion" on, frames cross-fade and show their end state.
//
// The engine owns the page around the stage, the agent dots, the camera, the
// copy, quiet frames, the step controls, the sources, "Next escape" and
// navigation. A scene set (src/scripts/story/*.ts) draws one stage and says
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
  story: { stage?: string; frames: Frame[] };
  /** Shown at the top of frame 1 when the story opens from a linked dot. */
  intro: string | null;
  /** The chart color of the story's company. */
  color: string;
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

/** Words-only frames: the stage fades and the copy takes the room. */
const QUIET_SCENES = ['irony', 'foil', 'taken', 'noticed', 'response'];
/** Headlines longer than this many characters get a smaller size on quiet frames. */
const LONG_HEADLINE = 80;

export function startStory(root: HTMLElement, input: StoryInput, opts: {
  frame?: number; step?: number; reduce: boolean;
  /** "Close story": back to the chart with the story's dot selected. */
  onClose: () => void;
  /**
   * "Next escape" on the last frame: back to the chart so the reader picks the
   * next escape. Called with "under" while the story still covers the chart,
   * so the chart can reset out of sight, then with "shown" once the story has
   * faded away, so focus can move to the chart.
   */
  onChart: (phase: 'under' | 'shown') => void;
}) {
  const frames = input.story.frames;
  const RM = opts.reduce;
  // Sources are cited sentence by sentence in the data file. The page shows
  // no footnote numbers; the full list sits behind "Sources" on the last frame.
  const paras = (text: string) => text.split('\n').map((t) => `<p class="frame-body">${escapeHtml(t)}</p>`).join('');
  let index = Math.max(0, Math.min(frames.length - 1, (opts.frame ?? 1) - 1));
  let beatToken = 0;

  root.innerHTML = `
    <div class="story-bar">
      <span class="story-title">${escapeHtml(input.title)}</span>
      <button type="button" class="story-close">Close story</button>
    </div>
    <div class="story-body">
      <div class="story-copy" aria-live="polite"></div>
      <div class="story-stage">
        <svg class="story-svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Story illustration"></svg>
        <p class="stage-date" aria-hidden="true"></p>
        <p class="stage-caption"></p>
        <div class="stage-controls" hidden></div>
      </div>
    </div>
    <div class="story-nav">
      <button type="button" class="story-prev">Back</button>
      <span class="story-count"></span>
      <button type="button" class="story-next">Next</button>
    </div>`;
  const copy = root.querySelector('.story-copy') as HTMLElement;
  const stageEl = root.querySelector('.story-stage') as HTMLElement;
  const caption = root.querySelector('.stage-caption') as HTMLElement;
  const dateEl = root.querySelector('.stage-date') as HTMLElement;
  const controls = root.querySelector('.stage-controls') as HTMLElement;
  const prev = root.querySelector('.story-prev') as HTMLButtonElement;
  const next = root.querySelector('.story-next') as HTMLButtonElement;
  const count = root.querySelector('.story-count') as HTMLElement;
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
  const S = build({ svg, scene: gScene, travel: gTravel, frames, portrait, reduce: RM, color: input.color, agents: () => agents });
  const firstState = S.states[frames[0].scene] ?? S.quiet;
  svg.attr('viewBox', firstState.camera.join(' '));

  // Agents: the cast of dots that persists through the story.
  agents = gAgents.selectAll('circle').data(Array.from({ length: S.cast }, (_, i) => i)).join('circle')
    .attr('r', 0).attr('fill', '#111111').attr('stroke', '#fff').attr('stroke-width', 1)
    .attr('cx', S.center.x).attr('cy', S.center.y) as unknown as Agents;

  function applyState(st: State, animate: boolean) {
    const tr: Tr = (sel: any, ms = MOVE) => (animate && !RM ? sel.transition().duration(ms).ease(easeCubicInOut) : sel);
    const from = (svg.attr('viewBox') || '').split(' ').map(Number);
    if (animate && !RM && from.length === 4) {
      svg.transition().duration(MOVE).ease(easeCubicInOut).attrTween('viewBox', () => {
        const f = interpolate(from, st.camera);
        return (t: number) => f(t).join(' ');
      });
    } else svg.attr('viewBox', st.camera.join(' '));
    for (const [k, g] of Object.entries(S.layers)) tr(g, 700).attr('opacity', st.show[k] ?? 0);
    S.apply?.(st, tr);
    tr(agents).attr('cx', (i: number) => st.agent(i).x).attr('cy', (i: number) => st.agent(i).y)
      .attr('r', (i: number) => st.agent(i).r).attr('fill', (i: number) => st.agent(i).fill).attr('opacity', (i: number) => st.agent(i).opacity);
  }

  // ---------- frames ----------

  function renderCopy(f: Frame, stepText?: { text: string; sources: string[] }) {
    const body = stepText ?? (f.text ? { text: f.text, sources: f.sources } : null);
    const intro = f === frames[0] && input.intro ? `<p class="frame-intro">${escapeHtml(input.intro)}</p>` : '';
    const last = f === frames[frames.length - 1];
    copy.innerHTML = `${intro}
      ${f.label ? `<p class="frame-kicker">${escapeHtml(f.label)}</p>` : ''}
      <h2 class="frame-head${f.scene === 'irony' ? ' display' : ''}${f.headline.length > LONG_HEADLINE ? ' long' : ''}">${escapeHtml(f.headline)}</h2>
      ${body ? paras(body.text) : ''}
      ${QUIET_SCENES.includes(f.scene) && f.caption ? `<p class="frame-caption">${escapeHtml(f.caption)}</p>` : ''}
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
  }

  function show(i: number, animate = true) {
    beatToken++;
    svg.selectAll('*').interrupt('beat');
    gTravel.selectAll('*').remove();
    index = Math.max(0, Math.min(frames.length - 1, i));
    const f = frames[index];
    const quiet = QUIET_SCENES.includes(f.scene);
    root.classList.toggle('quiet', quiet);
    count.textContent = `${index + 1} of ${frames.length}`;
    prev.disabled = index === 0;
    next.hidden = index === frames.length - 1;
    controls.hidden = !S.stepScene || f.scene !== S.stepScene;
    dateEl.textContent = '';
    caption.textContent = f.caption ?? '';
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

  function routeSteps(f: Frame, token: number) {
    const steps = f.steps ?? [];
    let step = 0;
    let playing = !RM;
    let timer = 0;
    controls.innerHTML = `
      <button type="button" class="ctl prev-step" aria-label="Previous step">‹</button>
      <button type="button" class="ctl play-step">${playing ? 'Pause' : 'Play'}</button>
      <button type="button" class="ctl next-step" aria-label="Next step">›</button>
      <span class="step-labels">${steps.map((s, k) => `<button type="button" class="step-chip" data-k="${k}">${escapeHtml(s.label)}</button>`).join('')}</span>`;
    const playBtn = controls.querySelector('.play-step') as HTMLElement;
    const go = (k: number, animate: boolean) => {
      if (token !== beatToken) return;
      step = Math.max(0, Math.min(steps.length - 1, k));
      dateEl.textContent = steps[step]?.date ?? '';
      S.setStep?.(step, animate, steps);
      renderCopy(f, steps[step]);
      controls.querySelectorAll('.step-chip').forEach((b, j) => b.classList.toggle('on', j === step));
      window.clearTimeout(timer);
      if (playing && step < steps.length - 1) timer = window.setTimeout(() => go(step + 1, true), 4800);
      else if (step === steps.length - 1) { playing = false; playBtn.textContent = 'Play'; }
    };
    controls.querySelector('.prev-step')!.addEventListener('click', () => { playing = false; playBtn.textContent = 'Play'; go(step - 1, true); });
    controls.querySelector('.next-step')!.addEventListener('click', () => { playing = false; playBtn.textContent = 'Play'; go(step + 1, true); });
    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.textContent = playing ? 'Pause' : 'Play';
      if (playing) go(step >= steps.length - 1 ? 0 : step + 1, true); else window.clearTimeout(timer);
    });
    controls.querySelectorAll<HTMLElement>('.step-chip').forEach((b) => b.addEventListener('click', () => { playing = false; playBtn.textContent = 'Play'; go(Number(b.dataset.k), true); }));
    go(Math.max(0, (opts.step ?? 1) - 1), !RM);
  }

  // ---------- open, close, navigate ----------

  function teardown() {
    root.hidden = true;
    root.innerHTML = '';
    root.classList.remove('closing', 'quiet', 'opening');
    delete root.dataset.stage;
    document.documentElement.classList.remove('story-open');
    window.removeEventListener('keydown', onKey);
  }

  function close() {
    beatToken++;
    root.classList.add('closing');
    const done = () => { teardown(); opts.onClose(); };
    if (RM) done(); else window.setTimeout(done, 300);
  }

  // "Next escape": every story ends the same way. The chart resets under the
  // story, then the story cross-fades away to reveal it. The fade uses the Web
  // Animations API so it also runs with reduce motion on, where CSS
  // transitions are switched off. A fade is not movement.
  let leaving = false;
  function toChart() {
    if (leaving) return;
    leaving = true;
    beatToken++;
    window.removeEventListener('keydown', onKey);
    opts.onChart('under');
    const finish = () => { teardown(); root.style.opacity = ''; opts.onChart('shown'); };
    if (typeof root.animate !== 'function') { finish(); return; }
    const fade = root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease', fill: 'forwards' });
    fade.onfinish = () => { root.style.opacity = '0'; fade.cancel(); finish(); };
  }

  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  root.querySelector('.story-close')!.addEventListener('click', close);

  function onKey(e: KeyboardEvent) {
    if ((e.target as HTMLElement).closest('input, select, textarea')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); if (index < frames.length - 1) show(index + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); if (index > 0) show(index - 1); }
    else if (e.key === 'Escape') close();
  }
  window.addEventListener('keydown', onKey);

  // Scrolling or swiping moves one frame at a time.
  let lock = 0;
  root.addEventListener('wheel', (e) => {
    if ((e.target as HTMLElement).closest('.source-list')) return;
    e.preventDefault();
    if (Math.abs(e.deltaY) < 24 || Date.now() < lock) return;
    lock = Date.now() + 900;
    if (e.deltaY > 0 && index < frames.length - 1) show(index + 1);
    else if (e.deltaY < 0 && index > 0) show(index - 1);
  }, { passive: false });
  let ty = 0, tx = 0;
  root.addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; tx = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if ((e.target as HTMLElement).closest('button, a, .stage-controls')) return;
    const dy = ty - e.changedTouches[0].clientY, dx = tx - e.changedTouches[0].clientX;
    const dd = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(dd) < 50) return;
    if (dd > 0 && index < frames.length - 1) show(index + 1);
    else if (dd < 0 && index > 0) show(index - 1);
  });

  // Frame 1 starts from the dot on the chart: it moves smoothly to the stage and splits.
  if (index === 0 && input.origin && !RM) {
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
      renderCopy(frames[0]);
      caption.textContent = frames[0].caption ?? '';
      count.textContent = `1 of ${frames.length}`;
      prev.disabled = true;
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
      (root.querySelector('.story-next') as HTMLElement).focus({ preventScroll: true });
      return;
    }
  }
  show(index, false);
  (root.querySelector('.story-next') as HTMLElement).focus({ preventScroll: true });
}
