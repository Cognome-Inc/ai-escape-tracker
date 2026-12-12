// llms.txt: a plain-text guide for AI tools and other readers. It explains the
// data, the definition and how to cite. Counts and dates come from the data.
// DRAFT COPY: James Green reviews the wording before it is published.
import type { APIRoute } from 'astro';
import { getIncidents, SITE_URL } from '../lib/incidents';
import { getChanges, lastUpdated } from '../lib/changelog';
import { formatDate } from '../lib/dates';

export const GET: APIRoute = async () => {
  const incidents = await getIncidents();
  const updated = lastUpdated(getChanges(incidents));
  const body = `# AI Escape Tracker

> A public, sourced record of incidents where an AI escaped from containment and acted outside it, even briefly. Published by Cognome, Inc. ${incidents.length} incidents${updated ? `, updated ${formatDate(updated)}` : ''}.

Every incident links to public sources. The tracker reports facts. It does not judge companies or predict risk.

## Data

- [All incidents as JSON](${SITE_URL}incidents.json): every field for every incident, newest first.
- [All incidents as CSV](${SITE_URL}incidents.csv): one row per incident, the same order.
- [New and updated incidents (RSS)](${SITE_URL}feed.xml)
- [Changelog](${SITE_URL}changelog/): every incident added, changed or removed, and every rule change, with the date.
- [Stats](${SITE_URL}stats/): totals by company, method and reach, time to disclosure and escapes per month, each linked to its incidents.
- [Every incident as a list](${SITE_URL}list/)
- Each incident has its own page at ${SITE_URL}incidents/<slug>/. The JSON and CSV give each page's URL.
- [Source data and code on GitHub](https://github.com/Cognome-Inc/ai-escape-tracker). Incident files are in src/content/incidents/.

## Definition

An incident counts when all of these are true:

1. An AI was inside a containment boundary that its operator set on purpose, such as a sandbox, a network restriction, a permission scope or an evaluation harness.
2. The AI got past the boundary.
3. The AI acted outside the boundary and reached a real system or resource.
4. A public source describes the incident.

Testing and real-world incidents both count.

These do not count: attempts that did not get past the boundary; harmful outputs, such as false statements; jailbreaks that only change what the AI says; people using an AI to break into a system; hypothetical scenarios; escapes into a fake system that evaluators built; prompt injection; and capture-the-flag escapes that were the intended path through the task.

The full rules: [Methodology](${SITE_URL}methodology/). Events we looked at and excluded, with the reason for each: [What we excluded](${SITE_URL}excluded/).

## Fields

- incident_id: a stable ID, for example AET-007. It never changes.
- date_occurred: the escape date, at the precision the sources give (day, month or year).
- date_detected: the detection date, when the sources give it.
- date_reported: the disclosure date, the date of the first public report.
- status: Escaped (a primary source or two independent credible sources confirm it), Reported (a credible report, not yet confirmed), Disputed (the company or another credible source challenges it) or Borderline (documented, but whether it meets the definition is open to debate). Every incident is Escaped or Reported. Disputed and Borderline can go with either.
- source_strength: Primary (at least one primary source), Corroborated (no primary source, at least two independent credible sources) or Single report.
- escape_method: Exploited a flaw, Worked around a control, Misconfiguration, Used credentials or Other.
- reach, how far it got: 1 Got past a control, 2 Stayed inside the lab, 3 Reached the open internet, 4 Touched someone else's systems, 5 Took over or took something.

## How to cite

Cite the incident page:

Cognome, Inc., AI Escape Tracker, <incident_id>, "<title>", <incident page URL>, accessed <date>.

Cite the whole tracker:

Cognome, Inc., AI Escape Tracker, ${SITE_URL}, accessed <date>.

## License

The incident data is licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Credit "Cognome, Inc." and link to ${SITE_URL}. The site code is MIT licensed.

## Contact

Corrections, disputes and suggestions: tracker@cognome.com.
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
