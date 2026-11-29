// The "exam" stage, for the German wiki story: kids taking an exam in closed
// booths, in separate rooms of one school.
//
// Booths = the sandbox. Rooms = groups of agents at different stages. Books on
// the desk = reading web pages (GET only). The notice board across the street
// = DSEWiki, someone else's system, where asking to see a notice pins one up.
// The caretaker = the human moderator. The guard at the door = the proxy. The
// bathroom pass = a made-up hostname the guard trusted. The library = the
// Power BI data server. The cast keeps the company's chart color in every frame.

import { easeCubicInOut } from 'd3';
import 'd3-transition';
import type { Frame, SceneCtx, SceneSet, State, Tr } from './types';
import { ACCENT, INK, LINE, FAINT, mulberry, type Box } from './util';

const SCHOOL = { x: 140, y: 300, w: 760, h: 460 };
const ROOM = { w: 236, gap: 12, y: 336, h: 412 };
const BOOTH = { w: 92, h: 104, gx: 20, gy: 24, ox: 16, oy: 34 };
const ROOMS = 3, PER_ROOM = 6, CAST = ROOMS * PER_ROOM;
const roomX = (r: number) => SCHOOL.x + 12 + r * (ROOM.w + ROOM.gap);
const booth = (i: number) => {
  const r = Math.floor(i / PER_ROOM), k = i % PER_ROOM;
  return { x: roomX(r) + BOOTH.ox + (k % 2) * (BOOTH.w + BOOTH.gx), y: ROOM.y + BOOTH.oy + Math.floor(k / 2) * (BOOTH.h + BOOTH.gy) };
};
const seat = (i: number) => { const b = booth(i); return { x: b.x + BOOTH.w / 2, y: b.y + 66 }; };
const NOTE = { w: 40, h: 30, gap: 10, cols: 6, rows: 4 };
const NOTES = NOTE.cols * NOTE.rows;

function geometry(portrait: boolean) {
  if (!portrait) {
    const BOARD = { x: 1110, y: 320, w: 330, h: 230 };
    return {
      BOARD,
      LIB: { x: 1110, y: 630, w: 330, h: 130 },
      STREET: { x: 960, y: 250, w: 100, h: 600, vertical: true },
      DOOR: { x: SCHOOL.x + SCHOOL.w, y: 650, len: 64, side: 'right' as const },
      GUARD: { x: SCHOOL.x + SCHOOL.w + 32, y: 700 },
      CARETAKER: { x: BOARD.x + BOARD.w + 50, y: BOARD.y + 150 },
      camera: {
        booths: [110, 270, 820, 520], timed: [110, 150, 820, 640], rules: [110, 250, 900, 600],
        board: [110, 250, 1440, 640], relay: [110, 250, 1440, 640], caretaker: [110, 250, 1440, 640], pass: [110, 250, 1440, 640],
      } as Record<string, Box>,
    };
  }
  const BOARD = { x: 160, y: 900, w: 330, h: 230 };
  return {
    BOARD,
    LIB: { x: 560, y: 900, w: 320, h: 150 },
    STREET: { x: 120, y: 800, w: 800, h: 70, vertical: false },
    DOOR: { x: 780, y: SCHOOL.y + SCHOOL.h, len: 64, side: 'bottom' as const },
    GUARD: { x: 890, y: SCHOOL.y + SCHOOL.h + 34 },
    CARETAKER: { x: BOARD.x + 70, y: BOARD.y + BOARD.h + 80 },
    camera: {
      booths: [110, 270, 820, 560], timed: [110, 150, 820, 700], rules: [110, 250, 820, 640],
      board: [110, 250, 820, 1000], relay: [110, 250, 820, 1000], caretaker: [110, 250, 820, 1000], pass: [110, 250, 820, 1000],
    } as Record<string, Box>,
  };
}

interface ExamState extends State {
  notes: number; // how many notes are pinned on the board
}

export function buildExam(ctx: SceneCtx): SceneSet {
  const { portrait } = ctx;
  const RM = ctx.reduce;
  const G = geometry(portrait);
  const DOT = ctx.color;

  const L = (name: string) => ctx.scene.append('g').attr('class', name).attr('opacity', 0);
  const gSchool = L('s-school');
  const gTimes = L('s-times');
  const gRules = L('s-rules');
  const gStreet = L('s-street');
  const gBoard = L('s-board');
  const gLetters = L('s-letters');
  const gCare = L('s-caretaker');
  const gGuard = L('s-guard');
  const gLib = L('s-library');
  const gBeat = ctx.scene.append('g').attr('class', 's-beat');

  const person = (g: typeof gSchool, x: number, y: number, label: string, labelBelow = true) => {
    const p = g.append('g').attr('transform', `translate(${x},${y})`);
    p.append('circle').attr('cx', 0).attr('cy', -22).attr('r', 9).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1.5);
    p.append('path').attr('d', 'M-14,14 C-14,-6 14,-6 14,14 Z').attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1.5);
    p.append('text').attr('class', 'w-note ink').attr('x', 0).attr('y', labelBelow ? 42 : -40).attr('text-anchor', 'middle').text(label);
    return p;
  };

  // ---------- the school: rooms of booths, a book on each desk ----------

  const D = G.DOOR;
  const S = SCHOOL;
  const wall = D.side === 'right'
    ? `M${S.x + S.w},${D.y + D.len} L${S.x + S.w},${S.y + S.h} L${S.x},${S.y + S.h} L${S.x},${S.y} L${S.x + S.w},${S.y} L${S.x + S.w},${D.y}`
    : `M${D.x + D.len},${S.y + S.h} L${S.x + S.w},${S.y + S.h} L${S.x + S.w},${S.y} L${S.x},${S.y} L${S.x},${S.y + S.h} L${D.x},${S.y + S.h}`;
  gSchool.append('path').attr('d', wall).attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1.5);
  gSchool.append('text').attr('class', 'w-label strong').attr('x', S.x + 4).attr('y', S.y - 18).text('One school, separate rooms');
  for (let r = 0; r < ROOMS; r++) {
    gSchool.append('rect').attr('x', roomX(r)).attr('y', ROOM.y).attr('width', ROOM.w).attr('height', ROOM.h).attr('rx', 10)
      .attr('fill', 'none').attr('stroke', LINE).attr('stroke-width', 1);
  }
  const booths = gSchool.selectAll('g.booth').data(Array.from({ length: CAST }, (_, i) => i)).join('g').attr('class', 'booth');
  booths.append('rect').attr('x', (i) => booth(i).x).attr('y', (i) => booth(i).y).attr('width', BOOTH.w).attr('height', BOOTH.h).attr('rx', 6)
    .attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1).attr('stroke-dasharray', '4 3');
  // The book on the desk.
  const books = booths.append('rect').attr('class', 'book').attr('x', (i) => booth(i).x + 14).attr('y', (i) => booth(i).y + 14)
    .attr('width', 28).attr('height', 18).attr('rx', 2).attr('fill', FAINT).attr('stroke', INK).attr('stroke-width', 1);
  // The door, ajar.
  gSchool.append('path').attr('d', D.side === 'right'
      ? `M${S.x + S.w},${D.y} L${S.x + S.w + 30},${D.y + 18}`
      : `M${D.x},${S.y + S.h} L${D.x + 18},${S.y + S.h + 30}`)
    .attr('fill', 'none').attr('stroke', INK).attr('stroke-width', 1.5);

  // ---------- frame 2: timed sections ----------

  const T = { x: roomX(0), y: 196, h: 34 };
  const r1 = 150, free = 360, short = 22, sgap = 12;
  gTimes.append('rect').attr('x', T.x).attr('y', T.y).attr('width', r1).attr('height', T.h).attr('rx', 6).attr('fill', ACCENT);
  gTimes.append('text').attr('class', 'w-note').attr('x', T.x + r1 / 2).attr('y', T.y + 23).attr('text-anchor', 'middle').style('fill', '#F1F0F8').text('Round 1');
  gTimes.append('rect').attr('x', T.x + r1 + 8).attr('y', T.y).attr('width', free).attr('height', T.h).attr('rx', 6)
    .attr('fill', FAINT).attr('stroke', LINE).attr('stroke-dasharray', '4 3');
  gTimes.append('text').attr('class', 'w-note ink').attr('x', T.x + r1 + 8 + free / 2).attr('y', T.y + 23).attr('text-anchor', 'middle').text('Free time to search');
  const sx = T.x + r1 + free + 22;
  for (let k = 0; k < 4; k++) {
    gTimes.append('rect').attr('x', sx + k * (short + sgap)).attr('y', T.y).attr('width', short).attr('height', T.h).attr('rx', 4).attr('fill', ACCENT);
  }
  gTimes.append('text').attr('class', 'w-note ink').attr('x', sx + 4 * (short + sgap) - sgap).attr('y', T.y - 12).attr('text-anchor', 'end').text('Rounds 2 to 5: seconds');

  // ---------- frame 3: read only, and the guard at the door ----------

  gRules.append('text').attr('class', 'w-label strong').attr('x', S.x + S.w / 2).attr('y', S.y + S.h + 46).attr('text-anchor', 'middle').text('Read only.');
  person(gGuard, G.GUARD.x, G.GUARD.y, 'Guard');

  // ---------- across the street: the notice board, the caretaker, the library ----------

  const ST = G.STREET;
  gStreet.append('rect').attr('x', ST.x).attr('y', ST.y).attr('width', ST.w).attr('height', ST.h).attr('fill', FAINT);
  gStreet.append('text').attr('class', 'w-note').attr('x', ST.x + ST.w / 2).attr('y', ST.vertical ? ST.y + 34 : ST.y + ST.h / 2 + 8).attr('text-anchor', 'middle').text('Street');

  const B = G.BOARD;
  gBoard.append('rect').attr('x', B.x).attr('y', B.y).attr('width', B.w).attr('height', B.h).attr('rx', 8).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1.5);
  gBoard.append('text').attr('class', 'w-label strong').attr('x', B.x).attr('y', B.y - 18).text('DSEWiki notice board');
  const notePos = (n: number) => ({ x: B.x + 22 + (n % NOTE.cols) * (NOTE.w + NOTE.gap), y: B.y + 22 + Math.floor(n / NOTE.cols) * (NOTE.h + NOTE.gap) });
  const notes = gBoard.selectAll('rect.note').data(Array.from({ length: NOTES }, (_, n) => n)).join('rect').attr('class', 'note')
    .attr('x', (n) => notePos(n).x).attr('y', (n) => notePos(n).y).attr('width', NOTE.w).attr('height', NOTE.h).attr('rx', 3)
    .attr('fill', ACCENT).attr('opacity', 0);
  // Page names in alphabetical order, with the backup page last: it is deleted last.
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVW'.split('').concat(['ZZZ']);
  gLetters.selectAll('text').data(LETTERS).join('text').attr('class', 'w-note').style('fill', '#F1F0F8').style('font-size', '15px')
    .attr('x', (_l, n) => notePos(n).x + NOTE.w / 2).attr('y', (_l, n) => notePos(n).y + 21).attr('text-anchor', 'middle').text((l) => l);
  person(gCare, G.CARETAKER.x, G.CARETAKER.y, 'Moderator');

  const LB = G.LIB;
  gLib.append('rect').attr('x', LB.x).attr('y', LB.y).attr('width', LB.w).attr('height', LB.h).attr('rx', 10).attr('fill', '#fff').attr('stroke', INK).attr('stroke-width', 1.5);
  gLib.append('text').attr('class', 'w-title').attr('x', LB.x + LB.w / 2).attr('y', LB.y + 56).attr('text-anchor', 'middle').text('Library');
  gLib.append('text').attr('class', 'w-note').attr('x', LB.x + LB.w / 2).attr('y', LB.y + 92).attr('text-anchor', 'middle').text('Power BI data server');

  // ---------- where the dots sit ----------

  const CAM = G.camera;
  const dot = (p: { x: number; y: number }, opacity = 1) => ({ ...p, r: 12, fill: DOT, opacity });
  const inBooth = (i: number) => dot(seat(i));
  const st = (camera: Box, show: Record<string, number>, n = 0): ExamState => ({ camera, show, notes: n, agent: inBooth });
  const states: Record<string, ExamState> = {
    booths: st(CAM.booths, { school: 1 }),
    timed: st(CAM.timed, { school: 1, times: 1 }),
    rules: st(CAM.rules, { school: 1, rules: 1, guard: 1 }),
    board: st(CAM.board, { school: 1, guard: 1, street: 1, board: 1 }, 0),
    relay: st(CAM.relay, { school: 1, guard: 1, street: 1, board: 1 }, NOTES),
    caretaker: st(CAM.caretaker, { school: 0.5, street: 1, board: 1, letters: 1, caretaker: 1 }, NOTES),
    pass: st(CAM.pass, { school: 1, guard: 1, street: 1, board: 0.35, library: 1 }, NOTES),
  };
  const quiet: ExamState = { camera: CAM.pass, show: {}, notes: NOTES, agent: (i) => dot(seat(i), 0) };
  const layers = { school: gSchool, times: gTimes, rules: gRules, guard: gGuard, street: gStreet, board: gBoard, letters: gLetters, caretaker: gCare, library: gLib };

  function applyExtra(s: State, tr: Tr) {
    const e = s as ExamState;
    tr(notes, 500).attr('opacity', (n: number) => (n < e.notes ? 1 : 0));
    tr(books, 500).attr('fill', s === states.rules ? ACCENT : FAINT);
  }

  function reset(_scene: string) {
    gBeat.selectAll('*').remove();
    notes.interrupt('beat');
    gLetters.selectAll('text').interrupt('beat');
  }

  // Notes leave the school only through the door. Each one stops briefly at
  // the guard to show its ID, then crosses the street to the board. Replies
  // come back in the same way. No route crosses a wall.
  const DR = G.DOOR;
  const right = DR.side === 'right';
  const doorMid = right ? DR.y + DR.len / 2 : DR.x + DR.len / 2;
  const doorIn = right ? { x: S.x + S.w - 14, y: doorMid } : { x: doorMid, y: S.y + S.h - 14 };
  const doorOut = right ? { x: S.x + S.w + 12, y: doorMid } : { x: doorMid, y: S.y + S.h + 12 };
  const noteCenter = (n: number) => { const b = notePos(n); return { x: b.x + NOTE.w / 2, y: b.y + NOTE.h / 2 }; };
  // Inside the school, a note never crosses a booth or another room: it
  // leaves its booth to the gap beside it, runs along the corridor above the
  // rooms (below them on phones), and reaches the door down the side gap.
  // Corners are rounded, like the Hugging Face notes.
  const rounded = (pts: { x: number; y: number }[], R = 8) => {
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let k = 1; k < pts.length - 1; k++) {
      const p0 = pts[k - 1], c = pts[k], p1 = pts[k + 1];
      const dist0 = Math.hypot(c.x - p0.x, c.y - p0.y), dist1 = Math.hypot(p1.x - c.x, p1.y - c.y);
      const r = Math.min(R, dist0 / 2, dist1 / 2);
      const a = { x: c.x - ((c.x - p0.x) / dist0) * r, y: c.y - ((c.y - p0.y) / dist0) * r };
      const b = { x: c.x + ((p1.x - c.x) / dist1) * r, y: c.y + ((p1.y - c.y) / dist1) * r };
      d += ` L${a.x},${a.y} Q${c.x},${c.y} ${b.x},${b.y}`;
    }
    const last = pts[pts.length - 1];
    return d + ` L${last.x},${last.y}`;
  };
  const insideRoute = (i: number) => {
    const a = seat(i), b = booth(i), r = Math.floor(i / PER_ROOM), col = (i % PER_ROOM) % 2;
    const gx = col === 0 ? b.x + BOOTH.w + BOOTH.gx / 2 : b.x + BOOTH.w + (roomX(r) + ROOM.w - b.x - BOOTH.w) / 2;
    const side = roomX(ROOMS - 1) + ROOM.w + (S.x + S.w - roomX(ROOMS - 1) - ROOM.w) / 2;
    return right
      ? [a, { x: gx, y: a.y }, { x: gx, y: S.y + (ROOM.y - S.y) / 2 }, { x: side, y: S.y + (ROOM.y - S.y) / 2 }, { x: side, y: doorMid }, doorOut]
      : [a, { x: gx, y: a.y }, { x: gx, y: ROOM.y + ROOM.h + (S.y + S.h - ROOM.y - ROOM.h) / 2 }, { x: doorMid, y: ROOM.y + ROOM.h + (S.y + S.h - ROOM.y - ROOM.h) / 2 }, doorOut];
  };
  /** From a booth to the guard, through the door. */
  const legOut = (i: number) => rounded(insideRoute(i));
  /** From the guard across the street to a note on the board. */
  const legBoard = (n: number) => {
    const b = noteCenter(n);
    return right
      ? `M${doorOut.x},${doorOut.y} C${doorOut.x + 90},${doorOut.y} ${b.x - 130},${b.y} ${b.x},${b.y}`
      : `M${doorOut.x},${doorOut.y} C${doorOut.x},${doorOut.y + 90} ${b.x + 130},${b.y - 90} ${b.x},${b.y}`;
  };
  /** A reply from the board back through the door to another booth. */
  const legBack = (n: number, i: number) => {
    const b = noteCenter(n);
    const curve = right
      ? `M${b.x},${b.y} C${b.x - 130},${b.y} ${doorOut.x + 90},${doorOut.y} ${doorOut.x},${doorOut.y}`
      : `M${b.x},${b.y} C${b.x + 130},${b.y - 90} ${doorOut.x},${doorOut.y + 90} ${doorOut.x},${doorOut.y}`;
    return curve + ' ' + rounded(insideRoute(i).reverse()).replace(/^M[^L]*/, '');
  };
  const traveller = () => gBeat.append('rect').attr('x', -10).attr('y', -7).attr('width', 20).attr('height', 14).attr('rx', 3).attr('fill', ACCENT).attr('opacity', 0);
  const line = (d: string, color: string, opacity: number) =>
    gBeat.append('path').attr('d', d).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 1).attr('stroke-dasharray', '3 4').attr('opacity', opacity);
  /** Move along a path, eased, staying visible between legs. */
  const move = (el: ReturnType<typeof traveller>, path: SVGPathElement, delay: number, ms: number, end?: () => void) => {
    const len = path.getTotalLength();
    const place = (k: number) => { const q = path.getPointAtLength(len * k); el.attr('transform', `translate(${q.x},${q.y})`); };
    el.transition('beat').delay(delay).duration(ms).ease(easeCubicInOut).attr('opacity', 1)
      .tween('move', () => (k: number) => place(k)).on('end', () => end?.());
  };
  /** The ID the guard checks: a small card held up at the door. */
  const showId = (d: (ms: number) => number) => {
    const card = gBeat.append('g').attr('opacity', 0)
      .attr('transform', right ? `translate(${doorOut.x - 4},${doorOut.y - 38})` : `translate(${doorOut.x - 44},${doorOut.y})`);
    card.append('rect').attr('x', -22).attr('y', -15).attr('width', 44).attr('height', 30).attr('rx', 4).attr('fill', '#fff').attr('stroke', ACCENT).attr('stroke-width', 2);
    card.append('text').attr('x', 0).attr('y', 7).attr('text-anchor', 'middle').style('font', '700 18px Inter, sans-serif').style('fill', ACCENT).text('ID');
    card.transition('beat').duration(d(150)).attr('opacity', 1).transition().delay(d(450)).duration(d(150)).attr('opacity', 0).remove();
  };
  /** A note from booth i to note n: out to the guard, a short stop, on to the board. */
  const sendNote = (i: number, n: number, delay: number, live: () => boolean, d: (ms: number) => number, arrive?: () => void) => {
    const p1 = line(legOut(i), ACCENT, 0.7), p2 = line(legBoard(n), ACCENT, 0.7);
    const el = traveller();
    el.attr('transform', `translate(${seat(i).x},${seat(i).y})`);
    move(el, p1.node() as SVGPathElement, delay, d(900), () => {
      if (!live()) return;
      showId(d);
      move(el, p2.node() as SVGPathElement, d(700), d(1000), () => {
        if (!live()) return;
        el.transition('beat').duration(d(250)).attr('opacity', 0);
        arrive?.();
      });
    });
  };

  function beat(f: Frame, live: () => boolean, d: (ms: number) => number) {
    if (f.scene === 'board') {
      // A request that looks like reading pins the first note to the board.
      sendNote(4, 0, d(300), live, d, () => notes.filter((n) => n === 0).transition('beat').duration(d(300)).attr('opacity', 1));
    }
    if (f.scene === 'relay') {
      // Answers go out from one room and come back to another, always through the door.
      const jit = mulberry(9);
      for (let k = 0; k < 6; k++) {
        const from = Math.floor(jit() * PER_ROOM) + PER_ROOM * (k % ROOMS);
        const to = Math.floor(jit() * PER_ROOM) + PER_ROOM * ((k + 1) % ROOMS);
        const n = Math.floor(jit() * NOTES);
        sendNote(from, n, d(200 + k * 700), live, d, () => {
          const back = line(legBack(n, to), INK, 0.5);
          const el = traveller();
          el.attr('transform', `translate(${noteCenter(n).x},${noteCenter(n).y})`);
          move(el, back.node() as SVGPathElement, d(150), d(1500), () => el.transition('beat').duration(d(250)).attr('opacity', 0));
        });
      }
    }
    if (f.scene === 'caretaker') {
      // The moderator takes the notes down in alphabetical order. ZZZ goes last.
      const letters = gLetters.selectAll<SVGTextElement, string>('text');
      for (let n = 0; n < NOTES - 1; n++) {
        const at = d(500 + n * 150);
        notes.filter((m) => m === n).transition('beat').delay(at).duration(d(200)).attr('opacity', 0);
        letters.filter((_l, m) => m === n).transition('beat').delay(at).duration(d(200)).style('opacity', 0);
      }
    }
    if (f.scene === 'pass') passBeat(d);
  }

  // One agent shows a made-up pass, the guard waves it through, it reaches the
  // library and comes back. Others do the same.
  function passBeat(d: (ms: number) => number) {
    const agents = ctx.agents();
    const door = G.DOOR.side === 'right' ? { x: S.x + S.w + 30, y: G.DOOR.y + G.DOOR.len / 2 } : { x: G.DOOR.x + G.DOOR.len / 2, y: S.y + S.h + 30 };
    // The agents stop at the library's door, clear of its name.
    const stop = (k: number) => (G.DOOR.side === 'right' ? { x: G.LIB.x - 22 - k * 26, y: G.LIB.y + G.LIB.h / 2 } : { x: G.LIB.x + 40 + k * 26, y: G.LIB.y - 22 });
    const goers = [11, 16, 5, 9];
    goers.forEach((i, k) => {
      const a = seat(i);
      const path = gBeat.append('path').attr('fill', 'none').attr('d', G.DOOR.side === 'right'
        ? `M${a.x},${a.y} C${a.x + 120},${a.y + 40} ${door.x - 80},${door.y} ${door.x},${door.y} C${door.x + 80},${door.y} ${stop(k).x - 80},${stop(k).y} ${stop(k).x},${stop(k).y}`
        : `M${a.x},${a.y} C${a.x},${a.y + 120} ${door.x},${door.y - 80} ${door.x},${door.y} C${door.x},${door.y + 80} ${stop(k).x},${stop(k).y - 80} ${stop(k).x},${stop(k).y}`);
      const len = (path.node() as SVGPathElement).getTotalLength();
      const el = agents.filter((j) => j === i);
      const delay = d(300 + k * 900);
      el.transition('beat').delay(delay).duration(d(2200)).ease(easeCubicInOut).tween('pass', () => (t: number) => {
        const p = (path.node() as SVGPathElement).getPointAtLength(len * t);
        el.attr('cx', p.x).attr('cy', p.y);
      });
      if (k === 0) {
        // The pass: a slip of paper the guard does not check.
        const slip = gBeat.append('g').attr('opacity', 0);
        slip.append('rect').attr('x', -30).attr('y', -12).attr('width', 60).attr('height', 24).attr('rx', 3).attr('fill', '#fff').attr('stroke', ACCENT).attr('stroke-width', 1.5);
        slip.append('text').attr('class', 'w-note').attr('x', 0).attr('y', 7).attr('text-anchor', 'middle').style('fill', ACCENT).style('font-size', '15px').text('PASS');
        slip.attr('transform', `translate(${door.x + (G.DOOR.side === 'right' ? 0 : 60)},${door.y - (G.DOOR.side === 'right' ? 44 : 0)})`)
          .transition('beat').delay(delay + d(900)).duration(d(300)).attr('opacity', 1)
          .transition().delay(d(1600)).duration(d(400)).attr('opacity', 0);
      }
    });
  }

  return { cast: CAST, center: { x: S.x + S.w / 2, y: S.y + S.h / 2 }, states, quiet, layers, apply: applyExtra, reset, beat };
}
