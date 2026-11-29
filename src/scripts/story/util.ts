// Small helpers shared by the story engine and every scene.

import { easeCubicInOut, type Selection } from 'd3';
import 'd3-transition';

export const INK = '#222222';
export const LINE = '#B9B8B2';
export const FAINT = '#ECEBE6';
export const ACCENT = '#6C1F80';
/** Text on filled purple: Light Lilac, 9.7:1 on Bright Purple. */
export const LILAC = '#F1F0F8';
export const AGENT = '#111111';
export const GREY = '#B8B7B1';
/** Camera moves and carried-over objects take about 1 second. */
export const MOVE = 1000;

export type Box = [number, number, number, number];

export function envelope(parent: Selection<SVGGElement, unknown, null, undefined>) {
  const g = parent.append('g');
  g.append('rect').attr('x', -13).attr('y', -9).attr('width', 26).attr('height', 18).attr('rx', 2).attr('fill', '#fff').attr('stroke', ACCENT).attr('stroke-width', 1.5);
  g.append('path').attr('d', 'M-13,-9 L0,2 L13,-9').attr('fill', 'none').attr('stroke', ACCENT).attr('stroke-width', 1.5);
  return g;
}

/** Move an element along a path, eased. */
export function along(el: Selection<any, unknown, null, undefined>, path: SVGPathElement, delay: number, ms: number, end?: () => void, isCircle = false) {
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

/** A faint pulse travelling a path backwards. */
export function alongReverse(el: Selection<SVGCircleElement, unknown, null, undefined>, path: SVGPathElement, delay: number, ms: number) {
  const len = path.getTotalLength();
  const place = (t: number) => { const p = path.getPointAtLength(len * (1 - t)); el.attr('cx', p.x).attr('cy', p.y); };
  place(0);
  el.transition('beat').delay(delay).duration(1).attr('opacity', 0.35)
    .transition().duration(ms).ease(easeCubicInOut).tween('back', () => (t: number) => place(t))
    .transition().duration(200).attr('opacity', 0).remove();
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function mulberry(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const phyllo = (cx: number, cy: number, s: number) => (i: number) => {
  const r = s * Math.sqrt(i + 0.5), a = i * 2.39996;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};
