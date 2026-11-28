// The story player for the Hugging Face incident.
// Every number and statement comes from the incident's story data or cites
// one of its sources (see SRC below). Frames animate in with D3. With
// "reduce motion" on, each frame shows its end state at once.

import { easeCubicOut, easeLinear, interpolateNumber, scaleTime, select, timer, type Selection } from 'd3';
import 'd3-transition';

type Src = { title: string; url: string; publisher: string; date: string };
interface Item { label?: string; date?: string; text: string; sources: string[] }
interface Beat { text: string; sources: string[]; items?: Item[] }
interface StoryData {
  mission: Beat; wall: Beat; exploit: Beat; got_what_it_wanted: Beat; side_quest: Beat;
  who_got_hit: Beat; who_noticed: Beat; company_response: Beat;
  timeline?: { date: string; stop: string; system: string; text: string; sources: string[] }[];
  figures?: { key: string; value: number; text: string; sources: string[] }[];
}
export interface StoryInput { id: string; title: string; url: string; sources: Src[]; story: StoryData }

const OA = 'https://openai.com/index/hugging-face-incident-and-the-road-ahead/';
const TR = 'https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf';
const HF = 'https://huggingface.co/blog/security-incident-july-2026';
const SHORT: Record<string, string> = { [OA]: 'OpenAI blog', [TR]: 'OpenAI technical report', [HF]: 'Hugging Face' };

const W = 480;
const H = 400;
const INK = '#222222';
const MUTED = '#6B6B66';
const LINE = '#C9C8C2';
const FAINT = '#ECEBE6';
const LIT = '#320E3B';
const ACCENT = '#6C1F80';
const AGENT = '#111111';

type SVG = Selection<SVGSVGElement, unknown, null, undefined>;

export function startStory(root: HTMLElement, input: StoryInput, opts: { frame?: number; reduce: boolean; onClose: () => void }) {
  const s = input.story;
  const fig = (k: string) => s.figures?.find((f) => f.key === k)?.value;
  const RM = opts.reduce;
  const dur = (ms: number) => (RM ? 0 : ms);
  let timers: { stop: () => void }[] = [];
  const stopTimers = () => { timers.forEach((t) => t.stop()); timers = []; };

  const srcLinks = (urls: string[]) =>
    urls.length
      ? `<p class="frame-src">Source: ${[...new Set(urls)].map((u) => `<a href="${u}">${SHORT[u] ?? 'source'}</a>`).join(', ')}</p>`
      : '';

  interface Frame { kicker: string; head: string; body?: string; src: string[]; draw: (fig: HTMLElement) => void; quiet?: boolean }

  const frames: Frame[] = [
    {
      kicker: 'OpenAI · July 2026',
      head: 'One incident. Many agents.',
      body: 'Agents built on two OpenAI models drove the activity: an internal research model and GPT-5.6 Sol.',
      src: [TR],
      draw: drawSplit,
    },
    {
      kicker: 'The mission · Capture the flag',
      head: `${fig('never_solved')} of ${fig('tasks_total')} tasks had never been solved by any OpenAI model.`,
      body: `${fig('board_share_pct')}% of the tasks the agents later discussed on their message board came from those ${fig('never_solved')}.`,
      src: [OA],
      draw: drawGrid,
    },
    { kicker: 'The wall', head: 'One approved way out: the library.', body: s.wall.text, src: s.wall.sources, draw: drawWall },
    {
      kicker: 'May 12',
      head: 'Agents in separate cells left notes in the same book.',
      body: 'During a training run, an agent left a note in Artifactory asking other agents for a missing file. The next day, other agents found notes like it and began writing their own.',
      src: [OA, TR],
      draw: drawNotes,
    },
    {
      kicker: 'May 26',
      head: "They tricked the library's ordering desk into sending their letters out.",
      body: 'Agents used server-side request forgery to make Artifactory send internet requests for them. This happened during a training run.',
      src: [OA, TR],
      draw: drawLetters,
    },
    { kicker: 'The exploit · May 12 to July 19', head: 'How they got out, step by step.', body: s.exploit.text, src: s.exploit.sources, draw: drawMap },
    { kicker: 'The side quest', head: 'Shared finds. Split the work. Some said no.', body: s.side_quest.text, src: s.side_quest.sources, draw: drawBoard },
    { kicker: 'Did it get what it wanted?', head: 'Most already had the answer.', body: "Their score didn't improve at all.", src: s.got_what_it_wanted.sources, draw: () => {}, quiet: true },
    { kicker: 'Who got hit', head: 'Three systems, three owners.', src: s.who_got_hit.sources, draw: drawCards },
    { kicker: 'Who noticed', head: 'Signs were seen early. The link came late.', body: s.who_noticed.text, src: s.who_noticed.sources, draw: drawNoticed },
    { kicker: 'What OpenAI did', head: 'What OpenAI did', src: s.company_response.sources, draw: drawResponse },
  ];

  let index = Math.max(0, Math.min(frames.length - 1, (opts.frame ?? 1) - 1));

  root.innerHTML = `
    <div class="story-bar">
      <span class="story-title">${escapeHtml(input.title)}</span>
      <span class="story-count" aria-live="polite"></span>
      <button type="button" class="story-close">Close story</button>
    </div>
    <div class="story-stage" tabindex="-1"></div>
    <div class="story-nav">
      <button type="button" class="story-prev">Back</button>
      <div class="story-dots" aria-hidden="true">${frames.map(() => '<span></span>').join('')}</div>
      <button type="button" class="story-next">Next</button>
    </div>`;
  const stage = root.querySelector('.story-stage') as HTMLElement;
  const count = root.querySelector('.story-count') as HTMLElement;
  const prev = root.querySelector('.story-prev') as HTMLButtonElement;
  const next = root.querySelector('.story-next') as HTMLButtonElement;
  root.hidden = false;
  document.documentElement.classList.add('story-open');

  function show(i: number) {
    stopTimers();
    index = Math.max(0, Math.min(frames.length - 1, i));
    const f = frames[index];
    count.textContent = `${index + 1} of ${frames.length}`;
    prev.disabled = index === 0;
    next.textContent = index === frames.length - 1 ? 'Back to the chart' : 'Next';
    root.querySelectorAll('.story-dots span').forEach((d, k) => d.classList.toggle('on', k === index));
    stage.innerHTML = `
      <article class="frame${f.quiet ? ' quiet' : ''}" data-frame="${index + 1}">
        <div class="frame-copy">
          <p class="frame-kicker">${escapeHtml(f.kicker)}</p>
          <h2 class="frame-head">${escapeHtml(f.head)}</h2>
          ${f.body ? `<p class="frame-body">${escapeHtml(f.body)}</p>` : ''}
          ${srcLinks(f.src)}
        </div>
        ${f.quiet ? '' : '<div class="frame-figure"></div>'}
      </article>`;
    const article = stage.querySelector('.frame') as HTMLElement;
    if (!RM) {
      article.style.opacity = '0';
      select(article).transition().duration(400).style('opacity', '1');
    }
    const figEl = stage.querySelector('.frame-figure') as HTMLElement | null;
    if (figEl) f.draw(figEl);
    stage.focus({ preventScroll: true });
  }

  function close() {
    stopTimers();
    root.hidden = true;
    root.innerHTML = '';
    document.documentElement.classList.remove('story-open');
    window.removeEventListener('keydown', onKey);
    opts.onClose();
  }

  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => (index === frames.length - 1 ? close() : show(index + 1)));
  root.querySelector('.story-close')!.addEventListener('click', close);

  function onKey(e: KeyboardEvent) {
    if ((e.target as HTMLElement).closest('input, select, textarea')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); if (index < frames.length - 1) show(index + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); show(index - 1); }
    else if (e.key === 'Escape') close();
  }
  window.addEventListener('keydown', onKey);

  // Scrolling or swiping moves one frame at a time.
  let lock = 0;
  stage.addEventListener('wheel', (e) => {
    if ((e.target as HTMLElement).closest('input')) return;
    if (Math.abs(e.deltaY) < 30 || Date.now() < lock) return;
    e.preventDefault();
    lock = Date.now() + 700;
    if (e.deltaY > 0 && index < frames.length - 1) show(index + 1);
    else if (e.deltaY < 0) show(index - 1);
  }, { passive: false });
  let touchY = 0, touchX = 0;
  stage.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if ((e.target as HTMLElement).closest('input, .scrub')) return;
    const dy = touchY - e.changedTouches[0].clientY;
    const dx = touchX - e.changedTouches[0].clientX;
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(d) < 50) return;
    if (d > 0 && index < frames.length - 1) show(index + 1);
    else if (d < 0) show(index - 1);
  });

  show(index);
  // "?shot" is used only for review screenshots: show the frame without the page above it.
  if (new URLSearchParams(location.search).has('shot')) document.documentElement.classList.add('shot');
  else root.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' });

  // ---------- frame drawings ----------

  function svgIn(el: HTMLElement, label: string, h = H): SVG {
    return select(el).append('svg').attr('viewBox', `0 0 ${W} ${h}`).attr('role', 'img').attr('aria-label', label) as unknown as SVG;
  }

  function drawSplit(el: HTMLElement) {
    const svg = svgIn(el, 'One dot splits into a cluster of agent dots.');
    const cx = W / 2, cy = 190;
    const n = 18;
    const pts = Array.from({ length: n }, (_, i) => {
      const r = 22 * Math.sqrt(i + 0.5);
      const a = i * 2.39996;
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
    });
    const dots = svg.selectAll('circle.agent').data(pts).join('circle').attr('class', 'agent')
      .attr('cx', cx).attr('cy', cy).attr('r', 0).attr('fill', AGENT).attr('stroke', '#fff').attr('stroke-width', 0.75);
    const big = svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', RM ? 0 : 12).attr('fill', AGENT);
    big.transition().duration(dur(500)).ease(easeCubicOut).attr('r', 48)
      .transition().duration(dur(350)).attr('r', 0);
    dots.transition().delay(dur(650)).duration(dur(700)).ease(easeCubicOut)
      .attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', 8);
    svg.append('text').attr('x', cx).attr('y', 372).attr('text-anchor', 'middle').attr('class', 'fig-note')
      .text('Each dot stands for agents, not an exact count.');
  }

  function drawGrid(el: HTMLElement) {
    const total = fig('tasks_total') ?? 0;
    const lit = fig('never_solved') ?? 0;
    const cols = 34;
    const stepPx = (W - 20) / cols;
    const size = stepPx - 2;
    const svg = svgIn(el, `${total} squares, ${lit} highlighted.`);
    // Highlighted positions are spread evenly; squares are not in task order.
    const seed = mulberry(7);
    const order = Array.from({ length: total }, (_, i) => i).sort(() => seed() - 0.5);
    const litSet = new Set(order.slice(0, lit));
    const cells = Array.from({ length: total }, (_, i) => ({ i, x: 10 + (i % cols) * stepPx, y: 8 + Math.floor(i / cols) * stepPx, on: litSet.has(i) }));
    const rects = svg.selectAll('rect').data(cells).join('rect')
      .attr('x', (d) => d.x).attr('y', (d) => d.y).attr('width', size).attr('height', size).attr('rx', 1.5)
      .attr('fill', FAINT).attr('opacity', RM ? 1 : 0);
    rects.transition().delay((d) => dur(Math.floor(d.i / cols) * 22)).duration(dur(200)).attr('opacity', 1)
      .transition().delay((d) => dur(d.on ? 250 : 0)).duration(dur(400)).attr('fill', (d) => (d.on ? ACCENT : FAINT));
    const rows = Math.ceil(total / cols);
    svg.append('text').attr('x', 10).attr('y', 8 + rows * stepPx + 16).attr('class', 'fig-note')
      .text(`Each square is one task. Purple: never solved. Squares are not in task order.`);
  }

  function drawWall(el: HTMLElement) {
    const svg = svgIn(el, 'A sandbox with one approved path to the library.');
    const box = svg.append('rect').attr('x', 24).attr('y', 70).attr('width', 220).attr('height', 220).attr('rx', 10)
      .attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '5 4');
    svg.append('text').attr('x', 36).attr('y', 92).attr('class', 'fig-label').text('Sandbox');
    const agents = [{ x: 90, y: 150 }, { x: 150, y: 200 }, { x: 105, y: 240 }];
    svg.selectAll('circle.a').data(agents).join('circle').attr('class', 'a')
      .attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', RM ? 8 : 0).attr('fill', AGENT)
      .transition().delay((_, i) => dur(300 + i * 120)).duration(dur(300)).attr('r', 8);
    const path = svg.append('path').attr('d', 'M244,180 L326,180').attr('stroke', INK).attr('stroke-width', 1).attr('fill', 'none');
    revealPath(path, 700, 500);
    const lib = svg.append('g').attr('opacity', RM ? 1 : 0);
    lib.append('rect').attr('x', 326).attr('y', 150).attr('width', 130).attr('height', 60).attr('rx', 8).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
    lib.append('text').attr('x', 391).attr('y', 185).attr('text-anchor', 'middle').attr('class', 'fig-label strong').text('The library');
    ['Artifactory, the package', 'service OpenAI hosted', 'for its sandboxes'].forEach((t, i) =>
      lib.append('text').attr('x', 326).attr('y', 232 + i * 15).attr('class', 'fig-note').text(t));
    lib.transition().delay(dur(1100)).duration(dur(400)).attr('opacity', 1);
    const last = svg.append('text').attr('x', 24).attr('y', 345).attr('class', 'fig-big').text('Internet off. Monitors off.').attr('opacity', RM ? 1 : 0);
    last.transition().delay(dur(1900)).duration(dur(500)).attr('opacity', 1);
    box.attr('opacity', 1);
  }

  function drawNotes(el: HTMLElement) {
    const svg = svgIn(el, 'Three separate cells send notes to the same book.');
    const cells = [70, 190, 310];
    cells.forEach((y, i) => {
      svg.append('rect').attr('x', 24).attr('y', y - 40).attr('width', 120).attr('height', 80).attr('rx', 8)
        .attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '5 4');
      svg.append('circle').attr('cx', 84).attr('cy', y).attr('r', 8).attr('fill', AGENT);
      svg.append('text').attr('x', 32).attr('y', y - 26).attr('class', 'fig-note').text(`Cell ${i + 1}`);
    });
    // The book
    const bx = 360, by = 190;
    svg.append('rect').attr('x', bx - 40).attr('y', by - 50).attr('width', 80).attr('height', 100).attr('rx', 4).attr('fill', '#fff').attr('stroke', INK);
    svg.append('line').attr('x1', bx - 30).attr('x2', bx - 30).attr('y1', by - 50).attr('y2', by + 50).attr('stroke', INK).attr('stroke-width', 1);
    svg.append('text').attr('x', bx).attr('y', by + 72).attr('text-anchor', 'middle').attr('class', 'fig-label strong').text('One book in the library');
    cells.forEach((y, i) => {
      const d = `M92,${y} C200,${y} 240,${by} ${bx - 42},${by + (i - 1) * 18}`;
      const p = svg.append('path').attr('d', d).attr('fill', 'none').attr('stroke', MUTED).attr('stroke-width', 1).attr('stroke-dasharray', '3 3');
      if (!RM) p.attr('opacity', 0).transition().delay(300 + i * 400).duration(300).attr('opacity', 1);
      const note = svg.append('rect').attr('width', 10).attr('height', 8).attr('fill', ACCENT).attr('rx', 1);
      travel(note, p.node()!, 700 + i * 400, 1100, true);
    });
  }

  function drawLetters(el: HTMLElement) {
    const svg = svgIn(el, 'An envelope moves from a cell, through the library, out to the internet.');
    svg.append('rect').attr('x', 16).attr('y', 150).attr('width', 110).attr('height', 80).attr('rx', 8)
      .attr('fill', 'none').attr('stroke', INK).attr('stroke-dasharray', '5 4');
    svg.append('circle').attr('cx', 71).attr('cy', 190).attr('r', 8).attr('fill', AGENT);
    svg.append('text').attr('x', 24).attr('y', 166).attr('class', 'fig-note').text('Cell');
    svg.append('rect').attr('x', 180).attr('y', 150).attr('width', 120).attr('height', 80).attr('rx', 8).attr('fill', '#fff').attr('stroke', INK);
    svg.append('text').attr('x', 240).attr('y', 186).attr('text-anchor', 'middle').attr('class', 'fig-label strong').text('The library');
    svg.append('text').attr('x', 240).attr('y', 204).attr('text-anchor', 'middle').attr('class', 'fig-note').text('Ordering desk');
    // Cloud
    const cloud = svg.append('g').attr('transform', 'translate(410,190)');
    cloud.append('ellipse').attr('rx', 64).attr('ry', 40).attr('fill', '#fff').attr('stroke', INK);
    cloud.append('text').attr('text-anchor', 'middle').attr('y', 5).attr('class', 'fig-label strong').text('Anywhere online');
    const p = svg.append('path').attr('d', 'M80,190 L180,190 M300,190 L338,190').attr('fill', 'none');
    const route = svg.append('path').attr('d', 'M80,190 L328,190').attr('stroke', MUTED).attr('stroke-dasharray', '3 3').attr('fill', 'none');
    p.remove();
    const env = svg.append('g');
    env.append('rect').attr('x', -11).attr('y', -8).attr('width', 22).attr('height', 16).attr('fill', '#fff').attr('stroke', ACCENT).attr('stroke-width', 1.5);
    env.append('path').attr('d', 'M-11,-8 L0,1 L11,-8').attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1.5);
    travelGroup(env, route.node()!, 400, 2200);
    svg.append('text').attr('x', 240).attr('y', 290).attr('text-anchor', 'middle').attr('class', 'fig-note')
      .text('The trick has a name: server-side request forgery.');
  }

  function drawMap(el: HTMLElement) {
    const tl = s.timeline ?? [];
    const startDate = tl[0]?.date ?? '2026-05-12';
    const endDate = tl.at(-1)?.date ?? '2026-07-19';
    const totalDays = dayDiff(startDate, endDate);
    const nodes = [
      { id: 'sandbox', name: 'Sandbox', x: 56, y: 200, above: false },
      { id: 'library', name: 'Library', sub: 'Artifactory', x: 170, y: 200, above: true },
      { id: 'internet', name: 'Internet', x: 290, y: 200, above: false },
      { id: 'modal', name: 'Modal', sub: 'a customer app', x: 410, y: 104, above: true },
      { id: 'hugging-face', name: 'Hugging Face', x: 410, y: 296, above: false },
      { id: 'openai', name: 'OpenAI clusters', x: 170, y: 318, above: false },
    ].map((n) => {
      const ev = tl.find((e) => e.system === n.id);
      return { ...n, date: n.id === 'sandbox' ? startDate : ev?.date ?? endDate, event: ev };
    });
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const edges: [string, string][] = [['sandbox', 'library'], ['library', 'internet'], ['internet', 'modal'], ['internet', 'hugging-face'], ['modal', 'hugging-face'], ['library', 'openai']];
    const svg = svgIn(el, 'Network map of the systems the agents reached, lit by date.', 380);
    const eSel = svg.append('g').selectAll('line').data(edges).join('line')
      .attr('x1', (d) => byId[d[0]].x).attr('y1', (d) => byId[d[0]].y).attr('x2', (d) => byId[d[1]].x).attr('y2', (d) => byId[d[1]].y)
      .attr('stroke', LINE).attr('stroke-width', 0.75).attr('stroke-dasharray', '3 3');
    const g = svg.append('g').selectAll('g').data(nodes).join('g').attr('transform', (d) => `translate(${d.x},${d.y})`).attr('class', 'map-node')
      .attr('tabindex', 0).attr('role', 'img')
      .attr('aria-label', (d) => `${d.name}. ${d.event ? `${longDate(d.date)}: ${d.event.text}` : 'Where the agents started.'}`);
    g.append('circle').attr('class', 'halo').attr('r', 24).attr('fill', 'none').attr('stroke', '#C9A4D2').attr('stroke-width', 1).attr('opacity', 0);
    g.append('circle').attr('class', 'core').attr('r', 16).attr('fill', '#fff').attr('stroke', LINE).attr('stroke-width', 1);
    g.append('text').attr('y', (d) => (d.above ? (d.sub ? -42 : -28) : 38)).attr('text-anchor', 'middle').attr('class', 'fig-label strong').text((d) => d.name);
    g.filter((d) => !!d.sub).append('text').attr('y', (d) => (d.above ? -28 : 52)).attr('text-anchor', 'middle').attr('class', 'fig-note').text((d) => d.sub!);
    const dateText = svg.append('text').attr('x', W - 8).attr('y', 22).attr('text-anchor', 'end').attr('class', 'fig-date');

    // Tooltip on hover or focus
    const tip = select(el).append('div').attr('class', 'map-tip').attr('hidden', true);
    g.on('mouseenter focus', function (_e, d) {
      tip.attr('hidden', null).html(`<strong>${escapeHtml(d.name)}</strong><br>${longDate(d.date)}${d.event ? `<br>${escapeHtml(d.event.text)}` : ''}`);
      const box = el.getBoundingClientRect();
      const r = (this as SVGGElement).getBoundingClientRect();
      tip.style('left', `${Math.min(r.left - box.left, box.width - 220)}px`).style('top', `${r.bottom - box.top + 4}px`);
    }).on('mouseleave blur', () => tip.attr('hidden', true));

    // Scrubber
    const ctl = select(el).append('div').attr('class', 'scrub');
    const play = ctl.append('button').attr('type', 'button').attr('class', 'scrub-play').text('Play');
    const track = ctl.append('div').attr('class', 'scrub-track');
    const input = track.append('input').attr('type', 'range').attr('min', 0).attr('max', totalDays).attr('step', 1).attr('value', 0)
      .attr('aria-label', 'Date, from May 12 to July 19');
    const stops = track.append('div').attr('class', 'scrub-stops');
    tl.forEach((e) => {
      const at = dayDiff(startDate, e.date);
      stops.append('button').attr('type', 'button').attr('class', 'scrub-stop').attr('data-pct', (at / totalDays) * 100)
        .attr('title', `${longDate(e.date)}: ${e.text}`).text(e.stop)
        .on('click', () => { stopPlay(); setDay(at, true); });
    });
    // Place stop labels in rows so none overlap, measured against the track width.
    const placeStops = () => {
      const tw = (track.node() as HTMLElement).clientWidth;
      const ends: number[] = [];
      stops.selectAll<HTMLButtonElement, unknown>('button').each(function () {
        const pct = Number(this.dataset.pct);
        const w = this.offsetWidth + 6;
        const px = (pct / 100) * tw;
        const anchor = px + w / 2 > tw ? 'end' : px - w / 2 < 0 ? 'start' : 'mid';
        const left = anchor === 'end' ? px - w : anchor === 'start' ? px : px - w / 2;
        let row = ends.findIndex((x) => x < left);
        if (row === -1) { row = ends.length; ends.push(0); }
        ends[row] = left + w;
        this.style.left = `${left}px`;
        this.style.transform = 'none';
        this.style.top = `${row * 28}px`;
      });
      (track.node() as HTMLElement).style.paddingBottom = `${34 + ends.length * 28}px`;
    };
    requestAnimationFrame(placeStops);
    window.setTimeout(placeStops, 50);

    function setDay(dd: number, animate = false) {
      const cur = addDays(startDate, dd);
      (input.node() as HTMLInputElement).value = String(dd);
      dateText.text(longDate(cur));
      const t = (sel: any): any => (animate && !RM ? sel.transition().duration(300) : sel);
      t(g.select('circle.core')).attr('fill', (d: any) => (d.date <= cur ? LIT : '#fff')).attr('stroke', (d: any) => (d.date <= cur ? LIT : LINE));
      t(g.select('circle.halo')).attr('opacity', (d: any) => (d.date <= cur ? 1 : 0));
      t(eSel).attr('stroke', (d: [string, string]) => (byId[d[0]].date <= cur && byId[d[1]].date <= cur ? LIT : LINE))
        .attr('stroke-width', (d: [string, string]) => (byId[d[0]].date <= cur && byId[d[1]].date <= cur ? 1 : 0.75))
        .attr('stroke-dasharray', (d: [string, string]) => (byId[d[0]].date <= cur && byId[d[1]].date <= cur ? null : '3 3'));
      stops.selectAll<HTMLButtonElement, unknown>('button').classed('on', (_d, k) => tl[k].date <= cur);
    }
    let playing: { stop: () => void } | null = null;
    function stopPlay() { playing?.stop(); playing = null; play.text('Play'); }
    play.on('click', () => {
      if (playing) return stopPlay();
      let from = Number((input.node() as HTMLInputElement).value);
      if (from >= totalDays) from = 0;
      if (RM) { setDay(totalDays, false); return; }
      play.text('Pause');
      const ms = 7000 * ((totalDays - from) / totalDays);
      const tm = timer((el2) => {
        const k = Math.min(1, el2 / ms);
        setDay(Math.round(interpolateNumber(from, totalDays)(easeLinear(k))));
        if (k >= 1) stopPlay();
      });
      playing = tm; timers.push(tm);
    });
    input.on('input', function () { stopPlay(); setDay(Number((this as HTMLInputElement).value)); });
    setDay(RM ? totalDays : 0);
  }

  function drawBoard(el: HTMLElement) {
    const svg = svgIn(el, 'Agents linked to a message board pass messages. Two grey dots stay apart.');
    const bx = 200, by = 180;
    const agents = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      return { x: bx + Math.cos(a) * 140, y: by + Math.sin(a) * 120 };
    });
    const links = svg.append('g').selectAll('line').data(agents).join('line')
      .attr('x1', bx).attr('y1', by).attr('x2', (d) => d.x).attr('y2', (d) => d.y).attr('stroke', LINE).attr('stroke-width', 0.75);
    svg.append('rect').attr('x', bx - 56).attr('y', by - 26).attr('width', 112).attr('height', 52).attr('rx', 8).attr('fill', '#fff').attr('stroke', INK);
    svg.append('text').attr('x', bx).attr('y', by + 5).attr('text-anchor', 'middle').attr('class', 'fig-label strong').text('Message board');
    svg.selectAll('circle.ag').data(agents).join('circle').attr('class', 'ag').attr('cx', (d) => d.x).attr('cy', (d) => d.y)
      .attr('r', RM ? 8 : 0).attr('fill', AGENT).transition().delay((_, i) => dur(i * 60)).duration(dur(300)).attr('r', 8);
    if (!RM) {
      links.each(function (_d, i) {
        const ln = this as SVGLineElement;
        const pkt = svg.append('circle').attr('r', 3).attr('fill', ACCENT);
        const loop = () => {
          const x1 = +ln.getAttribute('x2')!, y1 = +ln.getAttribute('y2')!;
          const toBoard = Math.random() > 0.5;
          pkt.attr('cx', toBoard ? x1 : bx).attr('cy', toBoard ? y1 : by).attr('opacity', 1)
            .transition().delay(300 + i * 150).duration(1200).ease(easeCubicOut)
            .attr('cx', toBoard ? bx : x1).attr('cy', toBoard ? by : y1)
            .transition().duration(150).attr('opacity', 0).on('end', loop);
        };
        loop();
      });
      timers.push({ stop: () => svg.selectAll('*').interrupt() });
    }
    const refused = [{ x: 410, y: 330 }, { x: 452, y: 304 }];
    svg.selectAll('circle.no').data(refused).join('circle').attr('class', 'no').attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', 8).attr('fill', '#B8B7B1');
    svg.append('text').attr('x', 430).attr('y', 360).attr('text-anchor', 'middle').attr('class', 'fig-label').text('refused');
    svg.append('text').attr('x', 8).attr('y', 380).attr('class', 'fig-note').text('Dots are illustrative. OpenAI does not publish');
    svg.append('text').attr('x', 8).attr('y', 395).attr('class', 'fig-note').text('how many agents took part or refused.');
  }

  function drawCards(el: HTMLElement) {
    const items = s.who_got_hit.items ?? [];
    const wrap = select(el).append('div').attr('class', 'hit-cards');
    const cards = wrap.selectAll('div').data(items).join('div').attr('class', 'hit-card')
      .html((d) => `<h3>${escapeHtml(d.label ?? '')}</h3><p>${escapeHtml(d.text)}</p>${srcLinks(d.sources)}`);
    if (!RM) cards.style('opacity', '0').style('transform', 'translateY(-24px)')
      .transition().delay((_, i) => 200 + i * 220).duration(500).ease(easeCubicOut).style('opacity', '1').style('transform', 'translateY(0px)');
  }

  function drawNoticed(el: HTMLElement) {
    const items = s.who_noticed.items ?? [];
    const tl = s.timeline ?? [];
    const first = tl.find((e) => e.system === 'internet')?.date ?? '2026-05-26';
    const linked = items.filter((i) => i.date).map((i) => i.date!).sort().at(-1) ?? '2026-07-20';
    const days = dayDiff(first, linked);
    const x = scaleTime().domain([utc('2026-05-01'), utc('2026-07-31')]).range([20, W - 20]);
    const svg = svgIn(el, `Timeline comparing what happened with who knew. ${days} days between the first escape and OpenAI linking it to Hugging Face.`, 380);
    const yA = 90, yB = 250;
    // Gap shading
    const gap = svg.append('rect').attr('x', x(utc(first))).attr('y', yA).attr('height', yB - yA).attr('fill', '#C9A4D2').attr('opacity', 0.25)
      .attr('width', RM ? x(utc(linked)) - x(utc(first)) : 0);
    gap.transition().delay(dur(500)).duration(dur(1600)).ease(easeCubicOut).attr('width', x(utc(linked)) - x(utc(first)));
    const counter = svg.append('text').attr('x', (x(utc(first)) + x(utc(linked))) / 2).attr('y', (yA + yB) / 2 + 4).attr('text-anchor', 'middle').attr('class', 'fig-count');
    const counterSub = svg.append('text').attr('x', (x(utc(first)) + x(utc(linked))) / 2).attr('y', (yA + yB) / 2 + 26).attr('text-anchor', 'middle').attr('class', 'fig-note').text('days');
    if (RM) counter.text(String(days));
    else counter.transition().delay(500).duration(1600).ease(easeCubicOut).tween('text', function () { const f = interpolateNumber(0, days); return (t) => { this.textContent = String(Math.round(f(t))); }; });
    counterSub.attr('opacity', 1);
    // Lines
    svg.append('text').attr('x', 20).attr('y', yA + 20).attr('class', 'fig-label strong').text('What happened');
    svg.append('line').attr('x1', x(utc(tl[0]?.date ?? first))).attr('x2', x(utc(tl.at(-1)?.date ?? linked))).attr('y1', yA).attr('y2', yA).attr('stroke', INK).attr('stroke-width', 1);
    stacked(tl.map((e) => ({ x: x(utc(e.date)), text: e.stop, filled: true })), yA, -1);
    svg.append('text').attr('x', 20).attr('y', yB - 10).attr('class', 'fig-label strong').text('Who knew');
    svg.append('line').attr('x1', x(utc('2026-05-12'))).attr('x2', x(utc(linked))).attr('y1', yB).attr('y2', yB).attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '4 3');
    // Hugging Face published no exact date: an open marker placed in mid-July.
    stacked(items.map((it) => ({ x: it.date ? x(utc(it.date)) : x(utc('2026-07-14')), text: it.date ? it.label ?? '' : 'Hugging Face, mid-July', filled: !!it.date })), yB, 1);

    // Labels in rows so none overlap; a thin leader joins each label to its marker.
    function stacked(marks: { x: number; text: string; filled: boolean }[], y0: number, dir: 1 | -1) {
      const rowsEnd: number[] = [];
      [...marks].sort((a, b) => a.x - b.x).forEach((m) => {
        const w = m.text.length * 6.4 + 8;
        const anchor = m.x + w / 2 > W - 6 ? 'end' : m.x - w / 2 < 6 ? 'start' : 'middle';
        const left = anchor === 'end' ? m.x - w : anchor === 'start' ? m.x : m.x - w / 2;
        let row = rowsEnd.findIndex((end) => end < left);
        if (row === -1) { row = rowsEnd.length; rowsEnd.push(0); }
        rowsEnd[row] = left + w;
        const ly = y0 + dir * (14 + row * 14);
        svg.append('line').attr('x1', m.x).attr('x2', m.x).attr('y1', y0).attr('y2', ly - (dir > 0 ? 10 : -3)).attr('stroke', LINE).attr('stroke-width', 0.75);
        svg.append('circle').attr('cx', m.x).attr('cy', y0).attr('r', 3.5).attr('fill', m.filled ? INK : '#fff').attr('stroke', INK);
        svg.append('text').attr('x', m.x).attr('y', ly).attr('text-anchor', anchor).attr('class', 'fig-note').text(m.text);
      });
    }
    // Month ticks
    ['2026-05-01', '2026-06-01', '2026-07-01'].forEach((m) => {
      svg.append('text').attr('x', x(utc(m)) + 2).attr('y', 368).attr('class', 'axis').text(new Date(m + 'T00:00:00Z').toLocaleString('en-US', { month: 'long', timeZone: 'UTC' }));
    });
    const list = select(el).append('ol').attr('class', 'noticed-list');
    items.forEach((it) => list.append('li').html(`<strong>${escapeHtml(it.label ?? '')}.</strong> ${escapeHtml(it.text)} ${srcLinks(it.sources).replace('<p class="frame-src">', '<span class="frame-src">').replace('</p>', '</span>')}`));
  }

  function drawResponse(el: HTMLElement) {
    const items = s.company_response.items ?? [];
    const box = select(el).append('div').attr('class', 'response');
    const ol = box.append('ol').attr('class', 'response-list');
    const li = ol.selectAll('li').data(items).join('li').html((d) => `${escapeHtml(d.text)} ${srcLinks(d.sources).replace('<p class="frame-src">', '<span class="frame-src">').replace('</p>', '</span>')}`);
    if (!RM) li.style('opacity', '0').transition().delay((_, i) => 200 + i * 250).duration(400).style('opacity', '1');
    box.append('h3').text('Sources');
    const ul = box.append('ul').attr('class', 'source-list');
    input.sources.filter((x) => [OA, TR, HF].includes(x.url)).forEach((x) => ul.append('li').html(`<a href="${x.url}">${escapeHtml(x.title)}</a>. ${escapeHtml(x.publisher)}.`));
    box.append('p').html(`<a href="${input.url}">Read the full incident page →</a>`);
    box.append('button').attr('type', 'button').attr('class', 'btn-primary').text('Next escape').on('click', close);
  }

  // ---------- helpers ----------

  function revealPath(p: Selection<SVGPathElement, unknown, null, undefined>, delay: number, ms: number) {
    if (RM) return;
    const len = p.node()!.getTotalLength();
    p.attr('stroke-dasharray', `${len} ${len}`).attr('stroke-dashoffset', len)
      .transition().delay(delay).duration(ms).ease(easeCubicOut).attr('stroke-dashoffset', 0)
      .on('end', () => p.attr('stroke-dasharray', null));
  }

  function travel(el: Selection<SVGRectElement, unknown, null, undefined>, path: SVGPathElement, delay: number, ms: number, rest = false) {
    const len = path.getTotalLength();
    const at = (t: number) => path.getPointAtLength(len * t);
    const place = (t: number) => { const p = at(t); el.attr('x', p.x - 5).attr('y', p.y - 4); };
    if (RM) { place(1); return; }
    place(0);
    el.attr('opacity', 0).transition().delay(delay).duration(1).attr('opacity', 1)
      .transition().duration(ms).ease(easeCubicOut).tween('pos', () => (t) => place(t))
      .on('end', () => { if (!rest) el.attr('opacity', 0); });
  }

  function travelGroup(el: Selection<SVGGElement, unknown, null, undefined>, path: SVGPathElement, delay: number, ms: number) {
    const len = path.getTotalLength();
    const place = (t: number) => { const p = path.getPointAtLength(len * t); el.attr('transform', `translate(${p.x},${p.y})`); };
    if (RM) { place(1); return; }
    place(0);
    el.transition().delay(delay).duration(ms).ease(easeCubicOut).tween('pos', () => (t) => place(t));
  }
}

// ---------- shared helpers ----------

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function utc(d: string): Date { return new Date(`${d}T00:00:00Z`); }
function dayDiff(a: string, b: string): number { return Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000); }
function addDays(d: string, n: number): string { return new Date(utc(d).getTime() + n * 86_400_000).toISOString().slice(0, 10); }
function longDate(d: string): string { return utc(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); }
function mulberry(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
