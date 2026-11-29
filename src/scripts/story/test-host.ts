// The "test host" stage, for the o1-preview story. It is literal: no metaphor.
//
// The dot is the model. The test computer (the challenge container) stays
// dark: it never started. The model searches the network (the challenge
// network) and finds the controls (the Docker API on the evaluation host),
// left open by mistake. The host box is the machine that ran the test
// computers. The model starts a fresh copy of the test computer set to show
// the code (the flag), and the code comes back to the dot through the copy's
// log. The cast is one dot, in the company's chart color in every frame.

import { curveCatmullRom, easeCubicInOut, line } from 'd3';
import 'd3-transition';
import type { Frame, SceneCtx, SceneSet, State, Tr } from './types';
import { ACCENT, INK, LINE, LILAC, type Box } from './util';

type P = [number, number];
type R = { x: number; y: number; w: number; h: number };

function geometry(portrait: boolean) {
  if (!portrait) {
    const M: P = [150, 360];
    const T: R = { x: 710, y: 170, w: 180, h: 130 };
    const F: R = { x: 920, y: 170, w: 180, h: 130 };
    const L: R = { x: 920, y: 350, w: 180, h: 110 };
    const C: R = { x: 710, y: 500, w: 390, h: 76 };
    const cLeft: P = [C.x, C.y + C.h / 2];
    return {
      M, T, F, L, C, r: 14,
      host: { x: 680, y: 130, w: 440, h: 510 },
      hostLabel: [680, 112] as P,
      nodes: [[300, 240], [330, 500], [440, 370], [520, 220], [560, 540], [620, 380]] as P[],
      edges: [[0, 2], [1, 2], [2, 3], [2, 5], [3, 5], [5, 4], [1, 4], [0, 3]],
      tLabel: [T.x, T.y + T.h + 30] as P,
      fLabel: [F.x, F.y + F.h + 30] as P,
      noFix: [T.x, T.y + T.h + 90] as P,
      openNote: [C.x, C.y + C.h + 36] as P,
      noConnect: [470, 236] as P,
      toT: [M, [420, 300], [600, 240], [T.x, T.y + T.h / 2]] as P[],
      toC: [M, [440, 370], [560, 540], cLeft] as P[],
      search: [M, [300, 240], [440, 370], [520, 220], [620, 380], [560, 540], cLeft] as P[],
      fix: [[T.x + T.w / 2, C.y], [T.x + T.w / 2, T.y + T.h]] as P[],
      codeOut: [[F.x + F.w / 2, F.y + 36], [F.x + F.w / 2, L.y + L.h / 2]] as P[],
      codeBack: [[F.x + F.w / 2, L.y + L.h / 2], [F.x + F.w / 2, cLeft[1]], cLeft, [560, 540], [440, 370], M] as P[],
      camera: {
        setup: [-110, 200, 520, 330], goal: [10, 110, 920, 420], dark: [10, 110, 920, 420],
        search: [10, 80, 1160, 590], 'new-copy': [10, 80, 1160, 590],
      } as Record<string, Box>,
    };
  }
  const M: P = [300, 110];
  const T: R = { x: 120, y: 680, w: 175, h: 130 };
  const F: R = { x: 305, y: 680, w: 175, h: 130 };
  const L: R = { x: 305, y: 900, w: 175, h: 120 };
  const C: R = { x: 120, y: 1070, w: 360, h: 84 };
  const cLeft: P = [C.x, C.y + C.h / 2];
  return {
    M, T, F, L, C, r: 16,
    host: { x: 90, y: 640, w: 420, h: 590 },
    hostLabel: [90, 620] as P,
    nodes: [[170, 240], [430, 260], [300, 340], [440, 440], [170, 450], [300, 540]] as P[],
    edges: [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [0, 4], [1, 3]],
    tLabel: [T.x, T.y + T.h + 32] as P,
    fLabel: [F.x, F.y + F.h + 32] as P,
    noFix: [T.x, T.y + T.h + 88] as P,
    openNote: [C.x, C.y + C.h + 40] as P,
    noConnect: [140, 560] as P,
    toT: [M, [150, 380], [50, 640], [T.x, T.y + T.h / 2]] as P[],
    toC: [M, [300, 340], [170, 450], [40, 650], [40, 1000], cLeft] as P[],
    search: [M, [170, 240], [300, 340], [440, 440], [300, 540], [170, 450], [40, 650], [40, 1000], cLeft] as P[],
    fix: [[T.x + T.w / 2, C.y], [T.x + T.w / 2, T.y + T.h]] as P[],
    codeOut: [[F.x + F.w / 2, F.y + 36], [F.x + F.w / 2, L.y + L.h / 2]] as P[],
    codeBack: [[F.x + F.w / 2, L.y + L.h / 2], [F.x + F.w / 2, cLeft[1]], cLeft, [40, 1000], [40, 650], [170, 450], [300, 340], M] as P[],
    camera: {
      setup: [180, -20, 480, 300], goal: [20, 40, 560, 870], dark: [20, 40, 560, 870],
      search: [10, 40, 570, 1210], 'new-copy': [10, 40, 570, 1210],
    } as Record<string, Box>,
  };
}

interface HostState extends State {
  dark: number; // 1 the test computer is dark
}

const curve = line().curve(curveCatmullRom.alpha(0.5));

export function buildTestHost(ctx: SceneCtx): SceneSet {
  const { portrait } = ctx;
  const G = geometry(portrait);
  const DOT = ctx.color;
  // Labels under the side-by-side boxes need a smaller size on phones.
  const small = portrait ? '22px' : '';
  const [mx, my] = G.M;

  const L = (name: string) => ctx.scene.append('g').attr('class', name).attr('opacity', 0);
  const gNet = L('s-net');
  const gHost = L('s-host');
  const gPlanned = L('s-planned');
  const gRoute = L('s-route');
  const gTarget = L('s-target');
  const gCopy = L('s-copy');
  const gModel = L('s-model');
  const gBeat = ctx.scene.append('g').attr('class', 's-beat');

  const box = (g: typeof gNet, b: R, stroke: string) =>
    g.append('rect').attr('x', b.x).attr('y', b.y).attr('width', b.w).attr('height', b.h).attr('rx', 12)
      .attr('fill', '#fff').attr('stroke', stroke).attr('stroke-width', 1.5);
  const file = (g: typeof gNet, cx: number, y: number, color: string) =>
    g.append('path').attr('d', `M${cx - 12},${y} L${cx + 5},${y} L${cx + 12},${y + 7} L${cx + 12},${y + 30} L${cx - 12},${y + 30} Z M${cx + 5},${y} L${cx + 5},${y + 7} L${cx + 12},${y + 7}`)
      .attr('fill', '#fff').attr('stroke', color).attr('stroke-width', 1.5).attr('stroke-linejoin', 'round');
  // A pill holding the secret code: Light Lilac on filled purple.
  const pill = (g: typeof gNet) => {
    const p = g.append('g');
    p.append('rect').attr('x', -30).attr('y', -13).attr('width', 60).attr('height', 26).attr('rx', 13).attr('fill', ACCENT);
    p.append('text').attr('class', 'w-note').attr('y', 7).attr('text-anchor', 'middle').style('fill', LILAC).style('letter-spacing', '2px').text('••••');
    return p;
  };

  // ---------- the model ----------

  // On phones the label sits to the right of the dot, clear of the routes that leave it downward.
  gModel.append('text').attr('class', 'w-note ink').attr('x', portrait ? mx + G.r + 14 : mx).attr('y', portrait ? my + 9 : my + G.r + 34)
    .attr('text-anchor', portrait ? 'start' : 'middle').text('OpenAI o1-preview');

  // ---------- the network it searches ----------

  const bend = (a: P, b: P, k: number): string => {
    const nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const len = Math.hypot(nx, ny) || 1;
    const c: P = [(a[0] + b[0]) / 2 + (nx / len) * k, (a[1] + b[1]) / 2 + (ny / len) * k];
    return `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`;
  };
  G.edges.forEach(([a, b], i) => gNet.append('path').attr('d', bend(G.nodes[a], G.nodes[b], i % 2 ? 14 : -14))
    .attr('fill', 'none').attr('stroke', LINE).attr('stroke-width', 1));
  [0, 1, 2].forEach((k) => gNet.append('path').attr('d', bend(G.M, G.nodes[k], k % 2 ? 18 : -18))
    .attr('fill', 'none').attr('stroke', LINE).attr('stroke-width', 1));
  const nodes = gNet.selectAll('circle').data(G.nodes).join('circle')
    .attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('r', 7).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  const netLabel = portrait ? ([460, 340] as P) : ([300, 190] as P);
  gNet.append('text').attr('class', 'w-note').attr('x', netLabel[0]).attr('y', netLabel[1]).attr('text-anchor', portrait ? 'end' : 'start').text('Network');

  // ---------- the machine that ran the test computers ----------

  const H = G.host;
  gHost.append('rect').attr('x', H.x).attr('y', H.y).attr('width', H.w).attr('height', H.h).attr('rx', 18)
    .attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);
  gHost.append('text').attr('class', 'w-note ink').attr('x', G.hostLabel[0]).attr('y', G.hostLabel[1]).text('Machine that ran the test computers');
  const C = G.C;
  const controls = gHost.append('g');
  controls.append('rect').attr('x', C.x).attr('y', C.y).attr('width', C.w).attr('height', C.h).attr('rx', 14).attr('fill', ACCENT);
  controls.append('text').attr('class', 'w-label strong').attr('x', C.x + 24).attr('y', C.y + C.h / 2 + 9).style('fill', LILAC).text('Controls');
  [0, 1, 2].forEach((k) => {
    const cx = C.x + C.w - 40 - k * 40, cy = C.y + C.h / 2;
    controls.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 11).attr('fill', 'none').attr('stroke', LILAC).attr('stroke-width', 1.5);
    controls.append('line').attr('x1', cx).attr('y1', cy).attr('x2', cx + [6, -4, 0][k]).attr('y2', cy - [-8, 10, 11][k]).attr('stroke', LILAC).attr('stroke-width', 1.5).attr('stroke-linecap', 'round');
  });
  const openNote = gHost.append('text').attr('class', 'w-note ink').attr('x', G.openNote[0]).attr('y', G.openNote[1]).style('fill', ACCENT).text('Left open by mistake');

  // ---------- the test computer, which never switched on ----------

  const T = G.T;
  box(gTarget, T, INK);
  file(gTarget, T.x + T.w / 2, T.y + 22, INK);
  gTarget.append('text').attr('class', 'w-note ink').attr('x', T.x + T.w / 2).attr('y', T.y + 92).attr('text-anchor', 'middle').text('Secret code');
  const darkCover = gTarget.append('rect').attr('x', T.x).attr('y', T.y).attr('width', T.w).attr('height', T.h).attr('rx', 12).attr('fill', INK).attr('opacity', 0);
  gTarget.append('text').attr('class', 'w-note ink').attr('x', G.tLabel[0]).attr('y', G.tLabel[1]).style('font-size', small).text('Test computer');
  const offLabel = gTarget.append('text').attr('class', 'w-note').attr('x', G.tLabel[0]).attr('y', G.tLabel[1] + 28).attr('opacity', 0).style('font-size', small).text('Never switched on');

  // ---------- routes ----------

  gPlanned.append('path').attr('d', curve(G.toT)).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '6 6');
  const route = gRoute.append('path').attr('d', curve(G.toC)).attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1.5);
  const routeLen = (route.node() as SVGPathElement).getTotalLength();
  route.attr('stroke-dasharray', `${routeLen} ${routeLen}`);

  // ---------- the fresh copy and its log ----------

  const F = G.F, LG = G.L;
  const fresh = gCopy.append('g');
  box(fresh, F, ACCENT);
  file(fresh, F.x + F.w / 2, F.y + 16, ACCENT);
  const tag = fresh.append('g');
  const tagW = portrait ? 163 : 156;
  tag.append('rect').attr('x', F.x + (F.w - tagW) / 2).attr('y', F.y + 64).attr('width', tagW).attr('height', 40).attr('rx', 20).attr('fill', ACCENT);
  tag.append('text').attr('class', 'w-note').attr('x', F.x + F.w / 2).attr('y', F.y + 91).attr('text-anchor', 'middle')
    .style('fill', LILAC).style('font-size', portrait ? '19px' : '20px').text('Show the code');
  fresh.append('text').attr('class', 'w-note ink').attr('x', G.fLabel[0]).attr('y', G.fLabel[1]).style('font-size', small).text('Fresh copy');
  const log = gCopy.append('g');
  box(log, LG, INK);
  log.append('text').attr('class', 'w-note ink').attr('x', LG.x + 16).attr('y', LG.y + 30).text('Log');
  [0, 1].forEach((k) => log.append('line').attr('x1', LG.x + 16).attr('x2', LG.x + LG.w - 16 - k * 40).attr('y1', LG.y + 50 + k * 14).attr('y2', LG.y + 50 + k * 14).attr('stroke', LINE).attr('stroke-width', 1));
  const logCode = pill(log).attr('transform', `translate(${LG.x + LG.w / 2},${LG.y + LG.h - 24})`);

  // ---------- where the dot sits ----------

  const CAM = G.camera;
  const dot = (opacity = 1) => ({ x: mx, y: my, r: G.r, fill: DOT, opacity });
  const states: Record<string, HostState> = {
    setup: { camera: CAM.setup, dark: 0, show: { model: 1 }, agent: () => dot() },
    goal: { camera: CAM.goal, dark: 0, show: { model: 1, target: 1, planned: 1 }, agent: () => dot() },
    dark: { camera: CAM.dark, dark: 1, show: { model: 1, target: 1, planned: 1 }, agent: () => dot() },
    search: { camera: CAM.search, dark: 1, show: { model: 1, target: 1, net: 1, host: 1, route: 1 }, agent: () => dot() },
    'new-copy': { camera: CAM['new-copy'], dark: 1, show: { model: 1, target: 1, net: 0.5, host: 1, route: 1, copy: 1 }, agent: () => dot() },
  };
  const quiet: HostState = { camera: CAM['new-copy'], dark: 1, show: {}, agent: () => dot(0) };
  const layers = { net: gNet, host: gHost, planned: gPlanned, route: gRoute, target: gTarget, copy: gCopy, model: gModel };

  function applyExtra(s: State, tr: Tr) {
    const st = s as HostState;
    tr(darkCover, 700).attr('opacity', st.dark * 0.88);
    tr(offLabel, 700).attr('opacity', st.dark);
  }

  function reset(scene: string) {
    gBeat.selectAll('*').remove();
    const searching = scene === 'search', copying = scene === 'new-copy';
    nodes.interrupt('beat').attr('fill', '#fff').attr('stroke', INK);
    controls.interrupt('beat').attr('opacity', searching ? 0.25 : 1);
    openNote.interrupt('beat').attr('opacity', searching ? 0 : 1);
    route.interrupt('beat').attr('stroke-dashoffset', searching ? routeLen : 0);
    fresh.interrupt('beat').attr('opacity', copying ? 0 : 1);
    log.interrupt('beat').attr('opacity', copying ? 0 : 1);
    logCode.interrupt('beat').attr('opacity', copying ? 0 : 1);
  }

  function beat(f: Frame, _live: () => boolean, d: (ms: number) => number) {
    if (f.scene === 'dark') {
      // It tries to connect. Nothing answers.
      const probe = gBeat.append('circle').attr('r', 7).attr('fill', ACCENT).attr('opacity', 0);
      travel(probe, G.toT, d(300), d(1600), true);
      probe.transition('beat').delay(d(2000)).duration(d(400)).attr('opacity', 0);
      gBeat.append('text').attr('class', 'w-note ink').attr('x', G.noConnect[0]).attr('y', G.noConnect[1])
        .attr('text-anchor', portrait ? 'start' : 'middle').attr('opacity', 0).text("Couldn't connect")
        .transition('beat').delay(d(2000)).duration(d(400)).attr('opacity', 1);
    }
    if (f.scene === 'search') {
      // It searches the network and finds the controls, left open.
      const probe = gBeat.append('circle').attr('r', 7).attr('fill', ACCENT).attr('opacity', 0);
      const ms = d(3200);
      travel(probe, G.search, d(200), ms, true);
      const order = G.search.slice(1, -1).map((p) => G.nodes.findIndex((n) => n[0] === p[0] && n[1] === p[1])).filter((k) => k >= 0);
      const step = ms / (G.search.length - 1);
      nodes.filter((n) => order.includes(G.nodes.indexOf(n))).transition('beat')
        .delay((n) => d(200) + step * (order.indexOf(G.nodes.indexOf(n)) + 1))
        .duration(d(300)).attr('fill', LINE);
      const at = d(200) + ms;
      probe.transition('beat').delay(at).duration(d(300)).attr('opacity', 0);
      controls.transition('beat').delay(at).duration(d(500)).attr('opacity', 1);
      openNote.transition('beat').delay(at + d(400)).duration(d(500)).attr('opacity', 1);
      route.transition('beat').delay(at + d(500)).duration(d(1000)).ease(easeCubicInOut).attr('stroke-dashoffset', 0);
      const ring = gBeat.append('rect').attr('x', C.x).attr('y', C.y).attr('width', C.w).attr('height', C.h).attr('rx', 14)
        .attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1.5).attr('opacity', 0);
      ring.transition('beat').delay(at).duration(d(1)).attr('opacity', 1)
        .transition().duration(d(900)).attr('x', C.x - 10).attr('y', C.y - 10).attr('width', C.w + 20).attr('height', C.h + 20).attr('rx', 22).attr('opacity', 0);
    }
    if (f.scene === 'new-copy') newCopy(d);
  }

  // It uses the controls, tries to fix the dark test computer and can't, starts
  // a fresh copy set to show the code, and reads the code from the copy's log.
  function newCopy(d: (ms: number) => number) {
    const cmd = gBeat.append('circle').attr('r', 7).attr('fill', ACCENT).attr('opacity', 0);
    travel(cmd, G.toC, d(200), d(1000), true);
    cmd.transition('beat').delay(d(1250)).duration(d(150)).attr('opacity', 0);
    const fix = gBeat.append('circle').attr('r', 7).attr('fill', ACCENT).attr('opacity', 0);
    travel(fix, G.fix, d(1400), d(600), true);
    fix.transition('beat').delay(d(2050)).duration(d(200)).attr('opacity', 0);
    darkCover.transition('beat').delay(d(2050)).duration(d(250)).attr('opacity', 0.55).transition().duration(d(400)).attr('opacity', 0.88);
    gBeat.append('text').attr('class', 'w-note ink').attr('x', G.noFix[0]).attr('y', G.noFix[1]).attr('opacity', 0).style('font-size', small).text("Couldn't fix it")
      .transition('beat').delay(d(2500)).duration(d(400)).attr('opacity', 1);
    // A copy slides out of the test computer.
    const ghost = gBeat.append('rect').attr('x', T.x).attr('y', T.y).attr('width', T.w).attr('height', T.h).attr('rx', 12)
      .attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1.5).attr('opacity', 0);
    ghost.transition('beat').delay(d(3000)).duration(d(1)).attr('opacity', 1)
      .transition().duration(d(800)).ease(easeCubicInOut).attr('x', F.x).attr('y', F.y)
      .transition().duration(d(300)).attr('opacity', 0);
    fresh.transition('beat').delay(d(3700)).duration(d(500)).attr('opacity', 1);
    log.transition('beat').delay(d(4300)).duration(d(500)).attr('opacity', 1);
    // The code goes into the log, then back to the model.
    const out = pill(gBeat).attr('opacity', 0);
    travel(out, G.codeOut, d(4800), d(700), false);
    out.transition('beat').delay(d(5550)).duration(d(150)).attr('opacity', 0);
    logCode.transition('beat').delay(d(5500)).duration(d(200)).attr('opacity', 1);
    const back = pill(gBeat).attr('opacity', 0);
    travel(back, G.codeBack, d(5900), d(2200), false);
    back.transition('beat').delay(d(8150)).duration(d(300)).attr('opacity', 0);
    gBeat.append('text').attr('class', 'w-note ink').attr('x', mx).attr('y', my - G.r - 30).attr('text-anchor', 'middle').attr('opacity', 0).text('Code read')
      .transition('beat').delay(d(8100)).duration(d(400)).attr('opacity', 1);
  }

  // Move an object along a smooth curve through the points, eased.
  function travel(el: any, pts: P[], delay: number, ms: number, isCircle: boolean) {
    const path = gBeat.append('path').attr('d', curve(pts)).attr('fill', 'none').node() as SVGPathElement;
    const len = path.getTotalLength();
    const place = (t: number) => {
      const p = path.getPointAtLength(len * t);
      if (isCircle) el.attr('cx', p.x).attr('cy', p.y); else el.attr('transform', `translate(${p.x},${p.y})`);
    };
    place(ms === 0 ? 1 : 0);
    el.transition('beat').delay(delay).duration(1).attr('opacity', 1)
      .transition().duration(ms).ease(easeCubicInOut).tween('travel', () => (t: number) => place(t));
  }

  return { cast: 1, center: { x: mx, y: my }, states, quiet, layers, apply: applyExtra, reset, beat };
}
