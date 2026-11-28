# CLAUDE.md

This file gives the rules for AI coding sessions in this repository. Follow every rule.

## What this project is

- The AI Escape Tracker is a public, sourced timeline of incidents where an AI escaped from containment and acted outside it, even briefly.
- Cognome, Inc. publishes it.
- The site will be served at https://www.cognome.com/ai-escape-tracker/.
- Azure Static Web Apps hosts it on the Free plan. Azure subscription: "Startup credit (exp May 2027)". Resource group and app: `ai-escape-tracker`, East US 2.
- Azure address: https://red-cliff-058bdac0f.8.azurestaticapps.net/ai-escape-tracker/.
- The www.cognome.com proxy is not set up yet.
- The repository is public: https://github.com/Cognome-Inc/ai-escape-tracker.

## Scope rules

- Testing escapes count.
- Real-world escapes count.
- Attempts that did not get out do not count.
- Harmful outputs, such as bad advice or false statements, do not count.
- An escape into a simulated environment does not count. If evaluators built the fake system that the AI reached, the AI did not reach a real system.
- Prompt injection does not count. If a person tricked or instructed the AI through injected content and it then acted outside its scope, leave the incident out.
- A capture-the-flag escape counts only if the AI crossed a real boundary that the evaluators did not intend it to cross. It does not count if the escape was the intended path through the task.
- METHODOLOGY.md holds the full rules. James Green decided every open question. The DRAFT banner stays until James Green removes it. Do not remove it yourself.

## Contact

- The private contact address is tracker@cognome.com. Companies and anyone else can use it.
- Mention this address wherever the docs explain disputes, corrections or how to contribute.

## Editorial rules

- Keep the site neutral and data-driven.
- Link every claim to a public source.
- Do not add comments to the site.
- Do not write incidents from memory. Every incident needs sources that you or the user checked.
- Do not invent sources, URLs, dates or quotes.
- Do not add personal data about private individuals.
- Do not add patient data, protected health information or screenshots from customer environments.

## Publishing rules

- Only James Green can publish changes.
- Others suggest changes through issues or pull requests.
- James Green merges or closes each pull request.
- The CI check must pass before anything is published.
- Do not merge a pull request. Do not push incident changes to main unless James Green tells you to in the session.

## Removal rules

- Remove an incident only when new information shows that it never met the definition. For example, a source was wrong, or the AI never got out.
- Put the removal and the reason in the commit message.
- Do not remove an incident because the AI was contained later. That incident still counts and stays.

## Review rules

- There is no review schedule.
- Review an incident again only when someone requests a review or new information appears.
- Set `last_reviewed` to the date of the most recent review.
- Do not add a check that flags incidents as overdue for review.

## Status rules

| Status | Meaning |
|---|---|
| Escaped | A primary source or at least two independent credible sources confirm it. |
| Reported | A credible report that is not confirmed yet. |
| Disputed | The company or other credible sources challenge the account. |

## Look

- The site looks like a status page.
- The home page chart has two views: "Timeline" (one row per AI company, months left to right) and "Escapes over time" (one cumulative line per company, labeled at the end with the name and total).
- A dot sits at the month of `date_occurred` when the month or day is known, drawn solid.
- When `date_occurred` is year-only, the dot sits at the month of `date_reported`, drawn hollow, labeled "On or before <month year>".
- Do not draw bars for date ranges.
- Dot color is the escape method. Dots in the same month stack vertically.
- Method colors (src/lib/methods.ts): Exploited a flaw #320E3B, Worked around a control #0097A7, Misconfiguration #FFAB40, Used credentials #EEFF41, Other #C9A4D2. They pass colorblind and normal-vision checks on all pairs. Every dot has a #320E3B outline so light colors meet the 3:1 rule. Run the dataviz skill's validator before you change them.
- Never use color alone. The legend, hover card, table and incident page always name the method.
- Show "Company not named" as the company when the sources do not name it. Sort that row last.
- Controls above the chart: view, range (All time, 12 months, 6 months, 90 days) and filter chips for method, company, environment and status. The counts (escapes shown, days since last escape, AI companies, real-world escapes) follow the filters.
- Caption text uses #5F6F78, not Blue Grey, so small text meets 4.5:1.
- Use the Cognome brand: Deep Purple, Bright Purple, Inter and Barlow. Load the cognome-brand skill for visual changes.
- Host fonts with the site. Do not load fonts from Google Fonts or other outside services.
- Show status with text as well as color.

## Tech rules

- Use Astro with static output only. Do not add an adapter or server code.
- Every page must be complete as plain HTML without JavaScript. Search engines and AI tools must read everything.
- JavaScript is a layer on top, only on the home page. Without it, the page shows the counts, a static timeline drawn at build time, and the full incidents table.
- Load scripts only from the site itself. Do not load anything from outside hosts. Do not write inline scripts: the security policy blocks them. Put data in `<script type="application/json">`.
- Do not add a chart library. `src/lib/chart.ts` draws both the static and the interactive chart.
- Controls that need JavaScript start with the `hidden` attribute. The script removes it.
- `npm run check:static` fails if a script comes from outside the site, if an inline script would run, or if the static home page is missing any incident.
- The site uses `base: '/ai-escape-tracker'`. Build every internal link from `import.meta.env.BASE_URL`.
- Use Node.js 24 (see `.nvmrc`). Astro 7 needs Node.js 22.23.4 or later.

## Hosting rules

- Every push to `main` deploys to production through `.github/workflows/deploy.yml`. Treat a push to `main` as publishing.
- The deploy runs only after `npm run validate` passes. Do not remove or skip that step.
- The build writes to `dist/ai-escape-tracker/`. Keep that path. It must match the path on www.cognome.com so a proxy can pass it through unchanged.
- `npm run build` copies `azure/staticwebapp.config.json` and `azure/index.html` into `dist/`. Azure reads the config from there. The Azure uploader needs an `index.html` at the top of `dist/`, so keep `azure/index.html`.
- `azure/staticwebapp.config.json` redirects `/` to `/ai-escape-tracker/`, sets the 404 page and sets security headers. The Content-Security-Policy allows scripts from the site itself only (`script-src 'self'`).
- The deployment token is in the GitHub Actions secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. Never print it or write it to a file.
- The Static Web App is not linked to GitHub through Azure. Do not link it.

## Incident files

- Put one Markdown file per incident directly in `src/content/incidents/`.
- Name each file with lowercase letters, numbers and hyphens. Example: `2025-05-example-labs-sandbox-network-access.md`.
- Do not put any other `.md` file in that folder. The build treats every `.md` file there as an incident.
- The schema is in `src/content.config.ts`. Keep it strict. A bad file must fail the build.
- Put every date in quotes. Unquoted YAML dates are unsafe: the parser turns `2025-02-30` into March 2 without an error.
- Front matter fields: `title`, `date_occurred`, `date_reported`, `ai_company`, `model`, `environment`, `contained_in`, `status`, `escape_method`, `summary`, `sources`, `credits` (optional), `last_reviewed`.
- `escape_method` is one of `exploited-flaw`, `worked-around-control`, `misconfiguration`, `used-credentials`, `other`. METHODOLOGY.md section 6 defines them.
- `date_occurred` allows `"YYYY-MM-DD"`, `"YYYY-MM"` or `"YYYY"`. The other dates need `"YYYY-MM-DD"`. Source dates allow all three.
- Each source has `title`, `url`, `publisher`, `date` and `primary`.
- The body holds the full account.
- When you change the schema, update CONTRIBUTING.md, METHODOLOGY.md, the issue templates and `tests/fixtures/invalid-incident.md` to match.

## The validation test

- `tests/fixtures/invalid-incident.md` is deliberately invalid. Do not fix it.
- `scripts/test-validation.mjs` copies it into the incidents folder, runs `astro sync`, expects named errors and deletes the copy.
- The fixture never reaches the published site.

## Commands

- `npm ci` installs the dependencies.
- `npm run dev` starts the development server at http://localhost:4321/ai-escape-tracker/.
- `npm run validate` runs the full check: type check, build, script and no-JavaScript check, and validation test.
- CI runs `npm run validate` on every pull request (validate.yml) and before every deploy from main (deploy.yml).

## Licenses

- Code: MIT, copyright Cognome, Inc. See LICENSE.
- Incident data in `src/content/incidents/`: CC BY 4.0, attribution to Cognome, Inc. with a link to https://www.cognome.com/ai-escape-tracker. See LICENSE-DATA.

## Writing style

- Write all technical documents in simplified technical English.
- Use short sentences.
- Give one instruction per sentence.
- Use the active voice.
