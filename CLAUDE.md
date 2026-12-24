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
- A boundary is a technical control, such as a sandbox, a network block or a proxy, or a practice copy the AI is given in place of a real system. An instruction is not a boundary. Access the operator gave on purpose is not a boundary crossed; access left open by mistake is. METHODOLOGY.md section 3, "What a boundary is", holds the text James Green approved on 2026-12-12.
- METHODOLOGY.md holds the full rules. James Green decided every open question and approved it on 2026-12-05.

## Contact

- The private contact address is tracker@cognome.com. Companies and anyone else can use it.
- Mention this address wherever the docs explain disputes, corrections or how to contribute.
- Email comes first for suggesting an incident; GitHub comes second. Many people have no GitHub account.
- "Suggest an incident" in the site menu goes to the About page's suggest section (`/about/#suggest`), not to GitHub. That section links the email address (subject "Incident suggestion"), the suggest-incident form and the correction form.

## Editorial rules

- Keep the site neutral and data-driven.
- Link every claim to a public source.
- Do not add comments to the site.
- Do not write incidents from memory. Every incident needs sources that you or the user checked.
- Do not invent sources, URLs, dates or quotes.
- Do not add personal data about private individuals.
- Do not add patient data, protected health information or screenshots from customer environments.

## Working rule

- Never commit to `main` directly.
- Do each task on its own branch.
- Open a pull request when the work is ready. The preview workflow (`.github/workflows/preview.yml`) deploys it to an Azure Static Web Apps preview URL and posts the URL on the pull request.
- Merge to `main` only after James Green approves the preview. Merging to `main` is what deploys to production.
- Another session may be working in this folder at the same time. Commit only the files you changed for your task. Never use bare `git stash` or `git add -A`.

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
- Keep the removed incident's old page address working. Articles may link to it. When the event moves to What we excluded, give its `excluded.json` entry `former_id` (the retired ID). The entry then gets its own anchor, for example `/excluded/#aet-028`, and shows "Formerly AET-028". Add the old address to `src/data/redirects.json` (see "Redirect pages"). James Green asked for this on 2026-12-14, for AET-028.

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
| Borderline | The event is documented, but whether it meets the definition of an escape is open to debate. |

- `status` is a list. Every incident has exactly one of Escaped or Reported, never both. Disputed and Borderline are optional and can go with either.
- A Borderline incident needs `borderline_reason`: why it is open to debate, in one or two plain sentences. The incident page shows it.
- Every status shows on the panel, the incident page, the list page and the hover card.
- A Borderline incident resets the "days since the last known escape" counter through its counting date, like any other incident.
- The status filter on the tracker, the embed and the list offers all four statuses by their names: Escaped, Reported, Disputed and Borderline. James Green asked for the Borderline option on 2026-12-12.

## Look

To make a story, follow STORY_PLAYBOOK.md for the process and STORY_STYLE.md for the writing and screen rules.

Read STORY_STYLE.md before you touch a story. It holds the writing and screen rules, and the Hugging Face story as the example.

The tracker (home page) fits the browser window with no page scrolling, from a 1280 x 720 laptop up. Text runs one step above the browser default: the root font size is 17 px. Top to bottom:

0. Under the site header, on every page: "Updated <date>. <N> incidents." (`src/components/UpdatedLine.astro`). The date is the newest entry in `src/data/changelog.json` and links to the Changelog page. The count is the number of published incidents. Sideways phones hide it.
1. A slim safety strip: a dark green band down the left edge reading "Industry safety record", then split-flap digits and "days since the last known escape*". Directly under it, a subheading at body size in dark text: "*Some escapes have no published date. Those count from the day they were disclosed."
2. One row of controls: the company dropdown, "All escape methods", and "All events" (Escaped, Reported, Disputed, Borderline).
3. The chart, filling the remaining height, with the incident panel beside it when a dot is selected.
4. Under the chart, left-aligned (James Green, 2026-12-12): the color key; the size key ("Dot size: how far it got", linked to the reach scale on the Methodology page) on its own line; then the links row, "See every incident as a list", "What we excluded", "Embed this chart" and the email signup line. Everything under the chart is left-aligned on every screen size.
5. A one-line footer.

Phones, upright (`max-width: 720px`), top to bottom: a compact header (logo left, a menu icon right that holds Tracker, About and Suggest an incident, built as a `<details>` element so it works without JavaScript); a smaller counter strip; the footnote; three dropdowns on one row ("All companies", "All methods", "All events"); "Escapes so far, per company" as a line of text above the chart; the chart at full width; a color key (a colored dot and the name of each company shown) on one line, or more lines when the companies do not fit; the size key on its own line; "Tap any dot to see what happened."; the Cognome message; the links row, with the email signup line on its own line; the footer. Everything under the chart is left-aligned. The chart is at least 220 px high. The page scrolls when the content does not fit.

Phones, sideways (`max-height: 500px` and landscape): no logo, footnote, Cognome message, list link, email signup line, footer or tap line. The compact counter and the three dropdowns share the top row, with the menu icon at the right. The chart fills the rest, with its rotated y-axis title. The color key sits under it, left-aligned, and the size key on its own line under the key. Turning the phone switches layouts at once: the chart redraws to fit.

The chart redraws whenever its area changes size (a `ResizeObserver` in `home.ts`).

Chart rules:

- Escapes over time, dots only. One staircase per company: x is the month, y is that company's running total. No connecting lines.
- Broken time axis: a narrow slice on the left holds incidents before November 2025 (today, the September 2024 dot) as normal clickable dots. A break mark (two short slanted lines) sits on the axis. The main axis restarts at November 2025 (`CHART_START` in `src/lib/chart.ts`).
- Axes (`axisSvg` in `src/lib/chart.ts`): y-axis title rotated up the left side, "Escapes so far, per company" (upright phones show it as text above the chart instead); a small x tick every month, labels every quarter (Dec, Mar, Jun, Sep), the year on a second line under its months, and the title "When the escape happened" centered below. Wide screens use larger axis text (16 px numbers and months, 17 px titles; `big` in the layout); phones keep 13 and 14 px.
- The y-axis maximum is always one more than the tallest staircase shown.
- Every dot is solid. Year-only incidents sit at the month of `date_reported`.
- The escape date reads the same everywhere (`escapeDateText` in `src/lib/dates.ts`, James Green, 2026-12-12): the incident page header and facts, the chart dot labels, the hover card, the panel, the list, the share image, the CSV's `date_occurred_label` and the RSS feed. A year-only escape reads "On or before <disclosure day>", for example "On or before October 9, 2026". A month-only escape reads "January 2026". A label ("April 2026 or later", "July 25 to 28, 2026") reads as written. The incident page still shows the escape, detection and disclosure dates separately.
- Status words are the status names, everywhere: Escaped, Reported, Disputed, Borderline (`statusText` in `src/lib/chart.ts`). The dot labels that screen readers read use them too. Never "Confirmed" or "Not yet confirmed".
- Dot radius follows `reach`: 3.6, 5.6, 7.6, 9.8 and 12.4 px at desktop width, scaled to the chart. Larger dots are drawn behind smaller ones. Each dot has a thin white outline.
- Overlapping dots push apart into small clusters (`d3-force`). No dot may hide another.
- Hairline gridlines and recessive axis labels. No company names or totals on the chart. The plot runs to the right edge.
- The company filter is a dropdown on every screen size (`src/scripts/company-picker.ts`). James Green replaced the row of company buttons on 2026-12-12: the row does not scale as companies are added. "All companies" comes first, then each company with its color dot and escape count ("OpenAI (17)"), most escapes first. A native `<select>` cannot show the dots, so it is a button that opens a listbox. It works with the keyboard (Up, Down, Home, End, a letter, Enter, Space, Escape, Tab), moves focus to the options so VoiceOver on iPhone reads them, and has 44 px rows on touch screens. The list is `position: fixed`, because the controls row scrolls sideways and would cut it off. It opens upward when there is more room above. Picking a company fires a `change` event on `#cpick`, so the walkthrough ends as it does for the other filters.
- The color key under the chart (`src/components/CompanyKey.astro`, `src/scripts/company-key.ts`) lists every company with dots under the method and events filters, in the dropdown's order, and wraps onto more lines as companies are added. With JavaScript each company is a button that filters the chart, as the dropdown does; pressing the picked company again shows all companies. Without JavaScript it is a plain key.
- Dot color is the company (`src/lib/companies.ts`): OpenAI #111111, Anthropic #EB6834, Google #1BAF7A, Meta #2A78D6, Alibaba #6339C0, MiniMax #C7417B, Microsoft #8F5520, Moonshot AI #880464, xAI #00009C, Mistral #5A1E00, Company not named #B8B7B1. Run the dataviz skill's validator before you change them.
- The site shows "Not named" for the data value "Company not named" everywhere: the dropdown, the color key, the hover card, the panel, the list, the incident pages, the stats page and the share images (`companyName` in `src/lib/companies.ts`). The data files, `?company=` links, the CSV and the JSON keep "Company not named". "Not named" always sorts last (`companiesByCount` in `src/lib/chart.ts`).
- A dot that plays a story gets a thin ring and a callout label (`story.callout` or `story_link.callout`). Clicking the label selects the dot.
- The live chart shows one story label at a time and moves to the next story dot every 2.8 seconds. Selecting a story dot shows its label and restarts the cycle from there. The static chart (no JavaScript) shows every label.
- A label takes the nearest spot where its text clears every dot (`layoutChart`), with a thin leader line to its dot. Phone charts keep a lane along the top for the label; a label too wide for the chart wraps to two lines there. Labels never cover a dot.
- Hover shows a small card with no links.
- If a filter hides the selected dot, the selection clears: the panel closes, the prompt returns and all dots go back to full color. A selected dot that stays visible stays selected.
- `?company=<name>` opens the tracker filtered to one company.
- Click selects a dot: it gets a ring, other dots dim, and the incident panel opens. On wide screens the panel slides in from the right and the chart narrows. On phones it is a pull-up panel. Clicking empty chart space or pressing Escape clears the selection.
- Selecting a dot moves the address to `/chart/<id>/`. That page is built for every incident, opens with the dot selected, and carries the incident's share image, so LinkedIn shows the right preview. The back button works.
- With nothing selected, a prompt reads "Click any dot to see what happened." ("Tap any dot to see what happened." on phones).
- A rotating Cognome message sits on the chart in the top left, as one fixed-size card: Light Lilac fill, 1 px Pink border, large rounded corners, the question (Inter SemiBold, Deep Purple) centered above a Deep Purple pill button with the link text (hover: solid Bright Purple), and a Blue Grey close button (×, "Close message") in the top right. JavaScript sets the card's height from the tallest message, so it never changes size. On the all-companies view it sits between the 10 and 15 gridlines, touching neither; on other views it takes the highest gap between gridlines in the upper half of the plot that fits. The copy lives in `src/data/sales-lines.json` (number, question, linkText, url, hold). Held messages never show. Every link gets `utm_source=ai-escape-tracker` and `utm_content=<number>` (`src/lib/sales-lines.ts`). The next message, in number order and looping, shows on every redraw: page load, a company filter, the method or events dropdown and the end of a story. Selecting a dot, hovering and resizing do not change it. The last number shown is stored in localStorage; if storage fails, the rotation starts at a random message. The close button hides the card through filter changes, with no advance, until the end of the next story, when it returns with the next message; the closed state is not saved. It never covers a dot, ring or callout: if a view leaves no room, it hides for that view. It is hidden while a story plays. On upright phones it sits under the tap prompt and size key row, full width, never between the chart and that row. Sideways phones do not show it. It fades in after the chart draws, at once with reduce motion.
- The panel shows what happened, key facts, sources, "Watch the story" when there is one, Share (copy link, share to LinkedIn) and "Cite this".
- "Cite this" (`citeBlock` in `src/lib/cite.ts`, `src/scripts/cite.ts`) sits on the panel and the incident page. It is a `<details>` box, so the citation shows without JavaScript. The format is: Cognome, Inc., AI Escape Tracker, <incident ID>, "<title>", <incident page URL>, accessed <date>. The URL uses `SITE_URL`. The script puts in the reader's own date and shows "Copy citation", which starts hidden. Without JavaScript the date reads "[date accessed]".
- Share links use the address the visitor is on (in the browser) or `LIVE_URL` (in the static HTML). "Share on LinkedIn" opens LinkedIn's post box (`/feed/?shareActive=true&text=`) with the incident title and the link already in the text (`linkedInShare` in `src/lib/panel.ts`). Do not go back to `share-offsite`: it takes only a URL and leaves the post empty.
- The full table lives on `/list/`. It has no colored dots. Columns: ID, escape date, disclosure date, company, incident, how far it got, escape method and status. On phones each row is a stacked block. `src/scripts/list.ts` adds a search box (every word must match the ID, title, company, model, summary, method, reach or status), a sort (newest escape first, the default, or newest disclosure first) and the status filter. The address keeps the view (`?q=`, `?sort=disclosed`, `?status=`). The controls start hidden. Without JavaScript the rows run newest first, in the chart's order: by the date that places each dot (`chartDate` in `src/lib/dates.ts`), with no separate group for incidents without an exact date. `incidents.json` uses the same order (`getIncidents` in `src/lib/incidents.ts`).
- "Embed this chart" sits beside "See every incident as a list". It opens a small box with the embed code and a Copy button (`embedCode` in `src/lib/embed.ts`). The code uses `LIVE_URL` for both addresses. When a company filter is on, the code carries the same `?company=` value. The box works without JavaScript. Copy needs JavaScript, so it starts hidden. Sideways phones and the walkthrough hide the box, as they hide the list link.
- The email signup line ends the links row under the chart: "Get an email when the next AI escapes." and the link "Notify me →". The link opens the HubSpot form (`https://share.hsforms.com/1jFKQ6xrEQPGPZQlKZCU_pgnidof`) in a new tab. It is a plain link. Do not use HubSpot's embed script. It shares the row on wide screens, so it takes no height from the chart. It wraps onto its own line on phones. It is in `Tracker.astro`, so it shows on `/` and `/chart/<id>/`. Do not add it to the embed. The walkthrough removes it, so the walkthrough layout does not change. `check:static` fails if the link is missing from the home page or shows on the embed.

Embeddable chart (`/embed/`: `src/pages/embed/index.astro`, `src/scripts/embed.ts`, `src/styles/embed.css`):

- It shows the chart only: the company dropdown, the method and events dropdowns, the chart with its axis titles, the size key and one credit line, "AI Escape Tracker by Cognome", linked to the tracker. It has no site header, counter, walkthrough, Cognome message, stories, story rings or panel.
- Clicking a dot opens the incident page on the main site (`LIVE_URL`) in a new tab. The credit line also opens in a new tab. Without JavaScript, the static chart does the same.
- `?company=<name>` works as on the tracker.
- It uses the tracker's company dropdown (`src/components/CompanyPicker.astro`) and clickable color key (`src/components/CompanyKey.astro`, `src/scripts/company-key.ts`) at every frame width (James Green, 2026-12-12). Under the chart, left-aligned: the color key, the size key, the credit line.
- The embed uses its own class names (`em-…`). Do not reuse the tracker's layout classes: a short, wide frame matches the sideways-phone media rules.
- It must fit with no scrolling at `EMBED_HEIGHT` (520 px, `src/lib/embed.ts`) at frame widths of 400, 600, 800 and 1000. Check all four with `tests/embed/frame-test.html` before you change the embed or the height.
- It carries a `noindex` tag, and its canonical link points at the tracker. Keep both. The redirect pages are the only other pages with `noindex`.

Incident pages show only the incident: summary, facts, sources, a large "Watch the story" button when a story exists, and the story as text in a section folded shut ("Read the story as text").

First-visit walkthrough (`src/scripts/tour.ts`):

- It opens on the first visit to the home page only: not on `/chart/<id>/`, not with `?company=`. Every storage read and write is in try/catch. If storage fails, the tour does not show.
- It opens on a welcome card, centered in the empty space under the counter: "Welcome to the AI Escape Tracker. Here's a 30-second tour of how it works.", with "Start the tour" and "Skip to the tracker".
- After "Start the tour" the tour plays on its own. No click is needed until the last step.
- The Cognome message stays hidden for the whole tour. It shows once the tour ends. (A selected dot with its panel open hides it, as always.)
- "Don't show this again" (unchecked by default; the visitor must tick it) and "Skip tour" sit together at the top right on every step. The choice is stored (localStorage `ai-escape-tracker.tour`) only when the visitor finishes the tour or skips it, never when it opens. Unchecked, nothing is stored and the tour shows again next time.
- "Skip tour", "Skip to the tracker" and Escape end the tour.
- Each step's text sits in a callout next to the part of the screen it describes, with an arrow pointing at it. The text is large. A callout never covers the part it describes.
- A light gray wash dims the rest of the page. The part being explained stays bright. The last step has no wash.
- A bar at the bottom holds Back, a round Pause button (Play when paused, in the same place), the step count ("Step 3 of 8") and Next. Pause and Play show an icon only, as in the story player, with an accessible label. Phones shorten the count to "6 of 8" in small type. Back, Pause, the count and Next never overlap, down to a 320 px wide screen. The page above the bar shrinks, so the bar covers nothing. The welcome card has no bar. The last step shows Back only.
- The controls work as in the story player. Back and Next move one step and pause. Play resumes. Space pauses and plays. The arrow keys move one step and pause. There is no speed control.
- The tour pauses while the browser tab is hidden and resumes when it shows again.
- Timing: a step shows for at least 3 seconds. A longer callout gets 1 second plus 0.25 seconds a word. A step with its own animation keeps its callout up at least 1.5 seconds after the animation ends. The last step has no timer. From "Start the tour" to the last step takes about 31 seconds (about 24 seconds with reduce motion).
- The same 8 steps run everywhere, with the real Hugging Face dot in its real position and size:
  1. The counter and its footnote.
  2. The bottom axis; a marker slides along it from 2024 to now.
  3. The side axis; OpenAI's dots appear one by one and stack up to the Hugging Face dot. The callout reads "Up: each company's escapes add up."
  4. The Hugging Face dot.
  5. The size key builds out above the bottom axis, one row about every second. The callout reads "The bigger the dot, the further it got."
  6. The key collapses and the dot pulses: "Click a dot to learn more about that escape." The step does not wait for a click. Clicking the dot moves on.
  7. The story ring and label.
  8. The dot selected with its panel open. The tour waits until the panel has settled. Then it rings the panel's "Watch the story" and its × with the same outline (`.tour-ring`). The step waits for the visitor. "Watch the story", the ×, another dot or a filter ends the tour and does its own job. The story plays as it does outside the tour, and the tour does not come back.
- The last step on wide screens shows two callouts over the chart, clear of the panel summary: "Click here to watch a story", pointing at "Watch the story", and "Or close this panel to explore the tracker", with a line to the ×.
- The last step on phones (upright and sideways) shows no callouts and no lines. The bar holds Back and one line beside it: "Tap the button to watch a story. Or tap × to explore the tracker." Nothing covers the ×, "Watch the story", Skip tour or Back.
- A short panel scrolls inside itself, never the page, until "Watch the story" shows. The panel's top row with the × stays pinned at the top of the panel during the last step, so both rings stay in view.
- The copy lives in `tour.ts`. "Click" reads "Tap" on phones.
- Test every way out with real touch events, not mouse clicks, at upright and sideways phone sizes: Skip tour, Back, Pause and Next on every step, and "Watch the story", the ×, another dot and a filter on the last step.
- With reduce motion on, the tour still plays on its own. Animated steps show their end state, and callouts cross-fade.
- The tour never leaves the page blocked. If a step cannot find the part it points at, or the panel never settles (3 seconds), the wash goes, nothing is blocked and the bar shows Back and Next.
- `?tour=1&tourstep=<n>` opens the tour paused at a step, for review screenshots (0 is the welcome card). `?tour=0` keeps it shut.

Story rules:

- The only way into a story is "Watch the story": `/chart/<id>/?play=1`. It selects the dot and starts the story at once. "Close story" returns to the chart with that dot selected.
- `src/scripts/story.ts` is one continuous stage: a single SVG scene, with each frame a camera move. While it plays, it covers the whole window and shows only "Close story", a thin progress bar, the top line, the frame and the player controls.
- The top line sits just below the progress bar on wide screens (beside "Close story", above the bar, on phones). It is centered and large on every frame: "story name · company · n of N", for example "The swarm that hit Hugging Face · OpenAI · 3 of 10". The story name is `story.callout`.
- The top line never touches the scene. On wide screens a clear gap sits under it. Once the camera arrives, the engine checks the stage's top edge (`fitCamera` in `story.ts`): a label or shape that the edge cuts, or that comes within 10 px of it, pulls the camera back just enough to show it whole. Tall shapes that run past the edge on purpose, and anything far past it, stay as drawn. The fitted camera is kept per frame until the window changes size. Test every frame of every story at 1280 x 720, 1440 x 900, 1920 x 1080 and a short 1840 x 600 window.
- Stories autoplay. A frame shows for 2 seconds plus its words (headline, text and caption) at 2.5 words a second. On a frame with steps, each step gets the same formula (the first also counts the headline), and the clock moves through the steps. The progress bar shows the current frame's time.
- Player controls: Back, a large Pause button and Next, vertically centered on the right edge of the story on wide screens and in a full-width bar at the bottom on phones. All three show whether the story plays or is paused, in the same places, so no control moves. Paused, Pause becomes Play in the same place. Back and Next move one frame and switch to manual: the story pauses. Play resumes from the current frame; after the last frame, Play starts the story again.
- A tap or click anywhere on the story pauses or plays it (buttons, links, the step controls and the source list keep their own jobs). Space pauses and plays. The arrow keys and swiping move one frame and pause. Scrolling does not move frames.
- With reduce motion on, the story starts paused.
- At the end the story stays on the last frame, with Sources and "Next escape".
- A dot with `story_link` plays its intro line as its own quiet frame before frame 1 ("Intro" in the top line), with a "Skip intro" button that goes straight into frame 1.
- `src/scripts/story.ts` is the engine every story shares: the page around the stage, the agent dots, the camera, the copy, quiet frames, step controls, sources, "Next escape" and navigation. Each stage is a scene set in `src/scripts/story/` (`library.ts` for Hugging Face, `film-set.ts` for Opus 4.7, `practice-room.ts` for WorkOS, `exam.ts` for the German wiki, `test-host.ts` for o1-preview). `story.stage` picks it.
- "Next escape" on a story's last frame returns to the chart page (`/`) so the reader picks the next escape: no dot selected, the prompt showing, filters kept, keyboard focus on the chart. The story cross-fades away, also with reduce motion on (it uses the Web Animations API, which the reduce-motion CSS rule does not switch off). The engine does this for every story through `onChart` in `home.ts`. Stories never link to each other.
- Frame 7 of the Hugging Face story has its own step buttons and step chips. They pause the story and jump to a step.
- Tall (phone) stages use a vertical layout for wide scenes (`geometry(portrait)` in each scene set).
- `&frame=<n>` and `&step=<n>` open a later frame or step, skipping any intro. They exist for review screenshots.
- Every number and statement comes from the incident's story data, where each sentence cites its sources. Never show footnote numbers: not in frames, the panel or the incident page.
- A new line in a frame's `text` starts a new paragraph.
- Hugging Face frame 4: each note adds purple writing lines to the book; a faint pulse travels back to the cells that read it; note lines leave cells on the right and run along the gaps between cells, never across one.
- Hugging Face frame 7: the agents of the two working groups travel as a loose flock; the refusers stay grey in their cells. Filled boxes use Light Lilac text (#F1F0F8, 9.7:1 on Bright Purple), set as a style because the CSS class would override a fill attribute.

Brand rules:

- Inter everywhere, as the brand requires. Frame 8's headline uses Inter Display (Inter's optical size, self-hosted from `@fontsource-variable/inter`).
- The chart colors and the sign's green band (#1E5A3C) are the only off-brand colors.
- Lines are 1 px or finer. No shadows or gradients. Pill buttons.
- Small caption text (footers, prompts, notes) uses #5F6F78, not Blue Grey, so it meets 4.5:1.
- A story frame's `caption` sits directly under the drawing, centered on it, in large dark body text (Inter Medium, #222222). The engine measures what is visible on the stage once the camera arrives and puts the caption just below it, then fades it in. On a quiet frame, with no drawing, the caption sits under the copy in the same style.
- Host fonts with the site. Never load fonts from outside services.
- Never use color alone. Text always names the company, method and status.
- Company logos: do not add any logo without written permission from the company. `src/assets/logos/SOURCES.md` records the terms. Never recolor a logo.

Motion:

- Respect "reduce motion" everywhere. CSS animations and transitions are off; scripts show end states; story frames cross-fade.
- The split-flap counter counts up from 00 one number at a time, about 10 numbers per second. Each number visibly flips (a 90 ms fold). The plain HTML holds the number on the build day. In the browser the script counts again from the newest counting date (`data-from` on `#flip`) to today, in UTC, and flips to that number. The number in the HTML is the lowest it shows, so a visitor clock set in the past cannot lower it. The counter stays current between builds. A new incident still needs a new build.

## Tech rules

- Use Astro with static output only. Do not add an adapter or server code.
- Every page must be complete as plain HTML without JavaScript. Search engines and AI tools must read everything.
- JavaScript is a layer on top, only on the tracker pages (`/` and `/chart/<id>/`), the embed (`/embed/`), the list (`/list/`, search, sort and filter in `src/scripts/list.ts`) and the incident pages, where one small script (`src/scripts/cite-page.ts`) fills in the citation date and runs "Copy citation". Without it, they show the sign with the number on the build day, a static chart drawn at build time, and (on `/chart/<id>/`) the incident panel. The full table is on `/list/`.
- Use D3 for the chart and transitions. It is bundled from `node_modules` and served from the site. Import `d3-transition` explicitly in any script that uses `.transition()`: the bundler drops it otherwise.
- `astro.config.mjs` sets `assetsInlineLimit: 0`. Astro would otherwise inline small scripts, and the security policy blocks inline scripts. Keep it.
- Load scripts only from the site itself. Do not load anything from outside hosts. Do not write inline scripts: the security policy blocks them. Put data in `<script type="application/json">` or `application/ld+json`.
- `src/lib/chart.ts` lays out and draws the chart, and `src/lib/panel.ts` builds the incident panel, for both the build and the browser.
- Controls that need JavaScript start with the `hidden` attribute. The script removes it.
- `npm run check:static` fails if a script comes from outside the site, if an inline script would run, if the static home page is missing any incident (as a dot or in the earliest note), if the list page is missing a row, if the list page or `incidents.json` is out of the chart's order, if the sign does not show the real number or has no `data-from` date, if the embed is missing a dot, its new-tab links, its `noindex`, its canonical link or its credit line, if any page except `/embed/` can be framed, or if any page except `/embed/` and the redirect pages has a `noindex` tag.
- The site uses `base: '/ai-escape-tracker'`. Build every internal link from `import.meta.env.BASE_URL`.
- Use Node.js 24 (see `.nvmrc`). Astro 7 needs Node.js 22.23.4 or later.

## Hosting rules

- Every push to `main` deploys to production through `.github/workflows/deploy.yml`. Treat a push to `main` as publishing.
- The deploy runs only after `npm run validate` passes. Do not remove or skip that step.
- The build writes to `dist/ai-escape-tracker/`. Keep that path. It must match the path on www.cognome.com so a proxy can pass it through unchanged.
- `npm run build` copies `azure/staticwebapp.config.json` and `azure/index.html` into `dist/`. Azure reads the config from there. The Azure uploader needs an `index.html` at the top of `dist/`, so keep `azure/index.html`.
- `azure/staticwebapp.config.json` redirects `/` to `/ai-escape-tracker/`, sets the 404 page and sets security headers. The Content-Security-Policy allows scripts from the site itself only (`script-src 'self'`).
- Every page sends `frame-ancestors 'none'`, so no other site can frame it. The only exception is `/ai-escape-tracker/embed/`. Its two routes in `routes` send the same policy with `frame-ancestors *`. A route header replaces the global header with the same name, so keep the two policies the same except for `frame-ancestors`. Do not allow framing for any other page. To check framing on a preview, use `tests/embed/frame-test.html`. That page is not part of the built site.
- The deployment token is in the GitHub Actions secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. Never print it or write it to a file.
- The Static Web App is not linked to GitHub through Azure. Do not link it.
- `.github/workflows/preview.yml` deploys each pull request from a branch of this repository to its own preview URL, after `npm run validate` passes, and removes it when the pull request closes. Pull requests from forks get no preview: they have no access to the token. The Free plan allows 3 previews at a time.
- Share links and preview tags (`og:url`, `og:image`, `canonical`) use `LIVE_URL` (`src/lib/incidents.ts`), the address the site is served at today. `deploy.yml` and `preview.yml` set it with `PUBLIC_SITE_URL`: the Azure address for production, each pull request's own preview address for previews. `SITE_URL` (www.cognome.com) stays for credit lines, the JSON feed and structured data. A build with `PUBLIC_SITE_URL` unset uses `SITE_URL` for these too. Build the files for www.cognome.com that way.
- Search engines index the site at www.cognome.com/ai-escape-tracker/. Do not add a `noindex` tag to any page except the embed page (`/embed/`) and the redirect pages, which keep their own.

## Redirect pages

- An old address that moved keeps a small page, so links from articles still work. `src/data/redirects.json` lists them: `from` (the old path, for example `incidents/2026-07-anthropic-haiku-4-5-police-tip-form/`), `to` (the new path, for example `excluded/#aet-028`) and `text` (one or two sentences for visitors whose browsers do not redirect). Paths are relative to the base.
- `src/pages/[...redirect].astro` builds each page. The site is static, so the page uses a meta refresh. It has a canonical link to the new page (without the anchor), a plain link to the new address and a `noindex` tag. It loads no script and no style.
- `getRedirects` (`src/lib/redirects.ts`) fails the build on a malformed entry, on an old path that a live incident page or `/chart/<id>/` page uses again, and on an `excluded/#…` anchor that no `former_id` gives.
- The sitemap leaves the redirect pages out.
- `check:static` fails if a redirect page is missing, has no meta refresh, `noindex`, canonical link or plain link to its target, if the target page or its anchor is missing, or if the sitemap lists a redirect page.
- The Azure copy stays out of search: every response from Azure carries `X-Robots-Tag: noindex` (`azure/staticwebapp.config.json`). Keep that header. The header does not reach www.cognome.com, which serves the built files. The Azure fallback page (`azure/index.html`) also keeps its `noindex` tag. It sits outside `dist/ai-escape-tracker/`, so www.cognome.com does not get it.
- Still to do: `PUBLIC_SITE_URL` in `deploy.yml` still points at the Azure address. Change it to `https://www.cognome.com/ai-escape-tracker/` only after www.cognome.com/ai-escape-tracker/ is confirmed live.

## Methodology pages

- `/methodology/` renders METHODOLOGY.md at build time (`src/pages/methodology.astro`). Do not copy its text into the page: change METHODOLOGY.md. Links in METHODOLOGY.md must be absolute URLs, because the page renders them as they are. A quick-reference box above it shows the statuses and the reach scale with the dot sizes.
- About, both footers and the dot-size key on the tracker link to it. The key links to `#7-reach`. Keep the section headings in METHODOLOGY.md as they are: the anchors come from them.
- Section 4 of METHODOLOGY.md has one bullet for each heading on the excluded page, in the same order, each with its own anchor (`<a id="rule-…">`, built by `ruleAnchor` in `src/lib/excluded.ts`). Each heading's "The rule in the methodology" link points at its bullet. Bullets for things the excluded page does not list (harmful output, jailbreak, hypothetical) come after them. When you add a rule to `EXCLUDED_RULES`, add its bullet in the same place.
- `/excluded/` ("What we excluded") lists the events we looked at and did not count, one line each, with the date, company, trackers that list it, the reason and a source link. The data lives in `src/data/excluded.json`. `getExcluded` (`src/lib/excluded.ts`) fails the build on a malformed entry. Each entry has one `rule` from `EXCLUDED_RULES`, which groups the page. James Green wrote the intro on 2026-12-12; the number in it comes from the data.
- Moving an event between the excluded list and the candidates is James Green's call. Bring it to him; do not move it yourself.
- When James Green excludes a candidate or a tracker entry, add it to `excluded.json` with a source you opened. An entry has one `source`. `more_sources` (optional) lists further sources, shown after it as "Also: <title>". `date_label` (optional) replaces the date text, for a range or a date that is not the date of the event, for example "Disclosed December 22, 2026". `former_id` (optional) is the retired ID of an incident that was published and then removed. It gives the entry its own anchor (`excludedAnchor`, for example `#aet-028`) and shows "Formerly <ID>" in the entry's top line. The entry is highlighted when the address opens it.
- `check:static` fails if either page is missing, if the Methodology page has no statuses or reach section, if About, the footer or the dot-size key does not link to it, if the excluded page does not show every entry or its intro has the wrong number, if a section 4 bullet is missing or out of order, if an excluded heading does not link to its own bullet, or if the home page's line under the chart or either footer does not link to it.

## Stats page

- `/stats/` (`src/pages/stats.astro`, numbers from `src/lib/stats.ts`) shows the total, totals by company, escape method and reach, how many touched someone else's systems (reach 4 or 5), the median days from escape to disclosure, and escapes per month.
- Every number opens the incidents behind it: a `<details>` row with links, so it works without JavaScript. The headline tiles link to the list or to their section.
- The median counts only incidents whose sources give the escape day (no month-only, year-only or labelled dates).
- Escapes per month start in November 2025 (`CHART_START`), never earlier, and place each incident by `chartDate`, as the chart does. The current month counts even though it is not over.
- The bars show one series of counts: one color (Deep Purple), a value on every row, no legend.
- Both footers link to it. `check:static` fails if the total is wrong, if a breakdown does not add up to the total, or if a number links a different number of incidents.
- The median days from escape to disclosure shows as a whole number, rounded (James Green, 2026-12-12). A line under it, worked out from the data, names the company most of those incidents come from, for example "13 of these 16 are OpenAI incidents, because OpenAI's reports give exact days." It shows only when one company has more than half.
- The per-month note says: "Escapes with no known date sit in the month they were disclosed, so some months may be overstated."
- `check:static` also fails if the median is not a whole number.

## Data files and feeds

- `/incidents.json` and `/incidents.csv` hold every incident, newest first, in the chart's order. The CSV has one row per incident; lists are joined with "; ". It starts with a byte order mark, so spreadsheet programs read it as UTF-8.
- `/feed.xml` is an RSS feed of the changelog: new, updated and removed incidents, the launch and rule changes. `/sitemap.xml` lists the home page, the list, About, the Changelog, Stats, the Methodology, What we excluded, and every incident page (not `/chart/<id>/`, which points its canonical link at the incident page, not `/embed/` and not the redirect pages). `/llms.txt` explains the data, the definition and how to cite.
- `src/data/changelog.json` records every change to the incidents and the rules. Each entry has a `date` and a `change` type:
  - `launched`: `ids`, the incidents the site launched with on December 8, 2026. James Green replaced the November 29 and December 5 entries with this one on 2026-12-12: the live site showed no incidents before the launch.
  - `added`: `id`.
  - `updated`: `id` and `note`, which says what changed.
  - `removed`: `id`, `title` (the incident's title) and `note`, the reason. The ID is retired. Never reuse it.
  - `methodology`: `note`, a change to the rules in METHODOLOGY.md.
- Add an entry in the same pull request as the change. Use the day the change is merged. `getChanges` (`src/lib/changelog.ts`) fails the build if an entry is malformed, names an unknown ID, if a removed ID is published again, if an incident is not added exactly once (by the launch or an `added` entry), or if a date is malformed or in the future. The RSS feed, the sitemap, the structured data, the "Updated" line and the Changelog page (`/changelog/`, linked from both footers) read it.
- The home page carries schema.org `Dataset` markup (`src/lib/structured-data.ts`). Incident pages carry `Article` markup.
- `check:static` fails if the status filter on the tracker, the embed or the list lacks one of the four statuses, if the company dropdown's counts on the tracker or the embed do not add up to the incidents, are not sorted by count or do not put "Not named" last, if either color key is missing, if the tracker, the embed or the list shows "Company not named", if a dot label on the tracker or the embed says "Confirmed" or "Not yet confirmed", if the list controls do not start hidden, if the CSV, the feed, the sitemap or llms.txt is missing an incident, if the Changelog page does not show every changelog entry, if the "Updated" line is missing or shows the wrong date or count, or if an incident page or `/chart/<id>/` page has no "Cite this" box.

## Incident files

- Put one Markdown file per incident directly in `src/content/incidents/`.
- Name each file with lowercase letters, numbers and hyphens. Example: `2025-05-example-labs-sandbox-network-access.md`.
- Do not put any other `.md` file in that folder. The build treats every `.md` file there as an incident.
- The schema is in `src/content.config.ts`. Keep it strict. A bad file must fail the build.
- Put every date in quotes. Unquoted YAML dates are unsafe: the parser turns `2025-02-30` into March 2 without an error.
- Front matter fields: `incident_id`, `title`, `date_occurred`, `date_reported`, `date_detected` (optional), `date_detected_label` (optional), `date_occurred_label` (optional), `date_occurred_basis` (optional), `note` (optional), `ai_company`, `model`, `environment`, `contained_in`, `status` (a list), `borderline_reason` (with Borderline only), `escape_method`, `reach`, `summary`, `source_strength`, `sources`, `credits` (optional), `last_reviewed`, `story` (optional).
- Set `environment` to `testing` or `real-world`. METHODOLOGY.md only says that each incident records it: the field instruction lives here and in CONTRIBUTING.md (James Green, 2026-12-12).
- `incident_id` is the stable ID, `AET-001` upward (METHODOLOGY.md section 5a). The first 41 were numbered in the chart's order, oldest escape first. A new incident gets the next free number; a batch is numbered oldest escape first. AET-028 was removed on 2026-12-12 and is retired. Never renumber. Never reuse a removed incident's ID. The build fails on a duplicate (`getIncidents` in `src/lib/incidents.ts` and `check:static`). The ID shows on the incident page, the chart panel and the list.
- Three dates: escape (`date_occurred`), detection (`date_detected`, optional, only when the sources give it) and disclosure (`date_reported`). `date_detected_label` replaces the detection date text when the sources give only a bound, for example "By June 25, 2026". The detection date does not change the chart, the counting date or the date labels.
- `source_strength` is `Primary`, `Corroborated` or `Single report` (METHODOLOGY.md section 9). The schema checks it against the sources: a primary source means `Primary`; `Corroborated` needs two publishers; `Escaped` needs `Primary` or `Corroborated`.
- `reach` is 1 to 5 (METHODOLOGY.md section 7). When two scores fit, choose the lower one.
- `story` has `callout`, `frames` (the copy, one per frame) and eight beats: mission, wall, exploit, got_what_it_wanted, side_quest, who_got_hit, who_noticed, company_response, plus optional `timeline` and `figures`. Every statement cites a URL from the incident's `sources`. A beat the sources do not cover says "Not published". The build rejects a story source that is not in `sources`.
- `story_link` makes an incident play another incident's story: `incident`, `callout`, `intro`. The build fails if the target has no story.
- Every incident has a counting date, worked out in code (`countingDate` in `src/lib/dates.ts`, METHODOLOGY.md section 5). Escape day known: that day. Only the month known: the 15th, or `date_reported` if that is earlier. Only the year known, or no escape date: `date_reported`. A bound label ("April 2026 or later"): `date_reported`. A range label ("July 25 to 28, 2026"): the last day of the range.
- The schema fails an incident with no counting date: a `date_occurred_label` must be a bound ending "or later" or a range written "July 25 to 28, 2026" or "July 30 to August 2, 2026".
- Never write a counting date into `date_occurred`. It keeps only the precision the sources give.
- The counter counts days from the most recent counting date across all incidents, Borderline included. The browser counts to today (see Motion), so the number moves each day without a new build.
- When the counting date is not a known escape day, the panel ("Date" row) and the incident page ("Date occurred") say so in plain words (`countingNote` in `src/lib/dates.ts`). Examples: "On or before November 9, 2026, the date Anthropic disclosed it.", "January 2026. The day isn't published. Counted as January 15.", "April 2026 or later. Counted from July 30, 2026, the date Anthropic disclosed it." and "July 25 to 28, 2026. Counted as July 28." "Disclosed" names the company only when its own primary source came out on `date_reported`; otherwise the text says "first reported". The chart does not change.
- `escape_method` is one of `exploited-flaw`, `worked-around-control`, `misconfiguration`, `used-credentials`, `other`. METHODOLOGY.md section 6 defines them.
- `date_occurred_label` replaces the date text when the sources give only a bound, for example "April 2026 or later", or a range, for example "July 25 to 28, 2026".
- `date_occurred_basis` says how the escape date was worked out when the sources give day numbers or other clues instead of a date, for example "worked out from the paper's start date and day numbers". It shows in brackets after the date on the panel and the incident page.
- `note` is one short line shown on the incident page under the summary, for example a possible overlap with another incident.
- `date_occurred` allows `"YYYY-MM-DD"`, `"YYYY-MM"` or `"YYYY"`. The other dates need `"YYYY-MM-DD"`. Source dates allow all three.
- Each source has `title`, `url`, `publisher`, `date` and `primary`. Leave `date` out when the page shows no date: never guess it. The incident page then says "no date shown".
- The body holds the full account.
- When you change the schema, update CONTRIBUTING.md, METHODOLOGY.md, the issue templates and the fixtures in `tests/fixtures/` to match.

## The validation test

- `tests/fixtures/invalid-incident.md`, `tests/fixtures/invalid-status.md`, `tests/fixtures/invalid-date-label.md` and `tests/fixtures/invalid-data-model.md` are deliberately invalid. Do not fix them.
- `invalid-incident.md` breaks the basic field rules. `invalid-status.md` is valid except for its statuses (Escaped and Reported together, Borderline without a reason). Basic field errors stop the cross-field checks from running, so the status rules need their own fixture. `invalid-date-label.md` is valid except for a `date_occurred_label` that gives no counting date. `invalid-data-model.md` is valid except for a detection date before the escape and a `source_strength` that the sources do not support.
- `scripts/test-validation.mjs` copies each fixture into the incidents folder in turn, runs `astro sync`, expects named errors and deletes the copy.
- The fixtures never reach the published site.

## Commands

- `npm ci` installs the dependencies.
- `npm run dev` starts the development server at http://localhost:4321/ai-escape-tracker/.
- `npm run validate` runs the full check: type check, build, script and no-JavaScript check, and validation test.
- CI runs `npm run validate` on every pull request (validate.yml), before every preview deploy (preview.yml) and before every deploy from main (deploy.yml).

## Licenses

- Code: MIT, copyright Cognome, Inc. See LICENSE.
- Incident data in `src/content/incidents/`: CC BY 4.0, attribution to Cognome, Inc. with a link to https://www.cognome.com/ai-escape-tracker. See LICENSE-DATA.

## Writing style

- Write all technical documents in simplified technical English.
- Use short sentences.
- Give one instruction per sentence.
- Use the active voice.
