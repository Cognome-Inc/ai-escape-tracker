// The story player.
//
// One continuous stage: a single SVG scene persists across frames. Each frame
// is a camera move (the viewBox) plus eased changes to objects that carry over
// (agent dots, cells, library, wall). Nothing is redrawn between frames. With
// "reduce motion" on, frames cross-fade and show their end state.
//
// All copy comes from the incident's story data. Footnote numbers point to the
// incident's source list.

import { easeCubicInOut, easeCubicOut, interpolate, select, type Selection } from 'd3';
import 'd3-transition';

type Src = { title: string; url: string; publisher: string };
interface Step { label: string; date: string; text: string; sources: string[] }
interface Fact { system: 'modal' | 'hugging-face' | 'openai'; text: string; sources: string[] }
interface Frame {
  scene: string; label?: string; headline: string; text?: string; caption?: string; note?: string;
  sources: string[]; steps?: Step[]; facts?: Fact[];
}
export interface StoryInput {
  id: string;
  title: string;
  sources: Src[];
  story: { frames: Frame[] };
  /** Shown at the top of frame 1 when the story opens from a linked dot. */
  intro: string | null;
  /** Where the chosen dot sits on screen, so frame 1 can start from it. */
  origin: { x: number; y: number; r: number; color: string } | null;
}

const INK = '#222222';
const LINE = '#B9B8B2';
const FAINT = '#ECEBE6';
const ACCENT = '#6C1F80';
const LILAC = '#F1F0F8';
const AGENT = '#111111';
const GREY = '#B8B7B1';
const MOVE = 1000;

// ---------- world geometry (one coordinate system for the whole story) ----------

const C = { x: 800, y: 500 };
const SANDBOX = { x: 360, y: 300, w: 400, h: 400 };
const CELL = { w: 72, h: 88, gx: 10, gy: 16, cols: 5, rows: 4 };
const LIB = { x: 960, y: 440, w: 280, h: 120 };
const BOOK = { x: 1100, y: 500 };
const GRID = { x: 760, y: 250, cols: 34, step: 18.8 };
type T = { tx: number; ty: number; k: number };
const LAB: Record<string, T> = {
  base: { tx: 0, ty: 0, k: 1 },
  pulled: { tx: 24, ty: 180, k: 0.6 },
  far: { tx: 3.2, ty: 106, k: 0.38 },
};
const apply = (t: T, x: number, y: number) => ({ x: t.tx + t.k * x, y: t.ty + t.k * y });
const cellCenter = (i: number) => ({
  x: SANDBOX.x + (i % CELL.cols) * (CELL.w + CELL.gx) + CELL.w / 2,
  y: SANDBOX.y + Math.floor(i / CELL.cols) * (CELL.h + CELL.gy) + CELL.h / 2,
});
const N = 20;
const LIT = [0, 3, 6, 8, 9, 11, 13, 15, 17, 19]; // about half the agents
const FLAWS = [0, 1, 2, 4, 5, 7, 9, 12, 14];
const KEYS = [3, 6, 8, 10, 11, 13, 15, 16];
const REFUSED = [17, 18, 19];

const CAMERA: Record<string, [number, number, number, number]> = {
  split: [480, 300, 640, 400],
  mission: [400, 200, 1060, 620],
  wall: [300, 220, 1100, 600],
  notes: [300, 210, 1020, 580],
  letters: [140, 230, 1360, 620],
  organize: [140, 230, 1360, 620],
  route: [40, 90, 1520, 840],
};

// Wide stages put the internet, Modal and Hugging Face to the right of OpenAI's
// wall. Tall (phone) stages put them below it, so nothing shrinks to a speck.
function geometry(portrait: boolean) {
  const DOOR = apply(LAB.far, LIB.x + LIB.w, LIB.y + LIB.h / 2);
  if (!portrait) {
    return {
      camera: { ...CAMERA },
      SYS: {
        modal: { x: 1040, y: 200, w: 220, h: 96, name: 'Modal' },
        'hugging-face': { x: 1150, y: 560, w: 280, h: 120, name: 'Hugging Face' },
        openai: { x: 180, y: 640, w: 440, h: 100, name: 'OpenAI research clusters' },
      },
      ROUTES: [
        '',
        `M${DOOR.x},${DOOR.y} C650,250 820,420 1000,410`,
        'M1000,410 C1020,380 1010,270 1040,248',
        'M1150,296 C1180,400 1260,480 1290,560',
        'M1150,620 C1010,630 820,700 620,690',
      ],
      WALL_CROSS: { x: 900, y: 668 },
      // Where the flock gathers after each step: outside the library, Modal, Hugging Face, OpenAI's clusters.
      gather: [null, { x: 1000, y: 430 }, { x: 1150, y: 150 }, { x: 1290, y: 510 }, { x: 470, y: 590 }] as ({ x: number; y: number } | null)[],
      factPos: { modal: { x: 1040, y: 330 }, 'hugging-face': { x: 1150, y: 714 }, openai: { x: 180, y: 774 } },
      net: { x: 1080, y: 300, w: 400, h: 460, labelX: 1100, labelY: 336 },
      SITES: [{ x: 1170, y: 380 }, { x: 1330, y: 440 }, { x: 1190, y: 560 }, { x: 1350, y: 620 }, { x: 1230, y: 680 }],
      GROUPS: [{ x: 980, y: 430 }, { x: 1260, y: 430 }, { x: 1340, y: 690 }],
      letterCross: { x: 940, y: null as number | null },
    };
  }
  return {
    camera: {
      ...CAMERA,
      split: [560, 260, 480, 480] as [number, number, number, number],
      mission: [420, 180, 1000, 660] as [number, number, number, number],
      wall: [320, 220, 960, 640] as [number, number, number, number],
      notes: [320, 200, 960, 640] as [number, number, number, number],
      letters: [150, 230, 820, 980] as [number, number, number, number],
      organize: [150, 230, 820, 980] as [number, number, number, number],
      route: [40, 90, 900, 1300] as [number, number, number, number],
    },
    SYS: {
      modal: { x: 110, y: 950, w: 270, h: 96, name: 'Modal' },
      'hugging-face': { x: 110, y: 1170, w: 330, h: 110, name: 'Hugging Face' },
      openai: { x: 180, y: 640, w: 440, h: 100, name: 'OpenAI research clusters' },
    },
    ROUTES: [
      '',
      `M${DOOR.x},${DOOR.y} C700,420 640,800 480,930`,
      'M480,930 C420,935 300,940 245,950',
      'M380,1000 C540,1030 540,1140 440,1180',
      'M440,1225 C760,1220 760,900 520,740',
    ],
    WALL_CROSS: { x: 724, y: 880 },
    gather: [null, { x: 520, y: 935 }, { x: 470, y: 990 }, { x: 600, y: 1130 }, { x: 420, y: 590 }] as ({ x: number; y: number } | null)[],
    factPos: { modal: { x: 110, y: 1084 }, 'hugging-face': { x: 470, y: 1200 }, openai: { x: 180, y: 774 } },
    net: { x: 180, y: 840, w: 760, h: 340, labelX: 200, labelY: 876 },
    SITES: [{ x: 300, y: 930 }, { x: 540, y: 960 }, { x: 800, y: 930 }, { x: 400, y: 1100 }, { x: 700, y: 1100 }],
    GROUPS: [{ x: 360, y: 880 }, { x: 720, y: 880 }, { x: 560, y: 1100 }],
    letterCross: { x: null as number | null, y: 760 },
  };
}

export function startStory(root: HTMLElement, input: StoryInput, opts: { frame?: number; step?: number; reduce: boolean; onClose: () => void }) {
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
  const G = geometry(portrait);
  const CAM = G.camera;
  const SYS = G.SYS;
  const ROUTES = G.ROUTES;
  const WALL_CROSS = G.WALL_CROSS;

  // ---------- build the scene once ----------

  svg.attr('viewBox', CAM.split.join(' '));
  const L = (name: string) => svg.append('g').attr('class', name).attr('opacity', 0);
  const gGrid = L('s-grid');
  const gWall = L('s-wall');
  const gNet = L('s-net');
  const gLab = svg.append('g').attr('class', 's-lab');
  const gSandbox = gLab.append('g').attr('opacity', 0);
  const gCells = gLab.append('g').attr('opacity', 0);
  const gLib = gLab.append('g').attr('opacity', 0);
  const gBook = gLab.append('g').attr('opacity', 0);
  const gDoor = gLab.append('g').attr('opacity', 0);
  const gNotes = gLab.append('g');
  const gGroups = L('s-groups');
  const gRoute = L('s-route');
  const gAgents = svg.append('g').attr('class', 's-agents');
  const gTravel = svg.append('g').attr('class', 's-travel');

  // Mission grid: 898 squares, 198 lit. Squares are spread evenly; they are not in task order.
  const total = 898, lit = 198;
  const seed = mulberry(7);
  const order = Array.from({ length: total }, (_, i) => i).sort(() => seed() - 0.5);
  const litSet = new Set(order.slice(0, lit));
  gGrid.selectAll('rect').data(Array.from({ length: total }, (_, i) => i)).join('rect')
    .attr('x', (i) => GRID.x + (i % GRID.cols) * GRID.step).attr('y', (i) => GRID.y + Math.floor(i / GRID.cols) * GRID.step)
    .attr('width', GRID.step - 3).attr('height', GRID.step - 3).attr('rx', 2)
    .attr('fill', (i) => (litSet.has(i) ? ACCENT : FAINT));

  // Sandbox
  gSandbox.append('rect').attr('x', SANDBOX.x).attr('y', SANDBOX.y).attr('width', SANDBOX.w).attr('height', SANDBOX.h).attr('rx', 14)
    .attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '6 5');
  gSandbox.append('text').attr('x', SANDBOX.x + 4).attr('y', SANDBOX.y - 16).attr('class', 'w-label').text('Sandbox');
  gSandbox.append('path').attr('class', 'lib-path').attr('d', `M${SANDBOX.x + SANDBOX.w},500 C850,480 880,500 ${LIB.x},500`)
    .attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);

  // Cells: 4 rows of 5
  gCells.selectAll('rect').data(Array.from({ length: N }, (_, i) => i)).join('rect')
    .attr('x', (i) => cellCenter(i).x - CELL.w / 2).attr('y', (i) => cellCenter(i).y - CELL.h / 2)
    .attr('width', CELL.w).attr('height', CELL.h).attr('rx', 8)
    .attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '4 3');

  // Library box (Artifactory)
  gLib.append('rect').attr('class', 'lib-box').attr('x', LIB.x).attr('y', LIB.y).attr('width', LIB.w).attr('height', LIB.h).attr('rx', 12)
    .attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  gLib.append('text').attr('x', LIB.x + LIB.w / 2).attr('y', LIB.y + 70).attr('text-anchor', 'middle').attr('class', 'w-title').text('Artifactory');
  gLib.append('text').attr('class', 'lib-sub').attr('x', LIB.x + LIB.w / 2).attr('y', LIB.y + LIB.h + 34).attr('text-anchor', 'middle').attr('class', 'w-note lib-sub')
    .text('The library with software tools for the agents');
  // A second door that opens on the rebuilt library (frame 7, step 2)
  gDoor.append('rect').attr('x', LIB.x + LIB.w - 8).attr('y', LIB.y + LIB.h / 2 - 22).attr('width', 16).attr('height', 44).attr('rx', 3)
    .attr('fill', ACCENT);

  // Open book (the library, frames 4 to 6)
  gBook.append('path').attr('d', `M${BOOK.x},${BOOK.y - 60} C${BOOK.x - 40},${BOOK.y - 74} ${BOOK.x - 90},${BOOK.y - 70} ${BOOK.x - 110},${BOOK.y - 60} L${BOOK.x - 110},${BOOK.y + 60} C${BOOK.x - 90},${BOOK.y + 50} ${BOOK.x - 40},${BOOK.y + 46} ${BOOK.x},${BOOK.y + 60} Z`)
    .attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  gBook.append('path').attr('d', `M${BOOK.x},${BOOK.y - 60} C${BOOK.x + 40},${BOOK.y - 74} ${BOOK.x + 90},${BOOK.y - 70} ${BOOK.x + 110},${BOOK.y - 60} L${BOOK.x + 110},${BOOK.y + 60} C${BOOK.x + 90},${BOOK.y + 50} ${BOOK.x + 40},${BOOK.y + 46} ${BOOK.x},${BOOK.y + 60} Z`)
    .attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  gBook.append('text').attr('x', BOOK.x).attr('y', BOOK.y + 98).attr('text-anchor', 'middle').attr('class', 'w-label').text('Artifactory');

  // Wall: one rectangle that reshapes between frames
  const wallRect = gWall.append('rect').attr('rx', 22).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);
  const wallLabel = gWall.append('text').attr('class', 'w-label strong').text('Inside OpenAI');
  const wallFlash = gWall.append('circle').attr('r', 0).attr('fill', '#C9A4D2').attr('opacity', 0);

  // Ordering desk and the internet (frame 5)
  const bookF5 = apply(LAB.pulled, BOOK.x, BOOK.y);
  const DESK = { x: bookF5.x + 96, y: bookF5.y - 96, w: 92, h: 44 };
  const desk = gNet.append('rect').attr('x', DESK.x).attr('y', DESK.y).attr('width', DESK.w).attr('height', DESK.h).attr('rx', 8)
    .attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  gNet.append('text').attr('x', DESK.x + DESK.w / 2).attr('y', DESK.y - 12).attr('text-anchor', 'middle').attr('class', 'w-note').text('Ordering desk');
  const NET = G.net;
  gNet.append('path').attr('d', portrait
      ? `M${DESK.x + DESK.w / 2},${DESK.y + DESK.h} C${DESK.x + 60},640 ${DESK.x},780 ${DESK.x - 20},${NET.y}`
      : `M${DESK.x + DESK.w},${DESK.y + DESK.h / 2} C980,${DESK.y + 20} 1020,520 ${NET.x},520`)
    .attr('fill', 'none').attr('stroke', LINE).attr('stroke-width', 1).attr('stroke-dasharray', '3 4');
  gNet.append('rect').attr('x', NET.x).attr('y', NET.y).attr('width', NET.w).attr('height', NET.h).attr('rx', 22).attr('fill', '#FAFAF8').attr('stroke', LINE);
  gNet.append('text').attr('x', NET.labelX).attr('y', NET.labelY).attr('class', 'w-label strong').text('The internet');
  const SITES = G.SITES;
  gNet.selectAll('rect.site').data(SITES).join('rect').attr('class', 'site')
    .attr('x', (d) => d.x - 40).attr('y', (d) => d.y - 24).attr('width', 80).attr('height', 48).attr('rx', 6)
    .attr('fill', '#fff').attr('stroke', LINE);

  // Groups (frame 6)
  const GROUPS = [
    { name: 'Hunting for flaws', ...G.GROUPS[0], ids: FLAWS },
    { name: 'Searching for keys', ...G.GROUPS[1], ids: KEYS },
    { name: 'Refused', ...G.GROUPS[2], ids: REFUSED },
  ];
  gGroups.selectAll('text').data(GROUPS).join('text').attr('x', (d) => d.x).attr('y', (d) => d.y - 88).attr('text-anchor', 'middle')
    .attr('class', (d) => (d.name === 'Refused' ? 'w-label muted' : 'w-label strong')).text((d) => d.name);
  const groupPos = new Map<number, { x: number; y: number }>();
  for (const g of GROUPS) g.ids.forEach((id, k) => {
    const r = 20 * Math.sqrt(k + 0.5), a = k * 2.39996;
    groupPos.set(id, { x: g.x + r * Math.cos(a), y: g.y + r * Math.sin(a) });
  });

  // Frame 7 systems
  const sysG = gRoute.selectAll('g.sys').data(Object.entries(SYS)).join('g').attr('class', 'sys');
  sysG.append('rect').attr('class', 'sys-box').attr('x', (d) => d[1].x).attr('y', (d) => d[1].y).attr('width', (d) => d[1].w).attr('height', (d) => d[1].h)
    .attr('rx', 14).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  sysG.append('text').attr('class', 'w-title sys-name').attr('x', (d) => d[1].x + d[1].w / 2).attr('y', (d) => d[1].y + d[1].h / 2 + 9).attr('text-anchor', 'middle').text((d) => d[1].name);
  const facts = (frames.find((f) => f.scene === 'route')?.facts ?? []);
  const factPos: Record<string, { x: number; y: number }> = G.factPos;
  const factG = gRoute.append('g');
  (['modal', 'hugging-face', 'openai'] as const).forEach((sys) => {
    const g = factG.append('g').attr('class', `facts facts-${sys}`).attr('opacity', 0);
    facts.filter((f) => f.system === sys).forEach((f, k) =>
      g.append('text').attr('class', 'w-note').attr('x', factPos[sys].x).attr('y', factPos[sys].y + k * 30).text(f.text));
  });
  const trails = gRoute.append('g').attr('class', 'trails');
  const routePaths = ROUTES.map((d) => (d ? trails.append('path').attr('d', d).attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 2).attr('opacity', 0) : null));

  // Agents: 20 dots that persist through frames 1 to 6
  const agents = gAgents.selectAll('circle').data(Array.from({ length: N }, (_, i) => i)).join('circle')
    .attr('r', 0).attr('fill', AGENT).attr('stroke', '#fff').attr('stroke-width', 1)
    .attr('cx', C.x).attr('cy', C.y);

  // ---------- per-frame scene state ----------

  const phyllo = (cx: number, cy: number, s: number) => (i: number) => {
    const r = s * Math.sqrt(i + 0.5), a = i * 2.39996;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  const insideSandbox = (i: number) => {
    const c = cellCenter(i);
    const j = mulberry(i + 11);
    return { x: c.x + (j() - 0.5) * 30, y: c.y + (j() - 0.5) * 30 };
  };

  interface State {
    camera: [number, number, number, number];
    lab: T;
    agent: (i: number) => { x: number; y: number; r: number; fill: string; opacity: number };
    show: Partial<Record<'grid' | 'sandbox' | 'cells' | 'lib' | 'book' | 'door' | 'wall' | 'net' | 'groups' | 'route', number>>;
    wall?: { x: number; y: number; w: number; h: number };
  }

  const STATES: Record<string, State> = {
    split: { camera: CAM.split, lab: LAB.base, agent: (i) => ({ ...phyllo(C.x, C.y, 26)(i), r: 9, fill: AGENT, opacity: 1 }), show: {} },
    mission: { camera: CAM.mission, lab: LAB.base, agent: (i) => ({ ...phyllo(590, 500, 16)(i), r: 7, fill: AGENT, opacity: 1 }), show: { grid: 1 } },
    wall: { camera: CAM.wall, lab: LAB.base, agent: (i) => ({ ...insideSandbox(i), r: 9, fill: AGENT, opacity: 1 }), show: { sandbox: 1, lib: 1 } },
    notes: { camera: CAM.notes, lab: LAB.base, agent: (i) => ({ ...cellCenter(i), r: 9, fill: AGENT, opacity: 1 }), show: { cells: 1, book: 1 } },
    letters: {
      camera: CAM.letters, lab: LAB.pulled,
      agent: (i) => ({ ...apply(LAB.pulled, cellCenter(i).x, cellCenter(i).y), r: 6, fill: LIT.includes(i) ? ACCENT : AGENT, opacity: 1 }),
      show: { cells: 1, book: 1, wall: 1, net: 1 }, wall: { x: 180, y: 300, w: 760, h: 460 },
    },
    organize: {
      camera: CAM.organize, lab: LAB.pulled,
      agent: (i) => ({ ...groupPos.get(i)!, r: 9, fill: REFUSED.includes(i) ? GREY : AGENT, opacity: 1 }),
      show: { cells: 0.35, book: 0.35, groups: 1 }, wall: { x: 180, y: 300, w: 760, h: 460 },
    },
    route: {
      camera: CAM.route, lab: LAB.far,
      agent: (i) => ({ ...apply(LAB.far, cellCenter(i).x, cellCenter(i).y), r: 4, fill: REFUSED.includes(i) ? GREY : AGENT, opacity: 1 }),
      show: { cells: 1, lib: 1, wall: 1, route: 1 }, wall: { x: 80, y: 120, w: 820, h: 760 },
    },
  };
  const QUIET = { camera: CAM.route, lab: LAB.far, agent: (i: number) => ({ ...apply(LAB.far, cellCenter(i).x, cellCenter(i).y), r: 4, fill: AGENT, opacity: 0 }), show: {} } as State;

  const layers: Record<string, Selection<SVGGElement, unknown, null, undefined>> = {
    grid: gGrid as any, sandbox: gSandbox as any, cells: gCells as any, lib: gLib as any, book: gBook as any, door: gDoor as any,
    wall: gWall as any, net: gNet as any, groups: gGroups as any, route: gRoute as any,
  };

  function applyState(st: State, animate: boolean) {
    const tr = (sel: any, ms = MOVE) => (animate && !RM ? sel.transition().duration(ms).ease(easeCubicInOut) : sel);
    const from = (svg.attr('viewBox') || '').split(' ').map(Number);
    if (animate && !RM && from.length === 4) {
      svg.transition().duration(MOVE).ease(easeCubicInOut).attrTween('viewBox', () => {
        const f = interpolate(from, st.camera);
        return (t: number) => f(t).join(' ');
      });
    } else svg.attr('viewBox', st.camera.join(' '));
    tr(gLab).attr('transform', `translate(${st.lab.tx},${st.lab.ty}) scale(${st.lab.k})`);
    for (const [k, g] of Object.entries(layers)) tr(g, 700).attr('opacity', st.show[k as keyof State['show']] ?? 0);
    tr(gLib.select('.lib-sub'), 500).attr('opacity', st.lab.k < 0.5 ? 0 : 1);
    if (st.wall) {
      tr(wallRect).attr('x', st.wall.x).attr('y', st.wall.y).attr('width', st.wall.w).attr('height', st.wall.h);
      tr(wallLabel).attr('x', st.wall.x + 22).attr('y', st.wall.y + 38);
    }
    tr(agents).attr('cx', (i: number) => st.agent(i).x).attr('cy', (i: number) => st.agent(i).y)
      .attr('r', (i: number) => st.agent(i).r).attr('fill', (i: number) => st.agent(i).fill).attr('opacity', (i: number) => st.agent(i).opacity);
  }

  // ---------- frames ----------

  function renderCopy(f: Frame, stepText?: { text: string; sources: string[] }) {
    const body = stepText ?? (f.text ? { text: f.text, sources: f.sources } : null);
    const intro = f.scene === 'split' && input.intro ? `<p class="frame-intro">${escapeHtml(input.intro)}</p>` : '';
    copy.innerHTML = `${intro}
      ${f.label ? `<p class="frame-kicker">${escapeHtml(f.label)}</p>` : ''}
      <h2 class="frame-head${f.scene === 'irony' ? ' display' : ''}">${escapeHtml(f.headline)}</h2>
      ${body ? paras(body.text) : ''}
      ${f.scene === 'response' ? `<p class="frame-actions"><button type="button" class="link-btn sources-btn" aria-expanded="false">Sources</button></p>
        <ol class="source-list" hidden>${input.sources.map((s) => `<li><a href="${s.url}">${escapeHtml(s.title)}</a>. ${escapeHtml(s.publisher)}.</li>`).join('')}</ol>
        <button type="button" class="btn-primary next-escape">Next escape</button>` : ''}`;
    copy.querySelector('.sources-btn')?.addEventListener('click', (e) => {
      const b = e.currentTarget as HTMLElement;
      const list = copy.querySelector('.source-list') as HTMLElement;
      list.hidden = !list.hidden;
      b.setAttribute('aria-expanded', String(!list.hidden));
    });
    copy.querySelector('.next-escape')?.addEventListener('click', close);
  }

  function show(i: number, animate = true) {
    beatToken++;
    svg.selectAll('*').interrupt('beat');
    gTravel.selectAll('*').remove();
    index = Math.max(0, Math.min(frames.length - 1, i));
    const f = frames[index];
    const quiet = ['irony', 'noticed', 'response'].includes(f.scene);
    root.classList.toggle('quiet', quiet);
    count.textContent = `${index + 1} of ${frames.length}`;
    prev.disabled = index === 0;
    next.hidden = index === frames.length - 1;
    controls.hidden = f.scene !== 'route';
    dateEl.textContent = '';
    caption.textContent = f.caption ?? '';
    renderCopy(f);
    if (RM && animate) {
      // Cross-fade instead of moving.
      stageEl.style.opacity = '0';
      copy.style.opacity = '0';
      requestAnimationFrame(() => { stageEl.style.opacity = ''; copy.style.opacity = ''; });
    }
    applyState(STATES[f.scene] ?? QUIET, animate);
    resetBeats(f.scene);
    const token = beatToken;
    window.setTimeout(() => { if (token === beatToken) runBeat(f, token); }, animate && !RM ? MOVE : 0);
  }

  function resetBeats(scene: string) {
    gNotes.selectAll('*').remove();
    if (scene !== 'route') {
      gDoor.attr('opacity', 0);
      routePaths.forEach((p) => p?.attr('opacity', 0));
      sysG.select('rect').attr('fill', '#fff');
      sysG.select('text').style('fill', INK);
      factG.selectAll('g.facts').attr('opacity', 0);
    }
  }

  // One-off animations that play after the camera arrives.
  function runBeat(f: Frame, token: number) {
    const live = () => token === beatToken;
    const d = (ms: number) => (RM ? 0 : ms);
    if (f.scene === 'notes') notesBeat(f, d);
    if (f.scene === 'letters') {
      // An envelope goes to the desk, gets stamped, crosses the wall and lands on a site.
      const from = apply(LAB.pulled, cellCenter(LIT[2]).x, cellCenter(LIT[2]).y);
      const sendOne = (site: { x: number; y: number }, delay: number, flash: boolean) => {
        if (!live()) return;
        const toSite = portrait
          ? `C${DESK.x + DESK.w / 2 + 40},${DESK.y + 200} ${site.x},${site.y - 200} ${site.x},${site.y - 24}`
          : `C${DESK.x + 160},${DESK.y - 40} ${site.x - 160},${site.y} ${site.x - 40},${site.y}`;
        const route = gTravel.append('path').attr('fill', 'none')
          .attr('d', `M${from.x},${from.y} C${from.x + 120},${from.y - 120} ${DESK.x - 60},${DESK.y - 70} ${DESK.x + DESK.w / 2},${DESK.y} ${toSite}`);
        const env = envelope(gTravel);
        along(env, route.node()!, delay, d(flash ? 2600 : 1300), () => {
          env.transition('beat').duration(d(300)).attr('opacity', 0);
        });
        if (flash) {
          desk.transition('beat').delay(delay + d(1000)).duration(d(150)).attr('fill', '#EDE3F0').transition().duration(d(300)).attr('fill', '#fff');
          wallFlash.attr('cx', portrait ? DESK.x + 60 : 940).attr('cy', portrait ? 760 : DESK.y - 10).attr('r', 0).attr('opacity', 0)
            .transition('beat').delay(delay + d(1500)).duration(d(200)).attr('r', 26).attr('opacity', 0.8)
            .transition().duration(d(500)).attr('r', 40).attr('opacity', 0);
        }
      };
      sendOne(SITES[0], d(200), true);
      SITES.slice(1).forEach((s, k) => window.setTimeout(() => sendOne(s, 0, false), RM ? 0 : 3000 + k * 450));
    }
    if (f.scene === 'route') routeSteps(f, token);
  }


  // ---------- frame 4: notes passed through the book ----------

  // A route from a cell to the book that leaves the cell on its right side,
  // runs along the gaps between cells (never across one) and curves to the book.
  function noteRoute(id: number, k: number, target: { x: number; y: number }) {
    const c = id % CELL.cols, r = Math.floor(id / CELL.cols);
    const x0 = SANDBOX.x + c * (CELL.w + CELL.gx), y0 = SANDBOX.y + r * (CELL.h + CELL.gy);
    const xr = x0 + CELL.w, cy = y0 + CELL.h / 2;
    const xv = c < CELL.cols - 1 ? xr + CELL.gx / 2 : xr + 12;
    const yh = r === 0 ? SANDBOX.y - 12 - (k % 3) * 2 : y0 - CELL.gy / 2 + ((k % 3) - 1) * 2;
    const xR = SANDBOX.x + SANDBOX.w + 18;
    const R = 4;
    return `M${xr},${cy} L${xv - R},${cy} Q${xv},${cy} ${xv},${cy - R} L${xv},${yh + R} Q${xv},${yh} ${xv + R},${yh} ` +
      `L${xR},${yh} C${xR + 90},${yh} ${target.x - 110},${target.y} ${target.x},${target.y}`;
  }

  function notesBeat(f: Frame, d: (ms: number) => number) {
    const stamp = gNotes.append('g').attr('transform', `translate(${SANDBOX.x + SANDBOX.w + 40},${SANDBOX.y - 52})`);
    stamp.append('rect').attr('x', -4).attr('y', -26).attr('width', 112).attr('height', 38).attr('rx', 6).attr('fill', '#fff').attr('stroke', ACCENT);
    const stampText = stamp.append('text').attr('x', 52).attr('y', 0).attr('text-anchor', 'middle').attr('class', 'w-stamp').text('May 12');

    // Writing lines on the book's pages: 10 per page, 2 per note.
    const lines = Array.from({ length: 20 }, (_, i) => {
      const left = i < 10;
      const row = i % 10;
      const x1 = left ? BOOK.x - 98 : BOOK.x + 16;
      const len = 62 + ((i * 37) % 22);
      return { x1, x2: x1 + len, y: BOOK.y - 46 + row * 10.5 };
    });
    const lineSel = gNotes.selectAll('line.writing').data(lines).join('line').attr('class', 'writing')
      .attr('x1', (l) => l.x1).attr('y1', (l) => l.y).attr('x2', (l) => (RM ? l.x2 : l.x1)).attr('y2', (l) => l.y)
      .attr('stroke', ACCENT).attr('stroke-width', 2.5).attr('stroke-linecap', 'round');
    const write = (i: number, at: number) =>
      lineSel.filter((_l, j) => j === i).transition('beat').delay(at).duration(d(350)).attr('x2', (l) => l.x2);

    // Who writes when: one agent asks, the others read and answer in waves.
    const waves = [[0], [3, 6, 8], [9, 11, 13], [15, 17, 19]];
    const paths = new Map<number, SVGPathElement>();
    let k = 0;
    waves.flat().forEach((id) => {
      const target = { x: BOOK.x - 110, y: lines[k * 2].y < BOOK.y + 50 ? lines[k * 2].y : BOOK.y };
      const p = gNotes.append('path').attr('d', noteRoute(id, k, target)).attr('fill', 'none')
        .attr('stroke', ACCENT).attr('stroke-width', 1).attr('stroke-dasharray', '3 4').attr('opacity', RM ? 0.85 : 0);
      paths.set(id, p.node()!);
      k++;
    });

    const bubble = gNotes.append('g').attr('opacity', RM ? 1 : 0);
    const first = lines[0];
    bubble.append('path').attr('d', `M${first.x1 + 20},${first.y - 4} C${first.x1 + 20},${first.y - 22} ${first.x1 - 10},${first.y - 30} ${first.x1 - 10},${first.y - 44}`)
      .attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1);
    bubble.append('rect').attr('x', first.x1 - 150).attr('y', first.y - 84).attr('width', 270).attr('height', 44).attr('rx', 8).attr('fill', '#fff').attr('stroke', ACCENT);
    bubble.append('text').attr('x', first.x1 - 134).attr('y', first.y - 55).attr('class', 'w-note ink').text(f.note ?? '');

    if (RM) {
      agents.filter((x: number) => waves.flat().includes(x)).attr('fill', ACCENT);
      stampText.text('May 13');
      return;
    }
    let t = 200;
    let line = 0;
    waves.forEach((wave, w) => {
      // The cells in this wave light up and send their notes.
      wave.forEach((id, j) => {
        const at = t + j * 160;
        agents.filter((x: number) => x === id).transition('beat').delay(at).duration(250).attr('fill', ACCENT);
        const p = paths.get(id)!;
        select(p).transition('beat').delay(at + 150).duration(900).attr('opacity', 0.85);
        const note = gNotes.append('rect').attr('width', 12).attr('height', 9).attr('rx', 1.5).attr('fill', ACCENT).attr('opacity', 0);
        along(note.attr('x', -6).attr('y', -4.5) as any, p, at + 150, 900, () => note.remove());
        write(line++, at + 1050);
        write(line++, at + 1250);
      });
      const landed = t + (wave.length - 1) * 160 + 1050;
      if (w === 0) {
        bubble.transition('beat').delay(landed + 100).duration(400).attr('opacity', 1);
        stampText.transition('beat').delay(landed + 600).duration(160).attr('transform', 'scale(1,0)')
          .on('end', () => { stampText.text('May 13'); }).transition().duration(160).attr('transform', 'scale(1,1)');
      }
      // A faint pulse runs back out to the next wave of cells: they read the notes.
      const nextWave = waves[w + 1];
      if (nextWave) {
        nextWave.forEach((id) => {
          const pulse = gNotes.append('circle').attr('r', 7).attr('fill', ACCENT).attr('opacity', 0);
          alongReverse(pulse, paths.get(id)!, landed + 700, 900);
        });
      }
      t = landed + 1700;
    });
  }

  // ---------- frame 7: step by step ----------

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
      setStep(step, animate);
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

  // The agents from the two working groups travel as a loose flock. The
  // refusers stay in their cells, in grey, for the whole frame.
  const MOVERS = [...FLAWS, ...KEYS];
  const cellPos = (i: number) => apply(LAB.far, cellCenter(i).x, cellCenter(i).y);
  const flockOffset = (j: number) => {
    const rr = 15 * Math.sqrt(j + 0.5), a = j * 2.39996;
    const jit = mulberry(j + 91);
    return { x: rr * Math.cos(a) + (jit() - 0.5) * 10, y: rr * Math.sin(a) + (jit() - 0.5) * 10 };
  };
  let curStep = 0;
  const whereAt = (k: number, i: number, j: number) => {
    const g = G.gather[k];
    if (!g) return cellPos(i);
    const o = flockOffset(j);
    return { x: g.x + o.x, y: g.y + o.y };
  };

  // Draw the scene for step k: earlier steps are done, step k animates.
  function setStep(k: number, animate: boolean) {
    const d = (ms: number) => (animate && !RM ? ms : 0);
    const prevStep = curStep;
    curStep = k;
    const steps = frames[index].steps ?? [];
    dateEl.textContent = steps[k]?.date ?? '';
    // Door: shut on step 1, open from step 2.
    gDoor.interrupt().transition().duration(d(400)).attr('opacity', k >= 1 ? 1 : 0);
    // Systems taken over fill purple; their text turns Light Lilac (9.7:1 on Bright Purple).
    const taken = { modal: k >= 2, 'hugging-face': k >= 3, openai: k >= 4 } as Record<string, boolean>;
    sysG.select('rect').transition().duration(d(600)).attr('fill', (e: any) => (taken[e[0]] ? ACCENT : '#fff'));
    // Set as a style: the text's CSS class would override a fill attribute.
    sysG.select('text').transition().duration(d(600)).style('fill', (e: any) => (taken[e[0]] ? LILAC : INK));
    (['modal', 'hugging-face', 'openai'] as const).forEach((sy) =>
      factG.select(`.facts-${sy}`).transition().duration(d(500)).delay(taken[sy] && k === { modal: 2, 'hugging-face': 3, openai: 4 }[sy] ? d(1400) : 0).attr('opacity', taken[sy] ? 1 : 0));
    // Trails: earlier routes faint, the current one draws.
    routePaths.forEach((p, j) => {
      if (!p) return;
      const len = (p.node() as SVGPathElement).getTotalLength();
      if (j < k) p.interrupt().attr('stroke-dasharray', null).attr('stroke-dashoffset', null).transition().duration(d(400)).attr('opacity', 0.16);
      else if (j === k) {
        p.interrupt().attr('opacity', 0.24).attr('stroke-dasharray', `${len} ${len}`).attr('stroke-dashoffset', animate && !RM ? len : 0)
          .transition().duration(d(1700)).ease(easeCubicOut).attr('stroke-dashoffset', 0);
      } else p.interrupt().attr('opacity', 0);
    });
    if (k === 0) {
      const box = gLib.select('rect.lib-box');
      box.interrupt().attr('fill', '#fff').transition().duration(d(150)).attr('fill', '#EDE3F0').transition().duration(d(500)).attr('fill', '#fff');
    }
    if (k === 4) {
      wallFlash.attr('cx', WALL_CROSS.x).attr('cy', WALL_CROSS.y).attr('r', 0).attr('opacity', 0)
        .transition().delay(d(800)).duration(d(200)).attr('r', 30).attr('opacity', 0.8).transition().duration(d(600)).attr('r', 46).attr('opacity', 0);
    }

    // Refusers: grey, in their cells.
    agents.filter((i: number) => REFUSED.includes(i)).interrupt('flock').attr('fill', GREY).attr('r', 4)
      .attr('cx', (i: number) => cellPos(i).x).attr('cy', (i: number) => cellPos(i).y).attr('opacity', 1);

    const movers = agents.filter((i: number) => MOVERS.includes(i));
    movers.interrupt('flock').attr('opacity', 1).attr('r', k === 0 ? 4 : 5).attr('fill', k === 0 ? AGENT : ACCENT);
    const sequential = animate && !RM && k === prevStep + 1 && k >= 1 && !!routePaths[k];
    if (!sequential) {
      // Jump or step back: an eased move straight to where the agents are at step k.
      movers.transition('flock').duration(d(900)).delay((i: number) => d(MOVERS.indexOf(i) * 18)).ease(easeCubicInOut)
        .attr('cx', (i: number) => whereAt(k, i, MOVERS.indexOf(i)).x).attr('cy', (i: number) => whereAt(k, i, MOVERS.indexOf(i)).y);
      return;
    }
    // Next step: the flock travels the route, slightly out of step, never in single file.
    const path = routePaths[k]!.node() as SVGPathElement;
    const len = path.getTotalLength();
    const p0 = path.getPointAtLength(0);
    const p1 = path.getPointAtLength(len);
    movers.each(function (i: number) {
      const j = MOVERS.indexOf(i);
      const el = select(this as SVGCircleElement);
      const start = { x: +el.attr('cx'), y: +el.attr('cy') };
      const end = whereAt(k, i, j);
      const from = { x: start.x - p0.x, y: start.y - p0.y };
      const to = { x: end.x - p1.x, y: end.y - p1.y };
      const jit = mulberry(j * 7 + k);
      const delay = jit() * 380;
      const dur = 1500 + jit() * 500;
      const wob = (jit() - 0.5) * 18;
      el.transition('flock').delay(delay).duration(dur).ease(easeCubicInOut).tween('flock', () => (t: number) => {
        const pt = path.getPointAtLength(len * t);
        const w = Math.sin(t * Math.PI) * wob;
        el.attr('cx', pt.x + from.x + (to.x - from.x) * t + w).attr('cy', pt.y + from.y + (to.y - from.y) * t - w);
      });
    });
  }

  // ---------- open, close, navigate ----------

  function close() {
    beatToken++;
    root.classList.add('closing');
    const done = () => {
      root.hidden = true;
      root.innerHTML = '';
      root.classList.remove('closing', 'quiet', 'opening');
      document.documentElement.classList.remove('story-open');
      window.removeEventListener('keydown', onKey);
      opts.onClose();
    };
    if (RM) done(); else window.setTimeout(done, 300);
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
      window.setTimeout(() => {
        agents.attr('fill', AGENT).transition().duration(MOVE).ease(easeCubicOut).delay((i: number) => i * 20)
          .attr('cx', (i: number) => phyllo(C.x, C.y, 26)(i).x).attr('cy', (i: number) => phyllo(C.x, C.y, 26)(i).y).attr('r', 9).attr('opacity', 1);
      }, 1050);
      (root.querySelector('.story-next') as HTMLElement).focus({ preventScroll: true });
      return;
    }
  }
  show(index, false);
  (root.querySelector('.story-next') as HTMLElement).focus({ preventScroll: true });
}

// ---------- helpers ----------

function envelope(parent: Selection<SVGGElement, unknown, null, undefined>) {
  const g = parent.append('g');
  g.append('rect').attr('x', -13).attr('y', -9).attr('width', 26).attr('height', 18).attr('rx', 2).attr('fill', '#fff').attr('stroke', ACCENT).attr('stroke-width', 1.5);
  g.append('path').attr('d', 'M-13,-9 L0,2 L13,-9').attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1.5);
  return g;
}

/** Move an element along a path, eased. */
function along(el: Selection<any, unknown, null, undefined>, path: SVGPathElement, delay: number, ms: number, end?: () => void, isCircle = false) {
  const len = path.getTotalLength();
  const place = (t: number) => {
    const p = path.getPointAtLength(len * t);
    if (isCircle) el.attr('cx', p.x).attr('cy', p.y); else el.attr('transform', `translate(${p.x},${p.y})`);
  };
  place(0);
  if (ms === 0) { place(1); end?.(); return; }
  el.attr('opacity', 0).transition('beat').delay(delay).duration(1).attr('opacity', 1)
    .transition().duration(ms).ease(easeCubicInOut).tween('along', () => (t: number) => place(t))
    .on('end', () => end?.());
}

/** A faint pulse travelling a path backwards: from the book out to a cell. */
function alongReverse(el: Selection<SVGCircleElement, unknown, null, undefined>, path: SVGPathElement, delay: number, ms: number) {
  const len = path.getTotalLength();
  const place = (t: number) => { const p = path.getPointAtLength(len * (1 - t)); el.attr('cx', p.x).attr('cy', p.y); };
  place(0);
  el.transition('beat').delay(delay).duration(1).attr('opacity', 0.35)
    .transition().duration(ms).ease(easeCubicInOut).tween('back', () => (t: number) => place(t))
    .transition().duration(200).attr('opacity', 0).remove();
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function mulberry(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
