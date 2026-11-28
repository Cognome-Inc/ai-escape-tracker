# AI Escape Tracker

The AI Escape Tracker is a public, sourced timeline of incidents where an AI escaped from containment and acted outside it, even briefly.

Cognome, Inc. publishes the tracker at [www.cognome.com/ai-escape-tracker](https://www.cognome.com/ai-escape-tracker).

The tracker is neutral and data-driven. Every claim links to a public source. The site has no comments.

## What counts as an escape

An escape is an incident where an AI got out of the environment it was contained in and acted outside it.

- An escape during testing counts.
- An escape in real-world use counts.
- A brief escape counts.
- An attempt that did not get out does not count.
- A harmful output, such as bad advice or a false statement, does not count.

The timeline places each incident at the date it happened. It does not use the date it was reported.

[METHODOLOGY.md](METHODOLOGY.md) gives the full rules.

## Statuses

Each incident has one status.

| Status | Meaning |
|---|---|
| Escaped | A primary source or at least two independent credible sources confirm the incident. |
| Reported | A credible source reports the incident. No one has confirmed it yet. |
| Disputed | The company or other credible sources challenge the account. |

## Suggest an incident or a correction

Anyone can suggest a change. Only James Green approves what goes live.

- To suggest an incident, [open a "Suggest an incident" issue](https://github.com/Cognome-Inc/ai-escape-tracker/issues/new?template=suggest-incident.yml).
- To fix an error, [open a "Correction" issue](https://github.com/Cognome-Inc/ai-escape-tracker/issues/new?template=correction.yml).
- To add or change an incident file yourself, open a pull request. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

Include at least one public source link with every suggestion.

## Licenses

This repository uses two licenses.

| What | License | File |
|---|---|---|
| Code | MIT | [LICENSE](LICENSE) |
| Incident data in `src/content/incidents/` | CC BY 4.0 | [LICENSE-DATA](LICENSE-DATA) |

To reuse the data, credit "Cognome, Inc." and link to [www.cognome.com/ai-escape-tracker](https://www.cognome.com/ai-escape-tracker).

The Cognome name and logo are trademarks of Cognome, Inc. Neither license covers them.

## Run the site locally

You need Node.js 22.23.4 or later. The `.nvmrc` file sets Node.js 24.

1. Install the dependencies:
   ```bash
   npm ci
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open http://localhost:4321/ai-escape-tracker/.

To run the same check as CI, run this command:

```bash
npm run validate
```

The check does four things:

1. It type-checks the project.
2. It builds the site. The build fails if an incident file breaks the schema.
3. It confirms that the built site contains no JavaScript.
4. It confirms that the schema rejects a known bad incident file.

## Project layout

| Path | Contents |
|---|---|
| `src/content/incidents/` | One Markdown file per incident. |
| `src/content.config.ts` | The strict incident schema. |
| `src/pages/` | The site pages and the `incidents.json` export. |
| `tests/fixtures/invalid-incident.md` | A deliberately bad incident file for the validation test. The site never publishes it. |
| `scripts/` | The validation scripts that CI runs. |
| `.github/` | Issue templates, the pull request template, code owners and the CI workflow. |

## Tech

- [Astro](https://astro.build/) with static output only.
- Every page is plain HTML and CSS. The site ships no JavaScript.
- Azure Static Web Apps will host the site.
