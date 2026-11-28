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
};

export interface Point {
  id: string;
  url: string;
  title: string;
  company: string;
  method: MethodKey;
  status: 'Escaped' | 'Reported' | 'Disputed';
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
  hasStory: boolean;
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
  date_reported: string;
  story?: unknown;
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
  const dateLabel =
    parts === 3 ? dayLabel(i.date_occurred) : parts === 2 ? monthLabel(month) : `On or before ${monthLabel(month)}`;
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
    hasStory: Boolean(i.story),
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
export const REACH_RADIUS = [0, 2.5, 4.6, 6.8, 9.2, 12];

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
}

export interface LayoutOptions {
  width: number;
  start: string;
  end: string;
}

export function layoutChart(points: Point[], o: LayoutOptions): Layout {
  const narrow = o.width < 600;
  const width = o.width;
  const height = narrow ? 380 : 440;
  const scale = Math.max(0.62, Math.min(1, width / 1000));
  const plot = { left: narrow ? 28 : 40, right: width - (narrow ? 104 : 150), top: 18, bottom: height - 34 };
  const months = monthsBetween(o.start, o.end);
  const span = Math.max(1, months.length - 1);
  const xOf = (m: string) => {
    const i = Math.max(0, months.indexOf(m));
    return plot.left + 12 + (i / span) * (plot.right - plot.left - 24);
  };

  // Running total per company, in date order.
  const byCompany = new Map<string, Point[]>();
  for (const p of [...points].sort((a, b) => a.sortDate.localeCompare(b.sortDate) || a.id.localeCompare(b.id))) {
    const list = byCompany.get(p.company) ?? [];
    list.push(p);
    byCompany.set(p.company, list);
  }
  const maxTotal = Math.max(1, ...[...byCompany.values()].map((l) => l.length));
  const step = maxTotal <= 6 ? 1 : maxTotal <= 12 ? 2 : maxTotal <= 30 ? 5 : 10;
  const top = Math.ceil(maxTotal / step) * step;
  const yOf = (v: number) => plot.bottom - (v / top) * (plot.bottom - plot.top);
  const yTicks: number[] = [];
  for (let v = 0; v <= top; v += step) yTicks.push(v);

  const nodes: Node[] = [];
  for (const [company, list] of byCompany) {
    list.forEach((p, k) => {
      const tx = xOf(p.month);
      const ty = yOf(k + 1);
      // Deterministic start: a small offset by index breaks ties between equal targets.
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
    .force('collide', forceCollide<Node>((d) => d.r + 1.2).strength(1).iterations(6))
    .stop();
  for (let i = 0; i < 320; i++) sim.tick();
  for (const n of nodes) {
    n.x = Math.max(plot.left + n.r, Math.min(plot.right + 40 - n.r, n.x));
    n.y = Math.max(plot.top + n.r, Math.min(plot.bottom - n.r, n.y));
  }
  // Larger dots first, so smaller dots are drawn on top.
  nodes.sort((a, b) => b.r - a.r || a.p.id.localeCompare(b.p.id));

  // End labels: company name and total, next to each staircase's last dot.
  const labels = [...byCompany.entries()].map(([company, list]) => {
    const last = nodes.find((n) => n.p.id === list.at(-1)!.id)!;
    const right = Math.max(...nodes.filter((n) => n.p.company === company).map((n) => n.x + n.r));
    return { company, total: list.length, x: Math.min(right + 8, width - 4), y: last.y, color: companyColor(company) };
  });
  labels.sort((a, b) => a.y - b.y);
  const gap = narrow ? 14 : 16;
  for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < gap) labels[i].y = labels[i - 1].y + gap;
  const over = labels.length ? labels.at(-1)!.y - plot.bottom : 0;
  if (over > 0) for (const l of labels) l.y -= over;

  return { width, height, plot, months, xOf, yOf, yTicks, nodes, labels };
}

// ---------- static SVG ----------

const GRID = '#E4E3DE';
const MUTED = '#6B6B66';

export function dotAria(p: Point): string {
  return `${p.title}. ${p.company}. ${p.dateLabel}. ${REACH_LABELS[p.reach]}. ${METHODS[p.method].label}. ${STATUS_LABELS[p.status]}.${p.hasStory ? ' Full story available.' : ''}`;
}

/** Year labels at each January and at the first month. */
export function xTicks(months: string[]): string[] {
  return months.filter((m, i) => i === 0 || m.endsWith('-01'));
}

export function renderChartSvg(l: Layout): string {
  const out: string[] = [];
  out.push(
    `<svg class="chart-svg" xmlns="http://www.w3.org/2000/svg" width="${l.width}" height="${l.height}" viewBox="0 0 ${l.width} ${l.height}" role="group" aria-label="Escapes over time. Each dot is one incident. Dots climb as each company's total grows.">`,
  );
  out.push('<g class="grid">');
  for (const v of l.yTicks) {
    out.push(`<line x1="${l.plot.left}" x2="${l.plot.right + 40}" y1="${l.yOf(v)}" y2="${l.yOf(v)}" stroke="${GRID}" stroke-width="0.5"/>`);
    out.push(`<text x="${l.plot.left - 8}" y="${l.yOf(v) + 4}" text-anchor="end" class="axis">${v}</text>`);
  }
  for (const m of xTicks(l.months)) {
    out.push(`<text x="${l.xOf(m)}" y="${l.height - 10}" text-anchor="middle" class="axis">${m.slice(0, 4)}</text>`);
  }
  out.push('</g><g class="dots">');
  for (const n of l.nodes) {
    out.push(
      `<a class="dot${n.p.hasStory ? ' has-story' : ''}" href="${esc(n.p.url)}" data-id="${esc(n.p.id)}" aria-label="${esc(dotAria(n.p))}">` +
        `<title>${esc(dotAria(n.p))}</title>` +
        (n.p.hasStory
          ? `<circle class="ring" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(n.r + 3.5).toFixed(1)}" fill="none" stroke="${n.color}" stroke-width="1"/>`
          : '') +
        `<circle class="mark" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${n.r.toFixed(1)}" fill="${n.color}" stroke="#FFFFFF" stroke-width="0.75"/>` +
        `</a>`,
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
