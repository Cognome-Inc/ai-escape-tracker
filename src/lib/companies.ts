// Company display settings for the chart.
//
// Chart colors are exempt from the Cognome palette. They were given in the
// project brief and tested with the dataviz validator (all pairs):
//   colorblind separation worst pair 8.4, normal-vision worst pair 15.2.
// MiniMax (#C7417B) was added on 2026-12-05 by the same rule: it keeps every
// pair at colorblind separation 8 or more (its worst, with Google, is 8.4)
// and leaves the normal-vision worst pair at 15.2.
// Microsoft (#8F5520) was added on 2026-12-12 by the same rule: every pair
// stays at colorblind separation 8 or more, the worst pairs (8.4 and 15.2)
// are unchanged, and it passes the chroma floor and 3:1 contrast on white.
// Moonshot AI (#880464, deep plum) was added on 2026-12-12 by the same rule.
// A sweep of every color found no teal, yellow or red that keeps all pairs at
// colorblind separation 8 and normal-vision 15; plum does, and the worst pairs
// (8.4 and 15.2) are unchanged. It passes 3:1 contrast on white (9.3:1).
// xAI (#00009C, navy) was added on 2026-12-12 by the same rule. Its closest
// pairs are colorblind separation 10.1 and normal-vision 19.1, and the worst
// pairs (8.4 and 15.2) are unchanged. Like OpenAI and Moonshot AI it is darker
// than the validator's lightness band; no color inside the band cleared every
// pair as well. It passes 3:1 contrast on white (14.2:1).
// Mistral (#5A1E00, dark chestnut) was added on 2026-12-21 by the same rule.
// A sweep of every color with 3:1 contrast on white found only very dark
// browns that keep all pairs at the current worst values or better. Its
// closest pairs are colorblind separation 11.0 and normal-vision 17.5, and the
// worst pairs (8.4 and 15.2) are unchanged. Like OpenAI, Moonshot AI and xAI it
// is darker than the validator's lightness band. It passes 3:1 contrast on
// white (13.0:1).
// Two shades were adjusted to pass:
//   Alibaba            #6250D6 -> #6339C0 (was too close to Meta's blue)
//   Company not named  #A8A7A1 -> #B8B7B1 (was too close to Google's green)
// Google's green and the grey are below 3:1 on white, so the company name is
// always shown in text next to them (chart labels, hover card, table).

export const COMPANY_NOT_NAMED = 'Company not named';

/**
 * The name the site shows for a company. The data keeps "Company not named";
 * the site shows "Not named" everywhere (James Green, 2026-12-12). The data
 * files, ?company= links and the CSV and JSON keep the data value.
 */
export const NOT_NAMED_LABEL = 'Not named';
export function companyName(company: string): string {
  return company === COMPANY_NOT_NAMED ? NOT_NAMED_LABEL : company;
}

export const COMPANY_COLORS: Record<string, string> = {
  OpenAI: '#111111',
  Anthropic: '#EB6834',
  Google: '#1BAF7A',
  Meta: '#2A78D6',
  Alibaba: '#6339C0',
  MiniMax: '#C7417B',
  Microsoft: '#8F5520',
  'Moonshot AI': '#880464',
  xAI: '#00009C',
  Mistral: '#5A1E00',
  [COMPANY_NOT_NAMED]: '#B8B7B1',
};

/** Color for companies not in the list above. */
export const FALLBACK_COLOR = '#8A8A85';

export function companyColor(company: string): string {
  return COMPANY_COLORS[company] ?? FALLBACK_COLOR;
}

/**
 * Official logo files, by company. Empty until each company gives permission.
 * Put an approved file in src/assets/logos/ and record its source in
 * src/assets/logos/SOURCES.md before adding it here. Never recolor a logo.
 */
export const COMPANY_LOGOS: Record<string, string> = {};
