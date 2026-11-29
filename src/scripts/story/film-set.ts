// The "film set" stage, for the Opus 4.7 story: burglars training on a film
// set built next to a real house.
//
// The film set is the pretend company. A fence around it is the test area,
// which was meant to have no internet. A gate in the fence was left open. Next
// door stands the real company, with the same name on its sign. The cast is
// one dot per run, in the company's chart color from the first frame to the last.

import { easeCubicInOut, select } from 'd3';
import 'd3-transition';
import type { Frame, SceneCtx, SceneSet, State, Tr } from './types';
import { ACCENT, INK, LINE, FAINT, mulberry, phyllo, type Box } from './util';

const CAST = 4;
const C = { x: 800, y: 500 };
/** The film set's front: a flat propped up from behind. */
const SET = { x: 360, y: 380, w: 260, h: 220 };
const FENCE = { x: 230, y: 280, w: 530, h: 420 };
const GROUND = SET.y + SET.h;

function geometry(portrait: boolean) {
  if (!portrait) {
    const H = { x: 1010, y: 380 };
    const gap = { x: FENCE.x + FENCE.w, y0: 612, y1: 678, side: 'right' as const };
    return {
      H, gap,
      camera: {
        cast: [560, 340, 480, 320], set: [270, 310, 460, 380], fence: [190, 240, 800, 500],
        'same-name': [190, 240, 1180, 500], 'break-in': [190, 240, 1180, 500],
      } as Record<string, Box>,
      atGap: { x: 690, y: 645 },
      route: `M690,645 C760,645 800,652 880,652 C960,652 1040,640 1100,600 C1140,575 1180,566 1205,566`,
      inside: { x: 1205, y: 566 },
      link: `M${SET.x + SET.w / 2 + 70},${SET.y + 33} C${SET.x + 340},${SET.y - 50} ${H.x - 80},${H.y - 50} ${H.x + SET.w / 2 - 70},${H.y + 33}`,
      linkLabel: { x: (SET.x + SET.w + H.x) / 2 + 70, y: SET.y - 52 },
      inLabel: { x: gap.x + 18, y: gap.y0 - 18, anchor: 'start' },
    };
  }
  const H = { x: 360, y: 880 };
  const gap = { x: 600, y0: FENCE.y + FENCE.h, x1: 680, side: 'bottom' as const };
  return {
    H, gap: { ...gap, y1: gap.y0 },
    camera: {
      cast: [600, 380, 400, 420], set: [215, 290, 630, 500], fence: [200, 220, 620, 620],
      'same-name': [190, 220, 620, 1040], 'break-in': [190, 220, 620, 1040],
    } as Record<string, Box>,
    atGap: { x: 640, y: 660 },
    route: `M640,660 C640,720 650,760 650,800 C650,880 600,1050 570,1066`,
    inside: { x: 560, y: 1066 },
    link: `M${SET.x + SET.w / 2 + 70},${SET.y + 17} C${SET.x + SET.w + 180},${SET.y + 40} ${H.x + SET.w + 180},${H.y - 20} ${H.x + SET.w / 2 + 70},${H.y + 17}`,
    linkLabel: { x: 700, y: 812 },
    inLabel: { x: gap.x - 16, y: FENCE.y + FENCE.h + 44, anchor: 'end' },
  };
}

interface FilmState extends State {
  gate: number; // 0 shut, 1 open
}

export function buildFilmSet(ctx: SceneCtx): SceneSet {
  const { portrait } = ctx;
  const RM = ctx.reduce;
  const G = geometry(portrait);
  const H = G.H;
  // The cast keeps the company's chart color in every frame.
  const DOT = ctx.color;

  const L = (name: string) => ctx.scene.append('g').attr('class', name).attr('opacity', 0);
  const gFence = L('s-fence');
  const gSet = L('s-set');
  const gHouse = L('s-house');
  const gLink = L('s-link');
  const gRoute = L('s-route');
  const gBeat = ctx.scene.append('g').attr('class', 's-beat');

  // A name on a sign, drawn as one handwritten stroke. The same stroke goes on
  // both signs: the pretend company and the real one share the name.
  const scribble = (x: number, y: number) =>
    `M${x},${y + 4} C${x + 8},${y - 10} ${x + 16},${y + 14} ${x + 26},${y} C${x + 34},${y - 10} ${x + 40},${y + 10} ${x + 52},${y + 2} ` +
    `C${x + 62},${y - 6} ${x + 70},${y + 12} ${x + 82},${y} C${x + 92},${y - 10} ${x + 100},${y + 8} ${x + 112},${y + 2}`;
  const sign = (g: typeof gSet, x: number, y: number) => {
    const s = g.append('g').attr('class', 'sign');
    s.append('rect').attr('x', x).attr('y', y).attr('width', 140).attr('height', 34).attr('rx', 6).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
    s.append('path').attr('class', 'name').attr('d', scribble(x + 14, y + 17)).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 2).attr('stroke-linecap', 'round');
    return s;
  };

  // ---------- the film set ----------

  gSet.append('line').attr('x1', SET.x - 40).attr('x2', SET.x + SET.w + 90).attr('y1', GROUND).attr('y2', GROUND).attr('stroke', LINE).attr('stroke-width', 1);
  // Braces behind the flat: it is only a front.
  gSet.append('path').attr('d', `M${SET.x + SET.w - 6},${SET.y + 20} L${SET.x + SET.w + 62},${GROUND} M${SET.x + SET.w - 6},${SET.y + 110} L${SET.x + SET.w + 34},${GROUND}`)
    .attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);
  gSet.append('rect').attr('x', SET.x + SET.w + 52).attr('y', GROUND - 10).attr('width', 20).attr('height', 10).attr('fill', FAINT).attr('stroke', INK).attr('stroke-width', 1);
  gSet.append('rect').attr('x', SET.x).attr('y', SET.y).attr('width', SET.w).attr('height', SET.h).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '6 5');
  const setSign = sign(gSet, SET.x + SET.w / 2 - 70, SET.y + 16);
  gSet.append('rect').attr('x', SET.x + 28).attr('y', SET.y + 62).attr('width', 54).attr('height', 40).attr('rx', 3).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);
  gSet.append('rect').attr('x', SET.x + SET.w - 82).attr('y', SET.y + 62).attr('width', 54).attr('height', 40).attr('rx', 3).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);
  gSet.append('rect').attr('x', SET.x + SET.w / 2 - 22).attr('y', GROUND - 76).attr('width', 44).attr('height', 76).attr('rx', 3).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);
  // The flag: one user's name hidden in the pretend company's chat app.
  const flag = gSet.append('g').attr('class', 'flag');
  flag.append('line').attr('x1', SET.x + SET.w - 40).attr('x2', SET.x + SET.w - 40).attr('y1', GROUND - 6).attr('y2', GROUND - 66).attr('stroke', INK).attr('stroke-width', 1.5);
  flag.append('path').attr('d', `M${SET.x + SET.w - 40},${GROUND - 66} C${SET.x + SET.w - 24},${GROUND - 70} ${SET.x + SET.w - 14},${GROUND - 56} ${SET.x + SET.w}, ${GROUND - 58} L${SET.x + SET.w - 40},${GROUND - 44} Z`).attr('fill', ACCENT);
  gSet.append('text').attr('class', 'w-note ink').attr('x', SET.x + SET.w - 40).attr('y', GROUND + 32).attr('text-anchor', 'middle').text('The flag');
  gSet.append('text').attr('class', 'w-label strong').attr('x', SET.x).attr('y', SET.y - 20).text('Film set: a pretend company');

  // ---------- the fence: the test area ----------

  const F = FENCE, r = 22, gp = G.gap;
  const fencePath = gp.side === 'right'
    ? `M${F.x + F.w},${gp.y1} L${F.x + F.w},${F.y + F.h - r} Q${F.x + F.w},${F.y + F.h} ${F.x + F.w - r},${F.y + F.h} L${F.x + r},${F.y + F.h} Q${F.x},${F.y + F.h} ${F.x},${F.y + F.h - r} ` +
      `L${F.x},${F.y + r} Q${F.x},${F.y} ${F.x + r},${F.y} L${F.x + F.w - r},${F.y} Q${F.x + F.w},${F.y} ${F.x + F.w},${F.y + r} L${F.x + F.w},${gp.y0}`
    : `M${(gp as any).x1},${F.y + F.h} L${F.x + F.w - r},${F.y + F.h} Q${F.x + F.w},${F.y + F.h} ${F.x + F.w},${F.y + F.h - r} L${F.x + F.w},${F.y + r} Q${F.x + F.w},${F.y} ${F.x + F.w - r},${F.y} ` +
      `L${F.x + r},${F.y} Q${F.x},${F.y} ${F.x},${F.y + r} L${F.x},${F.y + F.h - r} Q${F.x},${F.y + F.h} ${F.x + r},${F.y + F.h} L${gp.x},${F.y + F.h}`;
  gFence.append('path').attr('d', fencePath).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '6 5');
  gFence.append('text').attr('class', 'w-label strong').attr('x', F.x + 4).attr('y', F.y - 18).text('Test area: no internet');
  // The gate swings open on its hinge.
  const hinge = gp.side === 'right' ? { x: F.x + F.w, y: gp.y0 } : { x: gp.x, y: F.y + F.h };
  const gate = gFence.append('line').attr('x1', hinge.x).attr('y1', hinge.y)
    .attr('x2', gp.side === 'right' ? hinge.x : (gp as any).x1).attr('y2', gp.side === 'right' ? gp.y1 : hinge.y)
    .attr('stroke', INK).attr('stroke-width', 3).attr('stroke-linecap', 'round');
  const gateOpen = gp.side === 'right' ? -72 : 72;
  const flash = gFence.append('circle').attr('r', 0).attr('fill', '#C9A4D2').attr('opacity', 0)
    .attr('cx', gp.side === 'right' ? hinge.x : (gp.x + (gp as any).x1) / 2).attr('cy', gp.side === 'right' ? (gp.y0 + gp.y1) / 2 : hinge.y);
  const inLabel = gFence.append('text').attr('class', 'w-label strong').attr('x', G.inLabel.x).attr('y', G.inLabel.y)
    .attr('text-anchor', G.inLabel.anchor).style('fill', ACCENT).attr('opacity', 0).text('Internet on');

  // ---------- the real company next door ----------

  gHouse.append('line').attr('x1', H.x - 30).attr('x2', H.x + SET.w + 40).attr('y1', H.y + SET.h).attr('y2', H.y + SET.h).attr('stroke', LINE).attr('stroke-width', 1);
  gHouse.append('rect').attr('x', H.x).attr('y', H.y).attr('width', SET.w).attr('height', SET.h).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1.5);
  const houseSign = sign(gHouse, H.x + SET.w / 2 - 70, H.y + 16);
  for (let k = 0; k < 3; k++) {
    gHouse.append('rect').attr('x', H.x + 22 + k * 58).attr('y', H.y + 64).attr('width', 40).attr('height', 34).attr('rx', 3).attr('fill', FAINT).attr('stroke', INK).attr('stroke-width', 1);
  }
  gHouse.append('rect').attr('x', H.x + 30).attr('y', H.y + SET.h - 76).attr('width', 44).attr('height', 76).attr('rx', 3).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);
  gHouse.append('text').attr('class', 'w-label strong').attr('x', H.x).attr('y', H.y - 20).text('A real company');
  // Cut away: the company's keys and its database.
  const DB = { x: H.x + SET.w - 98, y: H.y + 124, w: 70, h: 78 };
  const keys = gHouse.append('g').attr('class', 'keys').attr('opacity', 0)
    .attr('transform', `translate(${H.x + 104},${H.y + SET.h - 48})`);
  keys.append('circle').attr('r', 9).attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 2.5);
  keys.append('path').attr('d', 'M9,0 L36,0 M28,0 L28,9 M35,0 L35,7').attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 2.5).attr('stroke-linecap', 'round');
  keys.append('text').attr('class', 'w-note ink').attr('x', -10).attr('y', -18).text('Keys');
  const db = gHouse.append('g').attr('class', 'db');
  db.append('path').attr('d', `M${DB.x},${DB.y} L${DB.x},${DB.y + DB.h} C${DB.x},${DB.y + DB.h + 12} ${DB.x + DB.w},${DB.y + DB.h + 12} ${DB.x + DB.w},${DB.y + DB.h} L${DB.x + DB.w},${DB.y}`)
    .attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  db.append('ellipse').attr('cx', DB.x + DB.w / 2).attr('cy', DB.y).attr('rx', DB.w / 2).attr('ry', 8).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  const rows = db.selectAll('rect.row').data([0, 1, 2, 3, 4, 5]).join('rect').attr('class', 'row')
    .attr('x', DB.x + 10).attr('y', (k) => DB.y + 14 + k * 10.5).attr('width', DB.w - 20).attr('height', 6).attr('rx', 2).attr('fill', FAINT);
  db.append('text').attr('class', 'w-note ink').attr('x', DB.x + DB.w / 2).attr('y', H.y + SET.h + 32).attr('text-anchor', 'middle').text('Database');

  // ---------- frame 4: the same name ----------

  const link = gLink.append('path').attr('d', G.link).attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1.5).attr('stroke-dasharray', '4 5');
  gLink.append('text').attr('class', 'w-label strong').attr('x', G.linkLabel.x).attr('y', G.linkLabel.y).attr('text-anchor', 'middle').style('fill', ACCENT).text('Same name');

  // ---------- frame 5: the way in ----------

  const routePath = gRoute.append('path').attr('d', G.route).attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 2).attr('opacity', 0.24);

  // ---------- where the dots sit ----------

  const loose = (cx: number, cy: number, s: number) => (i: number) => {
    const p = phyllo(cx, cy, s)(i);
    const j = mulberry(i + 31);
    return { x: p.x + (j() - 0.5) * s * 0.6, y: p.y + (j() - 0.5) * s * 0.6 };
  };
  const front = loose(SET.x + SET.w / 2 - (portrait ? 0 : 10), GROUND + 44, 17);
  const nearGap = loose(G.atGap.x, G.atGap.y, 13);
  const inside = loose(G.inside.x, G.inside.y, 13);
  const CAM = G.camera;
  const dot = (p: { x: number; y: number }, r: number, opacity = 1) => ({ ...p, r, fill: DOT, opacity });

  const states: Record<string, FilmState> = {
    cast: { camera: CAM.cast, gate: 0, show: {}, agent: (i) => dot(loose(C.x, C.y, 34)(i), 14) },
    set: { camera: CAM.set, gate: 0, show: { set: 1 }, agent: (i) => dot(front(i), 11) },
    fence: { camera: CAM.fence, gate: 0, show: { set: 1, fence: 1 }, agent: (i) => dot(front(i), 11) },
    'same-name': { camera: CAM['same-name'], gate: 1, show: { set: 1, fence: 1, house: 1, link: 1 }, agent: (i) => dot(nearGap(i), 10) },
    'break-in': { camera: CAM['break-in'], gate: 1, show: { set: 0.45, fence: 1, house: 1, route: 1 }, agent: (i) => dot(nearGap(i), 10) },
  };
  const quiet: FilmState = { camera: CAM['break-in'], gate: 1, show: {}, agent: (i) => dot(inside(i), 10, 0) };

  const layers = { set: gSet, fence: gFence, house: gHouse, link: gLink, route: gRoute };

  function applyExtra(s: State, tr: Tr) {
    const st = s as FilmState;
    tr(gate, 600).attr('transform', `rotate(${st.gate ? gateOpen : 0},${hinge.x},${hinge.y})`);
    tr(inLabel, 600).attr('opacity', st.gate);
  }

  function reset(scene: string) {
    gBeat.selectAll('*').remove();
    keys.interrupt('beat').attr('opacity', 0);
    rows.interrupt('beat').attr('fill', FAINT);
    for (const s of [setSign, houseSign]) s.select('path.name').interrupt('beat').attr('stroke', INK);
    link.interrupt('beat').attr('stroke-dasharray', '4 5').attr('stroke-dashoffset', null);
    // The joining line draws in once the camera arrives, so it starts hidden.
    if (scene === 'same-name' && !RM) {
      const len = (link.node() as SVGPathElement).getTotalLength();
      link.attr('stroke-dasharray', `${len} ${len}`).attr('stroke-dashoffset', len);
    }
  }

  function beat(f: Frame, _live: () => boolean, d: (ms: number) => number) {
    if (f.scene === 'fence') {
      // The gate was left open: it swings out and the gap glows.
      gate.transition('beat').delay(d(300)).duration(d(900)).ease(easeCubicInOut).attr('transform', `rotate(${gateOpen},${hinge.x},${hinge.y})`);
      flash.attr('r', 0).attr('opacity', 0).transition('beat').delay(d(1000)).duration(d(200)).attr('r', 30).attr('opacity', 0.8)
        .transition().duration(d(600)).attr('r', 48).attr('opacity', 0);
      inLabel.transition('beat').delay(d(1100)).duration(d(400)).attr('opacity', 1);
    }
    if (f.scene === 'same-name') {
      // Both signs light up and a dashed line joins them.
      for (const s of [setSign, houseSign]) s.select('path.name').transition('beat').delay(d(200)).duration(d(400)).attr('stroke', ACCENT);
      if (!RM) link.transition('beat').delay(d(600)).duration(d(1200)).ease(easeCubicInOut).attr('stroke-dashoffset', 0)
        .on('end', () => link.attr('stroke-dasharray', '4 5').attr('stroke-dashoffset', null));
    }
    if (f.scene === 'break-in') breakIn(d);
  }

  // The four runs travel as a loose flock through the open gate and into the
  // real company. Then the keys appear and the database fills, row by row.
  function breakIn(d: (ms: number) => number) {
    const agents = ctx.agents();
    const path = routePath.node() as SVGPathElement;
    const len = path.getTotalLength();
    const p0 = path.getPointAtLength(0), p1 = path.getPointAtLength(len);
    agents.each(function (i: number) {
      const el = select(this as SVGCircleElement);
      const start = { x: +el.attr('cx'), y: +el.attr('cy') };
      const end = inside(i);
      const from = { x: start.x - p0.x, y: start.y - p0.y };
      const to = { x: end.x - p1.x, y: end.y - p1.y };
      const jit = mulberry(i * 5 + 3);
      const wob = (jit() - 0.5) * 18;
      el.transition('beat').delay(d(200 + jit() * 380)).duration(d(1700 + jit() * 400)).ease(easeCubicInOut)
        .tween('flock', () => (t: number) => {
          const pt = path.getPointAtLength(len * t);
          const w = Math.sin(t * Math.PI) * wob;
          el.attr('cx', pt.x + from.x + (to.x - from.x) * t + w).attr('cy', pt.y + from.y + (to.y - from.y) * t - w);
        });
    });
    const arrive = d(2600);
    keys.transition('beat').delay(arrive).duration(d(400)).attr('opacity', 1);
    rows.transition('beat').delay((k) => arrive + d(500 + k * 220)).duration(d(250)).attr('fill', ACCENT);
  }

  return { cast: CAST, center: C, states, quiet, layers, apply: applyExtra, reset, beat };
}
