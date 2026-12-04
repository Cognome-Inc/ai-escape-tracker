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

Each incident has one or more statuses. Every incident has exactly one of Escaped or Reported, never both. Disputed and Borderline are optional and can go with either.

| Status | Meaning |
|---|---|
| Escaped | A primary source or at least two independent credible sources confirm the incident. |
| Reported | A credible source reports the incident. No one has confirmed it yet. |
| Disputed | The company or other credible sources challenge the account. |
| Borderline | The event is documented, but whether it meets the definition of an escape is open to debate. The incident page says why. |

## Suggest an incident or a correction

Anyone can suggest a change. Only James Green can publish changes.

- To suggest an incident, email tracker@cognome.com with a link to a public source. You can also [open a "Suggest an incident" issue](https://github.com/Cognome-Inc/ai-escape-tracker/issues/new?template=suggest-incident.yml) on GitHub.
- To fix an error, [open a "Correction" issue](https://github.com/Cognome-Inc/ai-escape-tracker/issues/new?template=correction.yml).
- To add or change an incident file yourself, open a pull request. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

Include at least one public source link with every suggestion.

To contact the tracker privately, email tracker@cognome.com. Companies and anyone else can use this address.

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
3. It confirms that scripts load only from the site itself, and that the home page shows every incident and the real day count without JavaScript.
4. It confirms that the schema rejects a known bad incident file.

## Project layout

| Path | Contents |
|---|---|
| `src/content/incidents/` | One Markdown file per incident. |
| `src/content.config.ts` | The strict incident schema. |
| `src/pages/` | The site pages and the `incidents.json` export. |
| `src/lib/chart.ts` | Chart layout and SVG drawing. The build and the browser script share it. |
| `src/lib/companies.ts` | Company chart colors and approved logo files. |
| `src/scripts/home.ts` | The split-flap counter, the interactive chart and the incident panel. |
| `src/components/Tracker.astro` | The tracker, rendered at `/` and at `/chart/<id>/` with one incident selected. |
| `src/lib/panel.ts` | The incident panel, shared by the build and the browser. |
| `STORY_STYLE.md` | Rules for writing and staging incident stories. |
| `STORY_PLAYBOOK.md` | The process for turning an incident into a story, from research to the review sheet. |
| `src/scripts/story.ts` | The story player. |
| `src/assets/logos/SOURCES.md` | Why there are no company logos yet, and how to add an approved one. |
| `tests/fixtures/invalid-incident.md` | A deliberately bad incident file for the validation test. The site never publishes it. |
| `scripts/` | The validation scripts that CI runs. |
| `.github/` | Issue templates, the pull request template, code owners and the CI and deploy workflows. |
| `azure/` | Files copied to the top of `dist/` for Azure: `staticwebapp.config.json` (redirects, 404 page, security headers) and a fallback `index.html` that links to `/ai-escape-tracker/`. |

## Tech

- [Astro](https://astro.build/) with static output only.
- Every page is complete as plain HTML and CSS. Search engines and AI tools read everything without JavaScript.
- On the home page, a script from the site itself adds the flip counter, the interactive chart and the incident stories. It uses D3, bundled with the site. It loads nothing from outside.
- Every incident has a share image. Selecting a dot moves the address to `/chart/<id>/`, which shows the chart with that dot selected and the incident's preview on LinkedIn.
- `/list/` shows every incident as a table.
- Azure Static Web Apps hosts the site.
- Search engines are kept out for now. Every page has a `robots` `noindex` meta tag (`src/layouts/Base.astro`), and every response has an `X-Robots-Tag: noindex` header (`azure/staticwebapp.config.json`). Remove both when path routing from cognome.com goes live.

## Hosting and deployment

Azure Static Web Apps hosts the site on the Free plan.

| Item | Value |
|---|---|
| Azure resource group | `ai-escape-tracker`, East US 2 |
| Static Web App | `ai-escape-tracker` |
| Azure address | https://red-cliff-058bdac0f.8.azurestaticapps.net/ai-escape-tracker/ |
| Public address | https://www.cognome.com/ai-escape-tracker/ |

How deployment works:

1. A push to `main` starts `.github/workflows/deploy.yml`.
2. The workflow runs `npm run validate`.
3. If the check passes, the workflow uploads `dist/` to Azure.
4. If the check fails, nothing is deployed.

The build writes the site to `dist/ai-escape-tracker/`. Azure serves it under `/ai-escape-tracker/`, the same path as on www.cognome.com. A proxy on www.cognome.com can pass the path through unchanged. The Azure root `/` redirects to `/ai-escape-tracker/`.

The workflow reads the deployment token from the GitHub Actions secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. Do not put the token in any file.

Pull requests run `.github/workflows/validate.yml`, which checks the change. Pull requests from a branch of this repository also run `.github/workflows/preview.yml`: after `npm run validate` passes, it deploys the change to its own Azure preview URL and posts the URL on the pull request. Closing the pull request removes the preview. Pull requests from forks get no preview. Only merging to `main` deploys to production.
