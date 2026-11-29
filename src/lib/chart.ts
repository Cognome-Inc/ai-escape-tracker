// Chart model and drawing for the home page.
// No framework imports. The build uses this module to draw the static chart,
// and the browser script uses the same layout to redraw it with filters.

import { forceCollide, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3';
import { COMPANY_NOT_NAMED, companyColor } from './companies';
import { DOT_OUTLINE, METHODS, type MethodKey } from './methods';

export { COMPANY_NOT_NAMED };

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const REACH_LABELS: Record<number, string> = {
  1: 'Got past a control',
  2: 'Stayed inside the lab',
  3: 'Reached the open internet',
  4: "Touched someone else's systems",
  5: 'Took over or took something',
};

export const STATUS_LABELS: Record<string, string> = {
  Escaped: 'Confirmed',
  Reported: 'Not yet confirmed',
  Disputed: 'Disputed',
  Borderline: 'Borderline',
};

/** All of an incident's statuses as text, for example "Confirmed · Borderline". */
export const statusText = (status: string[]): string => status.map((s) => STATUS_LABELS[s] ?? s).join(' · ');

export interface Point {
  id: string;
  url: string;
  title: string;
  company: string;
  method: MethodKey;
  status: ('Escaped' | 'Reported' | 'Disputed' | 'Borderline')[];
  reach: number;
  /** Month the dot sits in, "YYYY-MM". */
  month: string;
  /** False when date_occurred is year-only. */
  exact: boolean;
  /** Date text, for example "May 22, 2025" or "On or before June 2026". */
  dateLabel: string;
  /** Sort key inside a company's staircase. */
  sortDate: string;
  /** Day-precision date_occurred, if known. Used for "days since". */
  day: string | null;
  /** Id of the incident whose story this dot plays, if any. */
  storyId: string | null;
  hasStory: boolean;
  /** Label shown beside a ringed dot. */
  callout: string | null;
  /** Line shown at the top of frame 1 when the story opens from this dot. */
  intro: string | null;
  summary: string;
  environment: 'testing' | 'real-world';
  model: string;
  sources: { title: string; url: string; publisher: string }[];
}

export interface PointInput {
  id: string;
  url: string;
  title: string;
  ai_company: string;
  escape_method: MethodKey;
  status: Point['status'];
  reach: number;
  date_occurred: string;
  date_occurred_label?: string | undefined;
  date_reported: string;
  summary: string;
  environment: 'testing' | 'real-world';
  model: string;
  sources: { title: string; url: string; publisher: string }[];
  story?: { callout: string } | undefined;
  story_link?: { incident: string; callout: string; intro: string } | undefined;
}

// ---------- dates ----------

export function monthLabel(month: string): string {
  const [y, m] = month.split('-');
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

function dayLabel(date: string): string {
  const [y, m, d] = date.split('-');
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

export function monthsBetween(start: string, end: string): string[] {
  const out: string[] = [];
  for (let m = start; m <= end; m = addMonths(m, 1)) out.push(m);
  return out;
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function companyLabel(company: string): string {
  return company === 'Unknown' ? COMPANY_NOT_NAMED : company;
}

export function toPoint(i: PointInput): Point {
  const parts = i.date_occurred.split('-').length;
  const exact = parts > 1;
  const month = exact ? i.date_occurred.slice(0, 7) : i.date_reported.slice(0, 7);
  const dateLabel = i.date_occurred_label ??
    (parts === 3 ? dayLabel(i.date_occurred) : parts === 2 ? monthLabel(month) : `On or before ${monthLabel(month)}`);
  return {
    id: i.id,
    url: i.url,
    title: i.title,
    company: companyLabel(i.ai_company),
    method: i.escape_method,
    status: i.status,
    reach: i.reach,
    month,
    exact,
    dateLabel,
    sortDate: parts === 3 ? i.date_occurred : exact ? `${month}-15` : i.date_reported,
    day: parts === 3 ? i.date_occurred : null,
    storyId: i.story ? i.id : i.story_link?.incident ?? null,
    hasStory: Boolean(i.story || i.story_link),
    callout: i.story?.callout ?? i.story_link?.callout ?? null,
    intro: i.story_link?.intro ?? null,
    summary: i.summary,
    environment: i.environment,
    model: i.model,
    sources: i.sources.map((x) => ({ title: x.title, url: x.url, publisher: x.publisher })),
  };
}

/**
 * Days since the last escape. Counts from the most recent incident whose
 * date_occurred has day precision. Month-only and year-only dates never count.
 */
export function daysSinceLastEscape(points: Point[], today: string): number | null {
  const last = points.map((p) => p.day).filter((d): d is string => !!d).sort().at(-1);
  return last ? Math.max(0, daysBetween(last, today)) : null;
}

export function orderCompanies(companies: Iterable<string>): string[] {
  return [...new Set(companies)].sort((a, b) => {
    if (a === COMPANY_NOT_NAMED) return 1;
    if (b === COMPANY_NOT_NAMED) return -1;
    return a.localeCompare(b);
  });
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Small method icon used in the table and on incident pages. */
export function dotSvg(cx: number, cy: number, method: MethodKey, _hollow = false, r = 7): string {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${METHODS[method].color}" stroke="${DOT_OUTLINE}" stroke-width="1.5"/>`;
}

// ---------- layout ----------

/** Dot radius by reach at desktop width. */
export const REACH_RADIUS = [0, 3.6, 5.6, 7.6, 9.8, 12.4];

export interface Node extends SimulationNodeDatum {
  p: Point;
  r: number;
  tx: number;
  ty: number;
  total: number;
  color: string;
  x: number;
  y: number;
}

export interface Layout {
  width: number;
  height: number;
  plot: { left: number; right: number; top: number; bottom: number };
  months: string[];
  xOf: (month: string) => number;
  yOf: (v: number) => number;
  yTicks: number[];
  nodes: Node[];
  labels: { company: string; total: number; x: number; y: number; color: string }[];
  callouts: { id: string; text: string; x: number; y: number; ax: number; ay: number; anchor: 'start' | 'end' }[];
  /** Incidents before the main axis starts. They sit in a narrow slice on the left. */
  early: Point[];
  /** The narrow early slice and the break mark, if any. */
  slice: { x0: number; x1: number; months: string[]; breakX: number } | null;
}

export interface LayoutOptions {
  width: number;
  height: number;
  start: string;
  end: string;
}

/** The main time axis starts here. Earlier incidents sit in a narrow slice on the left, after a break mark. */
export const CHART_START = '2025-11';

export function layoutChart(points: Point[], o: LayoutOptions): Layout {
  const narrow = o.width < 600;
  const width = o.width;
  const height = Math.max(220, o.height);
  const scale = Math.max(0.7, Math.min(1, width / 900, height / 420));
  const plot = { left: narrow ? 44 : 56, right: width - (narrow ? 96 : 140), top: 26, bottom: height - 54 };
  const months = monthsBetween(o.start, o.end);
  const span = Math.max(1, months.length - 1);
  // A narrow slice for incidents before the main axis, then a break.
  const earlyMonths = [...new Set(points.filter((p) => p.month < o.start).map((p) => p.month))].sort();
  const sliceW = earlyMonths.length ? (narrow ? 34 : 46) : 0;
  const breakGap = earlyMonths.length ? (narrow ? 20 : 26) : 0;
  const mainLeft = plot.left + sliceW + breakGap;
  const xOf = (m: string) => {
    if (m < o.start) {
      const i = earlyMonths.indexOf(m);
      return earlyMonths.length === 1 ? plot.left + sliceW / 2 : plot.left + 8 + (i / (earlyMonths.length - 1)) * (sliceW - 16);
    }
    const i = Math.max(0, months.indexOf(m));
    return mainLeft + 14 + (i / span) * (plot.right - mainLeft - 28);
  };
  const slice = earlyMonths.length ? { x0: plot.left, x1: plot.left + sliceW, months: earlyMonths, breakX: plot.left + sliceW + breakGap / 2 } : null;

  // Running total per company, in date order.
  const byCompany = new Map<string, Point[]>();
  for (const p of [...points].sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.id.localeCompare(b.id))) {
    const list = byCompany.get(p.company) ?? [];
    list.push(p);
    byCompany.set(p.company, list);
  }
  const early = points.filter((p) => p.month < o.start);
  const maxTotal = Math.max(1, ...[...byCompany.values()].map((l) => l.length));
  // The top of the y-axis is always one more than the tallest staircase shown.
  const top = maxTotal + 1;
  const step = top <= 7 ? 1 : top <= 14 ? 2 : top <= 35 ? 5 : 10;
  const yOf = (v: number) => plot.bottom - (v / top) * (plot.bottom - plot.top);
  const yTicks: number[] = [];
  for (let v = 0; v <= top; v += step) yTicks.push(v);

  const nodes: Node[] = [];
  for (const [company, list] of byCompany) {
    list.forEach((p, k) => {
      const tx = xOf(p.month);
      const ty = yOf(k + 1);
      const a = nodes.length * 2.39996;
      nodes.push({
        p,
        r: REACH_RADIUS[p.reach] * scale,
        tx,
        ty,
        total: k + 1,
        color: companyColor(company),
        x: tx + Math.cos(a) * 0.5,
        y: ty + Math.sin(a) * 0.5,
      });
    });
  }

  // Push overlapping dots apart into small clusters. Every dot stays clickable.
  const sim = forceSimulation(nodes)
    .force('x', forceX<Node>((d) => d.tx).strength(0.6))
    .force('y', forceY<Node>((d) => d.ty).strength(0.6))
    .force('collide', forceCollide<Node>((d) => d.r + 1.4).strength(1).iterations(6))
    .stop();
  for (let i = 0; i < 320; i++) sim.tick();
  for (const n of nodes) {
    n.x = Math.max(plot.left + n.r, Math.min(plot.right + 36 - n.r, n.x));
    n.y = Math.max(plot.top + n.r, Math.min(plot.bottom - n.r, n.y));
  }
  nodes.sort((a, b) => b.r - a.r || a.p.id.localeCompare(b.p.id));

  // End labels: company name and total, next to each staircase's last dot.
  const labels = [...byCompany.entries()]
    .map(([company, list]) => {
      const mine = nodes.filter((n) => n.p.company === company);
      if (!mine.length) return null;
      const last = nodes.find((n) => n.p.id === list.at(-1)!.id) ?? mine.at(-1)!;
      const right = Math.max(...mine.map((n) => n.x + n.r));
      return { company, total: list.length, x: Math.min(right + 8, width - 4), y: last.y, color: companyColor(company) };
    })
    .filter((x): x is NonNullable<typeof x> => !!x);
  labels.sort((a, b) => a.y - b.y);
  const gap = narrow ? 14 : 16;
  for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < gap) labels[i].y = labels[i - 1].y + gap;
  const over = labels.length ? labels.at(-1)!.y - plot.bottom : 0;
  if (over > 0) for (const l of labels) l.y -= over;

  // Callouts beside ringed dots, placed up and to the left when the label fits
  // there, else up and to the right. When it fits on neither side (narrow
  // phones), it slides inward so the whole label stays inside the chart.
  // Width is estimated from the text: 12 px semibold Inter is about 7 px a character.
  const callouts = nodes
    .filter((n) => n.p.callout)
    .sort((a, b) => a.y - b.y)
    .map((n, i) => {
      const dx = n.r + 10;
      const w = n.p.callout!.length * 7;
      const leftX = n.x - dx - 14;
      const rightX = n.x + dx + 14;
      const leftRoom = leftX - plot.left;
      const rightRoom = width - 4 - rightX;
      const anchor: 'start' | 'end' = leftRoom >= w ? 'end' : rightRoom >= w ? 'start' : leftRoom >= rightRoom ? 'end' : 'start';
      const x = anchor === 'end'
        ? Math.min(width - 4, Math.max(leftX, 4 + w))
        : Math.max(4, Math.min(rightX, width - 4 - w));
      const y = Math.max(plot.top + 10, n.y - 18 - i * 4);
      return { id: n.p.id, text: n.p.callout!, x, y, ax: n.x + (anchor === 'end' ? -n.r - 3 : n.r + 3), ay: n.y, anchor };
    });
  for (let i = 1; i < callouts.length; i++) if (Math.abs(callouts[i].y - callouts[i - 1].y) < 16) callouts[i].y = callouts[i - 1].y + 16;

  return { width, height, plot, months, xOf, yOf, yTicks, nodes, labels, callouts, early, slice };
}

// ---------- static SVG ----------

const GRID = '#E4E3DE';
const MUTED = '#6B6B66';

export function dotAria(p: Point): string {
  return `${p.title}. ${p.company}. ${p.dateLabel}. ${REACH_LABELS[p.reach]}. ${METHODS[p.method].label}. ${statusText(p.status)}.${p.hasStory ? ' Full story available.' : ''}`;
}

/** Year labels at each January and at the first month. */
export function xTicks(months: string[]): string[] {
  return months.filter((m, i) => i === 0 || m.endsWith('-01'));
}

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Gridlines, axes and their titles, as SVG. The build and the browser both use it.
 * x-axis: a small tick every month, labels every quarter (Dec, Mar, Jun, Sep),
 * the year on a second line under its months, and a centered title.
 */
export function axisSvg(l: Layout): string {
  const out: string[] = [];
  const right = l.plot.right + 36;
  const base = l.plot.bottom;
  for (const v of l.yTicks) {
    out.push(`<line x1="${l.plot.left}" x2="${right}" y1="${l.yOf(v)}" y2="${l.yOf(v)}" stroke="${GRID}" stroke-width="0.5"/>`);
    out.push(`<text x="${l.plot.left - 8}" y="${l.yOf(v) + 4}" text-anchor="end" class="axis">${v}</text>`);
  }
  const midY = (l.plot.top + l.plot.bottom) / 2;
  out.push(`<text class="axis-title" transform="translate(14,${midY}) rotate(-90)" text-anchor="middle">Escapes so far, per company</text>`);
  out.push(`<text class="axis-note" x="${l.plot.left + 6}" y="${l.plot.top - 10}">Each company's dots climb as its escapes add up</text>`);

  // Baseline, broken between the early slice and the main axis.
  const mainStart = l.slice ? l.slice.breakX + 8 : l.plot.left;
  if (l.slice) {
    out.push(`<line x1="${l.slice.x0}" x2="${l.slice.breakX - 8}" y1="${base}" y2="${base}" stroke="#8A8A85" stroke-width="0.75"/>`);
    const bx = l.slice.breakX;
    out.push(`<line x1="${bx - 7}" y1="${base + 6}" x2="${bx - 1}" y2="${base - 6}" stroke="#6B6B66" stroke-width="1"/>`);
    out.push(`<line x1="${bx + 1}" y1="${base + 6}" x2="${bx + 7}" y2="${base - 6}" stroke="#6B6B66" stroke-width="1"/>`);
  }
  out.push(`<line x1="${mainStart}" x2="${right}" y1="${base}" y2="${base}" stroke="#8A8A85" stroke-width="0.75"/>`);

  const all = [...(l.slice?.months ?? []), ...l.months];
  const quarter = (m: string) => [12, 3, 6, 9].includes(Number(m.slice(5, 7)));
  for (const m of all) {
    const x = l.xOf(m);
    const q = quarter(m) || l.slice?.months.includes(m);
    out.push(`<line x1="${x}" x2="${x}" y1="${base}" y2="${base + (q ? 5 : 3)}" stroke="#8A8A85" stroke-width="0.75"/>`);
    if (q) out.push(`<text x="${x}" y="${base + 17}" text-anchor="middle" class="axis">${SHORT[Number(m.slice(5, 7)) - 1]}</text>`);
  }
  // Years on a second line, centered under their labelled months.
  const groups = new Map<string, number[]>();
  const yearOf = (m: string) => (l.slice?.months.includes(m) ? `e${m.slice(0, 4)}` : m.slice(0, 4));
  for (const m of all) if (quarter(m) || l.slice?.months.includes(m)) {
    const key = yearOf(m);
    groups.set(key, [...(groups.get(key) ?? []), l.xOf(m)]);
  }
  for (const [key, xs] of groups) {
    out.push(`<text x="${(Math.min(...xs) + Math.max(...xs)) / 2}" y="${base + 31}" text-anchor="middle" class="axis axis-year">${key.replace('e', '')}</text>`);
  }
  out.push(`<text x="${(mainStart + right) / 2}" y="${l.height - 4}" text-anchor="middle" class="axis-title">When the escape happened</text>`);
  return out.join('');
}

export function renderChartSvg(l: Layout, hrefOf: (p: Point) => string = (p) => p.url, selected?: string): string {
  const out: string[] = [];
  out.push(
    `<svg class="chart-svg" xmlns="http://www.w3.org/2000/svg" width="${l.width}" height="${l.height}" viewBox="0 0 ${l.width} ${l.height}" role="group" aria-label="Escapes over time. Each dot is one incident. Dots climb as each company's total grows.">`,
  );
  out.push(`<g class="grid">${axisSvg(l)}`);
  out.push('</g><g class="dots">');
  for (const n of l.nodes) {
    out.push(
      `<a class="dot${n.p.hasStory ? ' has-story' : ''}${selected === n.p.id ? ' selected' : ''}" href="${esc(hrefOf(n.p))}" data-id="${esc(n.p.id)}" aria-label="${esc(dotAria(n.p))}">` +
        `<title>${esc(dotAria(n.p))}</title>` +
        (n.p.hasStory
          ? `<circle class="ring" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(n.r + 3.5).toFixed(1)}" fill="none" stroke="${n.color}" stroke-width="1"/>`
          : '') +
        `<circle class="mark" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${n.r.toFixed(1)}" fill="${n.color}" stroke="#FFFFFF" stroke-width="0.75"/>` +
        `</a>`,
    );
  }
  out.push('</g><g class="callouts">');
  const byId = new Map(l.nodes.map((n) => [n.p.id, n]));
  for (const c of l.callouts) {
    const n = byId.get(c.id)!;
    out.push(
      `<a class="callout" href="${esc(hrefOf(n.p))}" data-id="${esc(c.id)}">` +
        `<path d="M${c.ax.toFixed(1)},${c.ay.toFixed(1)} Q${((c.ax + c.x) / 2).toFixed(1)},${c.ay.toFixed(1)} ${(c.x + (c.anchor === 'end' ? 4 : -4)).toFixed(1)},${(c.y - 4).toFixed(1)}" fill="none" stroke="#8A8A85" stroke-width="0.75"/>` +
        `<text x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}" text-anchor="${c.anchor}" class="callout-text">${esc(c.text)}</text></a>`,
    );
  }
  out.push('</g><g class="labels">');
  for (const lb of l.labels) {
    out.push(
      `<text x="${lb.x.toFixed(1)}" y="${(lb.y + 4).toFixed(1)}" class="end-label"><tspan font-weight="600">${esc(lb.company)}</tspan> <tspan fill="${MUTED}">${lb.total}</tspan></text>`,
    );
  }
  out.push('</g></svg>');
  return out.join('');
}

/** The size key: five circles, smallest to largest. */
export function renderSizeKey(scale = 1): string {
  let x = 4;
  const parts: string[] = [];
  for (let r = 1; r <= 5; r++) {
    const rad = REACH_RADIUS[r] * scale;
    x += rad;
    parts.push(`<circle cx="${x.toFixed(1)}" cy="14" r="${rad.toFixed(1)}" fill="none" stroke="#6B6B66" stroke-width="0.75"/>`);
    x += rad + 8;
  }
  return `<svg width="${Math.ceil(x)}" height="28" viewBox="0 0 ${Math.ceil(x)} 28" aria-hidden="true">${parts.join('')}</svg>`;
}

export function chartPath(base: string, id: string): string {
  return `${base.replace(/\/$/, '')}/chart/${id}/`;
}
