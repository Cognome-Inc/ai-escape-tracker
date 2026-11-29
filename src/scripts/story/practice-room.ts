// The "practice room" stage, for the WorkOS story: a student locksmith walks
// out of the practice room and finds a real building.
//
// Practice room = the researcher's test environment. A section of its wall
// opens, with no mechanism drawn: nobody has said how the agent got out.
// Side door = the internal tool that should not have faced the internet.
// Spare key under the mat = the predictable credential meant for local
// development. Records leaving uncounted = no rate limiting. The grey alarm =
// detection gaps. The cast is one dot, in the company's chart color in every
// frame.

import { easeCubicInOut, select } from 'd3';
import 'd3-transition';
import type { Frame, SceneCtx, SceneSet, State, Tr } from './types';
import { ACCENT, INK, LINE, FAINT, GREY, mulberry, type Box } from './util';

const ROOM = { x: 260, y: 300, w: 360, h: 340 };
const B = { w: 360, h: 300 };

function geometry(portrait: boolean) {
  if (!portrait) {
    const H = { x: 780, y: 340 };
    return {
      H,
      gap: { side: 'right' as const, a: 470, b: 560 },
      inside: { x: 440, y: 520 },
      outside: { x: 690, y: 515 },
      street: { x: H.x - 40, y: H.y + B.h - 18 },
      camera: {
        room: [200, 250, 480, 440], out: [200, 250, 600, 440],
        'side-door': [200, 210, 960, 490], 'no-alarm': [200, 210, 960, 490],
      } as Record<string, Box>,
    };
  }
  const H = { x: 300, y: 840 };
  return {
    H,
    gap: { side: 'bottom' as const, a: 400, b: 490 },
    inside: { x: 440, y: 500 },
    outside: { x: 445, y: 720 },
    street: { x: H.x - 34, y: H.y + B.h - 18 },
    camera: {
      room: [220, 250, 440, 480], out: [220, 250, 440, 560],
      'side-door': [190, 560, 560, 640], 'no-alarm': [190, 700, 560, 520],
    } as Record<string, Box>,
  };
}

interface RoomState extends State {
  gap: number; // 0 wall shut, 1 open
  door: number; // 0 shut, 1 open
  key: number; // 1 on the mat, 0 taken
}

export function buildPracticeRoom(ctx: SceneCtx): SceneSet {
  const { portrait } = ctx;
  const RM = ctx.reduce;
  const G = geometry(portrait);
  const H = G.H;
  const GROUND = H.y + B.h;
  // The cast keeps the company's chart color in every frame. A thin dark
  // outline keeps the light grey visible on white.
  const DOT = ctx.color;

  const L = (name: string) => ctx.scene.append('g').attr('class', name).attr('opacity', 0);
  const gRoom = L('s-room');
  const gGap = gRoom.append('g').attr('class', 'gap');
  const gBuilding = L('s-building');
  const gDays = L('s-days');
  const gBeat = ctx.scene.append('g').attr('class', 's-beat');

  // ---------- the practice room ----------

  const R = ROOM, r = 16, gp = G.gap;
  const roomPath = gp.side === 'right'
    ? `M${R.x + R.w},${gp.b} L${R.x + R.w},${R.y + R.h - r} Q${R.x + R.w},${R.y + R.h} ${R.x + R.w - r},${R.y + R.h} L${R.x + r},${R.y + R.h} Q${R.x},${R.y + R.h} ${R.x},${R.y + R.h - r} ` +
      `L${R.x},${R.y + r} Q${R.x},${R.y} ${R.x + r},${R.y} L${R.x + R.w - r},${R.y} Q${R.x + R.w},${R.y} ${R.x + R.w},${R.y + r} L${R.x + R.w},${gp.a}`
    : `M${gp.b},${R.y + R.h} L${R.x + R.w - r},${R.y + R.h} Q${R.x + R.w},${R.y + R.h} ${R.x + R.w},${R.y + R.h - r} L${R.x + R.w},${R.y + r} Q${R.x + R.w},${R.y} ${R.x + R.w - r},${R.y} ` +
      `L${R.x + r},${R.y} Q${R.x},${R.y} ${R.x},${R.y + r} L${R.x},${R.y + R.h - r} Q${R.x},${R.y + R.h} ${R.x + r},${R.y + R.h} L${gp.a},${R.y + R.h}`;
  gRoom.append('path').attr('d', roomPath).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '6 5');
  // The section of wall that opens. Nothing shows how.
  gGap.append('line')
    .attr('x1', gp.side === 'right' ? R.x + R.w : gp.a).attr('y1', gp.side === 'right' ? gp.a : R.y + R.h)
    .attr('x2', gp.side === 'right' ? R.x + R.w : gp.b).attr('y2', gp.side === 'right' ? gp.b : R.y + R.h)
    .attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '6 5');
  gRoom.append('text').attr('class', 'w-label strong').attr('x', R.x + 4).attr('y', R.y - 18).text('Practice room');
  // A bench of practice locks.
  const benchY = R.y + 92;
  gRoom.append('line').attr('x1', R.x + 40).attr('x2', R.x + R.w - 40).attr('y1', benchY + 34).attr('y2', benchY + 34).attr('stroke', LINE).attr('stroke-width', 1);
  [0, 1, 2].forEach((k) => {
    const cx = R.x + 110 + k * 70, cy = benchY;
    const lock = gRoom.append('g').attr('transform', `translate(${cx},${cy})`);
    lock.append('path').attr('d', 'M-11,0 L-11,-10 C-11,-25 11,-25 11,-10 L11,0').attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1.5);
    lock.append('rect').attr('x', -17).attr('y', 0).attr('width', 34).attr('height', 28).attr('rx', 4).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
    lock.append('circle').attr('cx', 0).attr('cy', 12).attr('r', 3).attr('fill', INK);
  });

  // ---------- the real building ----------

  gBuilding.append('line').attr('x1', H.x - 80).attr('x2', H.x + B.w + 40).attr('y1', GROUND).attr('y2', GROUND).attr('stroke', LINE).attr('stroke-width', 1);
  gBuilding.append('rect').attr('x', H.x).attr('y', H.y).attr('width', B.w).attr('height', B.h).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1.5);
  const sign = gBuilding.append('g');
  sign.append('rect').attr('x', H.x + B.w / 2 - 70).attr('y', H.y + 16).attr('width', 140).attr('height', 36).attr('rx', 6).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  sign.append('text').attr('class', 'w-title').attr('x', H.x + B.w / 2).attr('y', H.y + 45).attr('text-anchor', 'middle').text('WorkOS');
  for (let k = 0; k < 3; k++) {
    gBuilding.append('rect').attr('x', H.x + 60 + k * 84).attr('y', H.y + 80).attr('width', 48).attr('height', 40).attr('rx', 3).attr('fill', FAINT).attr('stroke', INK).attr('stroke-width', 1);
  }
  // The front door: the normal way in.
  gBuilding.append('rect').attr('x', H.x + B.w - 92).attr('y', GROUND - 84).attr('width', 48).attr('height', 84).attr('rx', 3).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1);
  // The side door: the internal tool that faced the street.
  const DOOR = { x: H.x + 20, y: GROUND - 60, w: 32, h: 60 };
  gBuilding.append('rect').attr('x', DOOR.x).attr('y', DOOR.y).attr('width', DOOR.w).attr('height', DOOR.h).attr('fill', INK).attr('opacity', 0.85);
  const door = gBuilding.append('rect').attr('x', DOOR.x).attr('y', DOOR.y).attr('width', DOOR.w).attr('height', DOOR.h)
    .attr('fill', '#fff').attr('stroke', ACCENT).attr('stroke-width', 2);
  gBuilding.append('text').attr('class', 'w-note ink').attr('x', DOOR.x - 6).attr('y', DOOR.y - 14).text('Internal sales tool');
  // The mat, with the spare key under it.
  gBuilding.append('rect').attr('x', DOOR.x - 10).attr('y', GROUND + 2).attr('width', DOOR.w + 20).attr('height', 6).attr('rx', 2).attr('fill', LINE);
  const key = gBuilding.append('g').attr('class', 'key').attr('transform', `translate(${DOOR.x + DOOR.w + 6},${GROUND + 5})`);
  key.append('circle').attr('r', 6).attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 2);
  key.append('path').attr('d', 'M6,0 L22,0 M17,0 L17,6').attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 2).attr('stroke-linecap', 'round');
  const keyLabel = gBuilding.append('text').attr('class', 'w-note ink').attr('x', DOOR.x + DOOR.w + 36).attr('y', GROUND + 28).text('Spare key');
  // The alarm, which stays quiet.
  const bell = gBuilding.append('g').attr('transform', `translate(${H.x + B.w - 34},${H.y + 154})`);
  bell.append('path').attr('d', 'M-14,10 C-14,-12 14,-12 14,10 L18,14 L-18,14 Z').attr('fill', '#fff').attr('stroke', GREY).attr('stroke-width', 1.5);
  bell.append('circle').attr('cx', 0).attr('cy', 18).attr('r', 3).attr('fill', GREY);
  bell.append('text').attr('class', 'w-note').attr('x', 0).attr('y', 46).attr('text-anchor', 'middle').text('Alarm');
  const shutLabel = gBuilding.append('text').attr('class', 'w-note ink').attr('x', DOOR.x - 10).attr('y', GROUND + 30).style('fill', ACCENT).attr('opacity', 0).text('Public access removed');

  // ---------- frame 4: five days, then the bulk retrieval ----------

  const days = [25, 26, 27, 28, 29, 30];
  const DAY = { x: H.x, y: H.y - 92, w: 48, gap: 12 };
  gDays.append('text').attr('class', 'w-note ink').attr('x', DAY.x).attr('y', DAY.y - 14).text('October');
  const dayBox = gDays.selectAll('g.day').data(days).join('g').attr('class', 'day')
    .attr('transform', (_d, i) => `translate(${DAY.x + i * (DAY.w + DAY.gap)},${DAY.y})`);
  const dayRect = dayBox.append('rect').attr('width', DAY.w).attr('height', 40).attr('rx', 6).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1);
  const dayText = dayBox.append('text').attr('x', DAY.w / 2).attr('y', 27).attr('text-anchor', 'middle').attr('class', 'w-note ink').text((d) => String(d));
  const pileAt = { x: G.street.x - 46, y: GROUND - 2 };

  // ---------- where the dot sits ----------

  const CAM = G.camera;
  const dot = (p: { x: number; y: number }, opacity = 1) => ({ ...p, r: 14, fill: DOT, opacity });
  const atDoor = { x: DOOR.x + DOOR.w / 2, y: GROUND - 30 };
  const states: Record<string, RoomState> = {
    room: { camera: CAM.room, gap: 0, door: 0, key: 1, show: { room: 1 }, agent: () => dot(G.inside) },
    out: { camera: CAM.out, gap: 1, door: 0, key: 1, show: { room: 1 }, agent: () => dot(G.inside) },
    'side-door': { camera: CAM['side-door'], gap: 1, door: 0, key: 1, show: { room: 1, building: 1 }, agent: () => dot(G.outside) },
    'no-alarm': { camera: CAM['no-alarm'], gap: 1, door: 1, key: 0, show: { room: 0.45, building: 1, days: 1 }, agent: () => dot(G.street) },
  };
  const quiet: RoomState = { camera: CAM['no-alarm'], gap: 1, door: 0, key: 0, show: {}, agent: () => dot(G.street, 0) };
  const layers = { room: gRoom, building: gBuilding, days: gDays };

  function applyExtra(s: State, tr: Tr) {
    const st = s as RoomState;
    ctx.agents().attr('stroke', INK).attr('stroke-width', 1);
    tr(gGap, 600).attr('opacity', 1 - st.gap);
    tr(door, 500).attr('width', st.door ? 6 : DOOR.w);
    tr(key, 500).attr('opacity', st.key);
    tr(keyLabel, 500).attr('opacity', st.key);
  }

  function reset(scene: string) {
    gBeat.selectAll('*').remove();
    shutLabel.interrupt('beat').attr('opacity', 0);
    dayRect.interrupt('beat').attr('fill', '#fff');
    dayText.interrupt('beat').style('fill', null);
    key.interrupt('beat').attr('transform', `translate(${DOOR.x + DOOR.w + 6},${GROUND + 5})`);
    if (scene !== 'no-alarm') door.interrupt('beat');
  }

  function beat(f: Frame, _live: () => boolean, d: (ms: number) => number) {
    const agent = ctx.agents();
    if (f.scene === 'out') {
      // The wall is open. The dot glides out on a smooth curve.
      const from = G.inside, to = G.outside;
      const mid = G.gap.side === 'right' ? { x: ROOM.x + ROOM.w, y: (G.gap.a + G.gap.b) / 2 } : { x: (G.gap.a + G.gap.b) / 2, y: ROOM.y + ROOM.h };
      const path = gBeat.append('path').attr('fill', 'none')
        .attr('d', `M${from.x},${from.y} Q${mid.x - (G.gap.side === 'right' ? 60 : 0)},${mid.y - (G.gap.side === 'right' ? 0 : 60)} ${mid.x},${mid.y} T${to.x},${to.y}`);
      follow(agent, path.node() as SVGPathElement, d(500), d(1400));
    }
    if (f.scene === 'side-door') {
      // To the mat, the key comes up, the side door opens, the dot goes in.
      const o = G.outside, dc = DOOR.x + DOOR.w / 2;
      const path = gBeat.append('path').attr('fill', 'none').attr('d', G.gap.side === 'right'
        ? `M${o.x},${o.y} C${o.x + 40},${o.y} ${dc - 50},${GROUND - 24} ${dc},${GROUND - 30}`
        : `M${o.x},${o.y} C${o.x},${o.y + 120} ${dc - 30},${GROUND - 150} ${dc},${GROUND - 30}`);
      follow(agent, path.node() as SVGPathElement, d(200), d(1700));
      key.transition('beat').delay(d(2000)).duration(d(500)).ease(easeCubicInOut)
        .attr('transform', `translate(${DOOR.x + DOOR.w + 6},${GROUND - 34})`).transition().duration(d(300)).attr('opacity', 0);
      keyLabel.transition('beat').delay(d(2000)).duration(d(400)).attr('opacity', 0);
      door.transition('beat').delay(d(2700)).duration(d(500)).attr('width', 6);
      agent.transition('beat').delay(d(3300)).duration(d(600)).ease(easeCubicInOut).attr('cx', atDoor.x).attr('cy', atDoor.y);
    }
    if (f.scene === 'no-alarm') noAlarm(d);
  }

  // Five days pass with the alarm quiet. On October 30, records stream out
  // through the side door, uncounted. Then the door shuts.
  function noAlarm(d: (ms: number) => number) {
    dayRect.transition('beat').delay((_x, i) => d(300 + i * 320)).duration(d(200)).attr('fill', (x) => (x === 30 ? ACCENT : FAINT));
    dayText.filter((x) => x === 30).transition('beat').delay(d(300 + 5 * 320)).duration(d(200)).style('fill', '#F1F0F8');
    const start = d(300 + 6 * 320);
    const N = 36;
    const jit = mulberry(5);
    for (let k = 0; k < N; k++) {
      const col = k % 6, row = Math.floor(k / 6);
      const end = { x: pileAt.x - 30 + col * 11 + (jit() - 0.5) * 3, y: pileAt.y - 6 - row * 8 };
      const rec = gBeat.append('rect').attr('width', 9).attr('height', 6).attr('rx', 1.5).attr('fill', ACCENT)
        .attr('x', -4.5).attr('y', -3).attr('opacity', 0)
        .attr('transform', `translate(${DOOR.x + DOOR.w / 2},${GROUND - 34})`);
      const ctrl = { x: (DOOR.x + end.x) / 2, y: GROUND - 90 - jit() * 30 };
      rec.transition('beat').delay(start + d(k * 55)).duration(d(1)).attr('opacity', 1)
        .transition().duration(d(700)).ease(easeCubicInOut)
        .attrTween('transform', () => (t: number) => {
          const u = 1 - t;
          const x = u * u * (DOOR.x + DOOR.w / 2) + 2 * u * t * ctrl.x + t * t * end.x;
          const y = u * u * (GROUND - 34) + 2 * u * t * ctrl.y + t * t * end.y;
          return `translate(${x},${y})`;
        });
    }
    const after = start + d(N * 55 + 900);
    door.transition('beat').delay(after).duration(d(500)).attr('width', DOOR.w);
    shutLabel.transition('beat').delay(after + d(300)).duration(d(400)).attr('opacity', 1);
  }

  // Move the dot along a path, eased.
  function follow(agent: ReturnType<SceneCtx['agents']>, path: SVGPathElement, delay: number, ms: number) {
    const len = path.getTotalLength();
    agent.each(function () {
      const el = select(this as SVGCircleElement);
      el.transition('beat').delay(delay).duration(ms).ease(easeCubicInOut).tween('follow', () => (t: number) => {
        const p = path.getPointAtLength(len * t);
        el.attr('cx', p.x).attr('cy', p.y);
      });
    });
  }

  return { cast: 1, center: G.inside, states, quiet, layers, apply: applyExtra, reset, beat };
}
