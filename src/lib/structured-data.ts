// schema.org Dataset markup for the main page.
import { SITE_URL } from './site';

const COGNOME = { '@type': 'Organization', name: 'Cognome, Inc.', url: 'https://www.cognome.com/' };
const LICENSE = 'https://creativecommons.org/licenses/by/4.0/';

export interface DatasetFacts {
  count: number;
  /** Most recent change, "YYYY-MM-DD". */
  updated: string | null;
  /** Earliest and latest escape dates, as the sources give them. */
  first: string | null;
  last: string | null;
}

export function datasetJsonLd(f: DatasetFacts): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'AI Escape Tracker',
    alternateName: 'AET',
    description:
      `A public, sourced record of ${f.count} incidents where an AI escaped from containment and acted outside it, ` +
      'in testing or in real-world use. Each incident has a stable ID, escape, detection and disclosure dates, ' +
      'the AI company, the escape method, how far the AI got, a status and links to public sources.',
    url: SITE_URL,
    creator: COGNOME,
    publisher: COGNOME,
    license: LICENSE,
    isAccessibleForFree: true,
    inLanguage: 'en',
    keywords: ['AI safety', 'AI containment', 'sandbox escape', 'AI agents', 'AI incidents', 'AI governance'],
    ...(f.updated ? { dateModified: f.updated } : {}),
    ...(f.first && f.last ? { temporalCoverage: `${f.first}/${f.last}` } : {}),
    measurementTechnique: `${SITE_URL}about/`,
    citation: `Cognome, Inc., AI Escape Tracker, ${SITE_URL}`,
    distribution: [
      { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE_URL}incidents.json` },
      { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${SITE_URL}incidents.csv` },
    ],
  };
}
