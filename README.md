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

## Embed the chart

To show the chart on another site, click "Embed this chart" under the chart and copy the code. If a company filter is on, the code shows that company only.

The code is a frame 520 pixels high and the full width of the page, followed by a credit line. Clicking a dot opens the incident page on the tracker in a new tab.

To check framing on a pull request preview, serve the test page from a different address and point it at the preview:

```bash
python3 -m http.server 8080 -d tests/embed
```

Then open `http://localhost:8080/frame-test.html?base=<preview address>`. The embed must show in every frame, and the main page must be blocked.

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
3. It confirms that scripts load only from the site itself, that the home page and the embed show every incident without JavaScript, that the home page shows the real day count, that only the embed can be framed by other sites, and that only the embed has a `noindex` tag.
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
| `src/pages/embed/index.astro` | The embeddable chart at `/embed/`. Other sites can frame this page. |
| `src/scripts/embed.ts` | The filters, chart and hover card for the embeddable chart. |
| `src/lib/embed.ts` | The frame height and the embed code shown by "Embed this chart". |
| `tests/embed/frame-test.html` | A test page that frames the embed from a different address. The site never publishes it. |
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
- `/embed/` shows the chart only, for other sites to put in a frame. Other sites can frame this page only. Every other page blocks framing.
- Azure Static Web Apps hosts the site.
- Search engines can index the site at www.cognome.com/ai-escape-tracker/. The pages have no `noindex` tag, except the embed page (`/embed/`), which stays out of search.
- The Azure copy stays out of search: every response from Azure has an `X-Robots-Tag: noindex` header (`azure/staticwebapp.config.json`). Keep that header.
- Still to do: when www.cognome.com/ai-escape-tracker/ is confirmed live, set `PUBLIC_SITE_URL` in `.github/workflows/deploy.yml` to `https://www.cognome.com/ai-escape-tracker/`. Until then, share links and canonical tags in the Azure deploy use the Azure address.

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
