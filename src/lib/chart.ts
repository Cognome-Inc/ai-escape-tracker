// Chart model and SVG renderers for the home page.
// This module has no framework imports. The build uses it to draw the static
// timeline, and the browser script uses the same code to redraw it with filters.

import { DOT_OUTLINE, METHODS, METHOD_KEYS, type MethodKey } from './methods';

export const COMPANY_NOT_NAMED = 'Company not named';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface Point {
  id: string;
  url: string;
  title: string;
  company: string;
  method: MethodKey;
  status: 'Escaped' | 'Reported' | 'Disputed';
  environment: 'testing' | 'real-world';
  /** Month the dot sits in, "YYYY-MM". */
  month: string;
  /** True when date_occurred is year-only. The dot sits at the month reported. */
  hollow: boolean;
  /** Date text for people, for example "May 22, 2025" or "On or before June 2026". */
  dateLabel: string;
  /** The latest date the sources allow for the escape, "YYYY-MM-DD". */
  latest: string;
}

export interface PointInput {
  id: string;
  url: string;
  title: string;
  ai_company: string;
  escape_method: MethodKey;
  status: Point['status'];
  environment: Point['environment'];
  date_occurred: string;
  date_reported: string;
}

// ---------- dates ----------

export function monthLabel(month: string, short = false): string {
  const [y, m] = month.split('-');
  return `${(short ? MONTHS_SHORT : MONTHS)[Number(m) - 1]} ${y}`;
}

function dayLabel(date: string): string {
  const [y, m, d] = date.split('-');
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

function lastDayOfMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m, 0));
  return d.toISOString().slice(0, 10);
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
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
  const hollow = parts === 1;
  const month = hollow ? i.date_reported.slice(0, 7) : i.date_occurred.slice(0, 7);
  let dateLabel: string;
  let latest: string;
  if (parts === 3) {
    dateLabel = dayLabel(i.date_occurred);
    latest = i.date_occurred;
  } else if (parts === 2) {
    dateLabel = monthLabel(month);
    const end = lastDayOfMonth(month);
    latest = end < i.date_reported ? end : i.date_reported;
  } else {
    dateLabel = `On or before ${monthLabel(month)}`;
    latest = i.date_reported;
  }
  return {
    id: i.id,
    url: i.url,
    title: i.title,
    company: companyLabel(i.ai_company),
    method: i.escape_method,
    status: i.status,
    environment: i.environment,
    month,
    hollow,
    dateLabel,
    latest,
  };
}

// ---------- filters and counts ----------

export type Range = 'all' | '12m' | '6m' | '90d';

export const RANGES: { key: Range; label: string }[] = [
  { key: 'all', label: 'All time' },
  { key: '12m', label: '12 months' },
  { key: '6m', label: '6 months' },
  { key: '90d', label: '90 days' },
];

/** First month shown for a range. */
export function rangeStart(range: Range, today: string, points: Point[]): string {
  const thisMonth = today.slice(0, 7);
  if (range === '12m') return addMonths(thisMonth, -11);
  if (range === '6m') return addMonths(thisMonth, -5);
  if (range === '90d') {
    const d = new Date(Date.parse(`${today}T00:00:00Z`) - 90 * 86_400_000);
    return d.toISOString().slice(0, 7);
  }
  const first = points.map((p) => p.month).sort()[0];
  return first && first < thisMonth ? first : thisMonth;
}

export interface Stats {
  shown: number;
  daysSinceLast: number | null;
  companies: number;
  realWorld: number;
}

export function computeStats(points: Point[], today: string): Stats {
  const latest = points.map((p) => p.latest).sort().at(-1);
  return {
    shown: points.length,
    daysSinceLast: latest ? Math.max(0, daysBetween(latest, today)) : null,
    companies: new Set(points.map((p) => p.company).filter((c) => c !== COMPANY_NOT_NAMED)).size,
    realWorld: points.filter((p) => p.environment === 'real-world').length,
  };
}

/** Companies in display order: alphabetical, with "Company not named" last. */
export function orderCompanies(companies: Iterable<string>): string[] {
  return [...new Set(companies)].sort((a, b) => {
    if (a === COMPANY_NOT_NAMED) return 1;
    if (b === COMPANY_NOT_NAMED) return -1;
    return a.localeCompare(b);
  });
}

// ---------- SVG helpers ----------

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function dotLabel(p: Point): string {
  return `${p.title}. ${p.company}. ${p.dateLabel}. ${METHODS[p.method].label}. Status: ${p.status}.`;
}

/** One dot. Solid when the month is known; hollow when only the year is known. */
export function dotSvg(cx: number, cy: number, method: MethodKey, hollow: boolean, r = 7): string {
  const fill = METHODS[method].color;
  const outer = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${DOT_OUTLINE}" stroke-width="1.5"/>`;
  if (!hollow) return outer;
  return `${outer}<circle cx="${cx}" cy="${cy}" r="${(r * 0.45).toFixed(1)}" fill="#FFFFFF" stroke="${DOT_OUTLINE}" stroke-width="1"/>`;
}

const INK = '#222222';
const MUTED = '#5F6F78';
const GRID = '#E6E3F1';
const FONT = "font-family=\"Barlow, Inter, system-ui, sans-serif\"";

// ---------- timeline ----------

export interface TimelineOptions {
  start: string;
  end: string;
  /** Width the chart should fill, in pixels. */
  width: number;
  /** Companies to draw rows for, in order. Rows with no dots are still drawn. */
  companies: string[];
}

export const TIMELINE = { labelW: 168, minCol: 22, step: 17, pad: 12, axisH: 30, r: 7 };

export function renderTimeline(points: Point[], o: TimelineOptions): string {
  const months = monthsBetween(o.start, o.end);
  // The label column is a separate SVG pinned to the left, so company names stay
  // visible while the months scroll sideways on narrow screens.
  const narrow = o.width < 560;
  const labelW = narrow ? 124 : TIMELINE.labelW;
  const nameSize = narrow ? 12 : 14;
  const col = Math.max(TIMELINE.minCol, (o.width - labelW - 8) / Math.max(months.length, 1));
  const plotW = Math.round(col * months.length + 8);
  const idx = new Map(months.map((m, i) => [m, i]));

  // Group dots by company and month. Keep a stable order inside a month.
  const cells = new Map<string, Point[]>();
  for (const p of [...points].sort((a, b) => a.month.localeCompare(b.month) || a.title.localeCompare(b.title))) {
    if (!idx.has(p.month)) continue;
    const key = `${p.company}|${p.month}`;
    const list = cells.get(key) ?? [];
    list.push(p);
    cells.set(key, list);
  }

  const rows = o.companies.map((company) => {
    let max = 1;
    for (const m of months) max = Math.max(max, cells.get(`${company}|${m}`)?.length ?? 0);
    return { company, h: Math.max(52, TIMELINE.pad * 2 + (max - 1) * TIMELINE.step + TIMELINE.r * 2) };
  });
  const height = TIMELINE.axisH + rows.reduce((s, r) => s + r.h, 0) + 4;

  const labels: string[] = [];
  const plot: string[] = [];
  labels.push(`<svg class="tl-labels" xmlns="http://www.w3.org/2000/svg" width="${labelW}" height="${height}" viewBox="0 0 ${labelW} ${height}" aria-hidden="true">`);
  plot.push(
    `<svg class="tl-plot" xmlns="http://www.w3.org/2000/svg" width="${plotW}" height="${height}" viewBox="0 0 ${plotW} ${height}" role="group" aria-label="Timeline of escapes by AI company, ${esc(monthLabel(o.start))} to ${esc(monthLabel(o.end))}">`,
  );

  // Axis: a year label at each January and at the first month; a line for every month.
  months.forEach((m, i) => {
    const x = i * col;
    const isJan = m.endsWith('-01');
    if (months.length <= 8) {
      plot.push(`<text x="${x + 3}" y="14" ${FONT} font-size="12" font-weight="${isJan || i === 0 ? 600 : 400}" fill="${MUTED}">${monthLabel(m, true)}</text>`);
    } else if (isJan || i === 0) {
      plot.push(`<text x="${x + 3}" y="14" ${FONT} font-size="12" font-weight="600" fill="${MUTED}">${m.slice(0, 4)}</text>`);
    }
    plot.push(`<line x1="${x}" x2="${x}" y1="${isJan || i === 0 ? 0 : 20}" y2="${height}" stroke="${GRID}" stroke-width="${isJan ? 1.5 : 1}"/>`);
  });

  let y = TIMELINE.axisH;
  for (const row of rows) {
    const count = points.filter((p) => p.company === row.company && idx.has(p.month)).length;
    labels.push(`<line x1="0" x2="${labelW}" y1="${y}" y2="${y}" stroke="${GRID}"/>`);
    plot.push(`<line x1="0" x2="${plotW}" y1="${y}" y2="${y}" stroke="${GRID}"/>`);
    labels.push(
      `<text x="0" y="${y + 22}" font-family="Inter, system-ui, sans-serif" font-size="${nameSize}" font-weight="600" fill="#320E3B">${esc(row.company)}</text>`,
      `<text x="0" y="${y + 40}" font-family="Inter, system-ui, sans-serif" font-size="12" fill="${MUTED}">${count} ${count === 1 ? 'escape' : 'escapes'}</text>`,
    );
    months.forEach((m, i) => {
      const list = cells.get(`${row.company}|${m}`);
      if (!list) return;
      const cx = +((i + 0.5) * col).toFixed(1);
      list.forEach((p, k) => {
        const cy = y + TIMELINE.pad + TIMELINE.r + k * TIMELINE.step;
        plot.push(
          `<a class="dot" href="${esc(p.url)}" data-id="${esc(p.id)}" aria-label="${esc(dotLabel(p))}">` +
            `<title>${esc(dotLabel(p))}</title>` +
            `<circle class="hit" cx="${cx}" cy="${cy}" r="${TIMELINE.r + 4}" fill="transparent"/>` +
            dotSvg(cx, cy, p.method, p.hollow, TIMELINE.r) +
            `</a>`,
        );
      });
    });
    y += row.h;
  }
  labels.push(`<line x1="0" x2="${labelW}" y1="${y}" y2="${y}" stroke="${GRID}"/>`, '</svg>');
  plot.push(`<line x1="0" x2="${plotW}" y1="${y}" y2="${y}" stroke="${GRID}"/>`, '</svg>');
  return `<div class="tl">${labels.join('')}${plot.join('')}</div>`;
}

// ---------- escapes over time ----------

/** Fixed company colors. Color follows the company, never its rank. */
const COMPANY_COLORS = ['#320E3B', '#0097A7', '#FFAB40', '#6C1F80', '#C9A4D2', '#78909C'];

export function companyColors(allCompanies: string[]): Map<string, string> {
  const named = orderCompanies(allCompanies).filter((c) => c !== COMPANY_NOT_NAMED);
  const map = new Map<string, string>();
  named.forEach((c, i) => map.set(c, COMPANY_COLORS[i % (COMPANY_COLORS.length - 1)]));
  map.set(COMPANY_NOT_NAMED, '#78909C');
  return map;
}

export interface LinesOptions {
  start: string;
  end: string;
  width: number;
  companies: string[];
  colors: Map<string, string>;
}

export interface LinesLayout {
  svg: string;
  /** x position of each month column, for the crosshair. */
  xs: { month: string; x: number }[];
  /** Cumulative count per company per month. */
  series: { company: string; values: number[] }[];
  plot: { left: number; right: number; top: number; bottom: number };
}

export function renderLines(points: Point[], o: LinesOptions): LinesLayout {
  const months = monthsBetween(o.start, o.end);
  const H = 340;
  const plot = { left: 36, right: Math.max(o.width - 170, 260), top: 16, bottom: H - 32 };
  const width = Math.max(o.width, plot.right + 170);
  const x = (i: number) =>
    months.length === 1 ? (plot.left + plot.right) / 2 : plot.left + (i / (months.length - 1)) * (plot.right - plot.left);

  // Count escapes before the range so lines start at their running total.
  const series = o.companies.map((company) => {
    const mine = points.filter((p) => p.company === company);
    let running = mine.filter((p) => p.month < o.start).length;
    const values = months.map((m) => {
      running += mine.filter((p) => p.month === m).length;
      return running;
    });
    return { company, values };
  });
  const maxV = Math.max(1, ...series.flatMap((s) => s.values));
  const tick = maxV <= 5 ? 1 : maxV <= 12 ? 2 : maxV <= 30 ? 5 : 10;
  const top = Math.ceil(maxV / tick) * tick;
  const y = (v: number) => plot.bottom - (v / top) * (plot.bottom - plot.top);

  const out: string[] = [];
  out.push(
    `<svg class="lines-svg" xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}" role="img" aria-label="Cumulative escapes by AI company, ${esc(monthLabel(o.start))} to ${esc(monthLabel(o.end))}">`,
  );
  for (let v = 0; v <= top; v += tick) {
    out.push(`<line x1="${plot.left}" x2="${plot.right}" y1="${y(v)}" y2="${y(v)}" stroke="${GRID}"/>`);
    out.push(`<text x="${plot.left - 8}" y="${y(v) + 4}" text-anchor="end" ${FONT} font-size="12" fill="${MUTED}">${v}</text>`);
  }
  months.forEach((m, i) => {
    const show = months.length <= 8 || m.endsWith('-01') || i === 0;
    if (!show) return;
    const text = months.length <= 8 ? monthLabel(m, true) : m.endsWith('-01') || i === 0 ? m.slice(0, 4) : '';
    out.push(`<text x="${x(i)}" y="${H - 10}" text-anchor="middle" ${FONT} font-size="12" fill="${MUTED}">${text}</text>`);
  });

  // Step lines: the total changes at the month an escape happened.
  const ends: { company: string; total: number; y: number; color: string }[] = [];
  for (const s of series) {
    if (s.values.at(-1) === 0) continue;
    const color = o.colors.get(s.company) ?? '#78909C';
    let d = `M${x(0)},${y(s.values[0])}`;
    for (let i = 1; i < months.length; i++) d += `H${x(i)}V${y(s.values[i])}`;
    const dash = s.company === COMPANY_NOT_NAMED ? ' stroke-dasharray="5 4"' : '';
    out.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"${dash}/>`);
    ends.push({ company: s.company, total: s.values.at(-1)!, y: y(s.values.at(-1)!), color });
  }

  // End labels: company name and total. Nudge apart so they never overlap.
  ends.sort((a, b) => a.y - b.y);
  const gap = 18;
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < gap) ends[i].y = ends[i - 1].y + gap;
  const overflow = ends.length ? ends.at(-1)!.y - (plot.bottom + 4) : 0;
  if (overflow > 0) for (const e of ends) e.y -= overflow;
  for (const e of ends) {
    const lx = x(months.length - 1);
    out.push(`<circle cx="${lx}" cy="${y(e.total)}" r="4" fill="${e.color}" stroke="${DOT_OUTLINE}" stroke-width="1.5"/>`);
    out.push(
      `<text x="${lx + 10}" y="${e.y + 4}" font-family="Inter, system-ui, sans-serif" font-size="13" fill="${INK}"><tspan font-weight="600">${esc(e.company)}</tspan> (${e.total})</text>`,
    );
  }
  out.push(`<line class="crosshair" x1="0" x2="0" y1="${plot.top}" y2="${plot.bottom}" stroke="${MUTED}" stroke-dasharray="3 3" visibility="hidden"/>`);
  out.push('</svg>');
  return { svg: out.join(''), xs: months.map((m, i) => ({ month: m, x: x(i) })), series, plot };
}

export { METHODS, METHOD_KEYS };
