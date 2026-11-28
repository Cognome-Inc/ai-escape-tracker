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

Home page, top to bottom:

1. A factory safety sign: a rounded panel with a dark green band reading "Industry safety record", then "This industry has gone", flip-card digits, and "days without an AI escape*", with the footnote "*That we know of. Escapes are often disclosed weeks or months after they happen."
2. The headline "The rule was in the way" and one sentence under it.
3. One quiet row of controls: company buttons (with "All companies"), an "All escape methods" dropdown, an "All events" dropdown (Confirmed, Not yet confirmed, Disputed) and an "Exact dates only" switch, off by default.
4. The chart: escapes over time, dots only. One staircase per company: x is the month, y is that company's running total. No lines connect the dots.
5. A size key under the chart: five circles and "Dot size: how far it got".
6. The full incidents table, then "How to read this".

Chart rules:

- Every dot is solid. Year-only incidents sit at the month of `date_reported`; the hover card says "On or before <month year>".
- Dot radius follows `reach`: about 2.5, 4.6, 6.8, 9.2 and 12 px at desktop width. Larger dots are drawn behind smaller ones. Each dot has a thin white outline.
- Overlapping dots push apart into small clusters (`d3-force` collision in `src/lib/chart.ts`). No dot may hide another.
- Hairline gridlines, recessive axis labels, generous white space. Labels sit on the chart (company name and total at the end of each staircase), not in legends.
- Dot color is the company. Colors live in `src/lib/companies.ts` and are exempt from the Cognome palette: OpenAI #111111, Anthropic #EB6834, Google #1BAF7A, Meta #2A78D6, Alibaba #6339C0, Company not named #B8B7B1. They pass colorblind and normal-vision checks on all pairs. Run the dataviz skill's validator before you change them.
- A dot with a story gets a thin ring. Clicking it starts the story in place.
- The hover card shows title, company, date (or "On or before"), reach label, escape method and status. Mouse click or Enter opens the incident page. On touch, the first tap shows the card and the second tap opens it.

Story rules:

- `src/scripts/story.ts` plays a story as full-width frames. Next, Back, arrow keys, scrolling and swiping move between frames. On phones, frames are full-screen panels.
- Every number and statement in a story comes from the incident's `story` data or cites one of its sources. Do not add facts from memory.
- `?story=<id>&frame=<n>` opens a story at a frame. `&static=1` shows end states without animation. `&shot=1` hides the page above the story, for review screenshots only.
- The incident page shows the same story as plain HTML with numbered citations, plus its own share image (`og.png`), structured data and canonical link.

Brand rules:

- Typography, buttons and layout follow the Cognome brand (Inter body, Barlow labels, pill buttons).
- Exceptions requested by the project brief: serif headlines (Source Serif 4, self-hosted from `@fontsource/source-serif-4`), the chart colors, and the sign's green band (#1E5A3C). Nothing else may be off-brand.
- Lines are 1 px or finer. No shadows or gradients.
- Caption text uses #5F6F78, not Blue Grey, so small text meets 4.5:1.
- Host fonts with the site. Do not load fonts from outside services.
- Never use color alone. Text always names the company, method and status.
- Company logos: do not add any logo without written permission from the company. OpenAI, Meta and Google require permission. `src/assets/logos/SOURCES.md` records the terms and how to add an approved file. Never recolor a logo.

Motion:

- Respect "reduce motion" everywhere. Show the end state of every animation at once.
- The flip counter runs from 00 to the real number in about 2 seconds, fast first and slow at the end. The plain HTML always holds the final number.

## Tech rules

- Use Astro with static output only. Do not add an adapter or server code.
- Every page must be complete as plain HTML without JavaScript. Search engines and AI tools must read everything.
- JavaScript is a layer on top, only on the home page. Without it, the page shows the sign with the real number, a static chart drawn at build time, and the full incidents table.
- Use D3 for the chart and transitions. It is bundled from `node_modules` and served from the site. Import `d3-transition` explicitly in any script that uses `.transition()`: the bundler drops it otherwise.
- Load scripts only from the site itself. Do not load anything from outside hosts. Do not write inline scripts: the security policy blocks them. Put data in `<script type="application/json">` or `application/ld+json`.
- `src/lib/chart.ts` lays out and draws the chart for both the build and the browser.
- Controls that need JavaScript start with the `hidden` attribute. The script removes it.
- `npm run check:static` fails if a script comes from outside the site, if an inline script would run, if the static home page is missing any incident, or if the sign does not show the real number.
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
- Front matter fields: `title`, `date_occurred`, `date_reported`, `ai_company`, `model`, `environment`, `contained_in`, `status`, `escape_method`, `reach`, `summary`, `sources`, `credits` (optional), `last_reviewed`, `story` (optional).
- `reach` is 1 to 5 (METHODOLOGY.md section 7). When two scores fit, choose the lower one.
- `story` has eight beats: mission, wall, exploit, got_what_it_wanted, side_quest, who_got_hit, who_noticed, company_response, plus optional `timeline` and `figures`. Every statement cites a URL from the incident's `sources`. A beat the sources do not cover says "Not published". The build rejects a story source that is not in `sources`.
- Days since the last escape count only from incidents whose `date_occurred` has day precision.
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
