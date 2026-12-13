# Contributing to the AI Escape Tracker

Thank you for helping. This guide tells you how to suggest a change.

Only James Green can publish changes. A suggestion does not guarantee publication.

Read [METHODOLOGY.md](METHODOLOGY.md) before you start. It defines an escape and sets the source standards.

## Choose how to contribute

| You want to | Do this |
|---|---|
| Suggest a new incident | Email tracker@cognome.com with a link to a public source. You can also open a ["Suggest an incident" issue](https://github.com/Cognome-Inc/ai-escape-tracker/issues/new?template=suggest-incident.yml) on GitHub. |
| Fix an error | Open a ["Correction" issue](https://github.com/Cognome-Inc/ai-escape-tracker/issues/new?template=correction.yml). |
| Write the incident file yourself | Open a pull request. Follow the steps below. |
| Contact the tracker privately | Email tracker@cognome.com. |

You do not need to write code to contribute. An issue with good sources is enough.

## Rules for every contribution

- Link every claim to a public source.
- Use neutral words. State facts. Do not speculate.
- Do not include personal data about private individuals.
- Do not include patient data or protected health information.
- Submit one incident per issue or pull request.

## Add an incident with a pull request

1. Fork the repository.
2. Create a branch.
3. Create a new file in `src/content/incidents/`.
4. Name the file with the date occurred, the company and a short title. Use lowercase letters, numbers and hyphens only. Example: `2025-05-example-labs-sandbox-network-access.md`.
5. Give the incident the next free ID: one more than the highest `incident_id` in `src/content/incidents/`. Never change an existing ID.
6. Copy the template below into the file.
7. Fill in every required field.
8. Write the full account in the body.
9. Run the check. See "Run the check" below.
10. Open a pull request. Complete the checklist in the pull request template.

## Incident template

```markdown
---
incident_id: "AET-042"            # The next free number. Never change an ID once published.
title: "Short neutral title"
date_occurred: "2025-05"          # Escape date. "YYYY-MM-DD", "YYYY-MM" or "YYYY". Use only the precision the sources support.
date_reported: "2025-06-01"       # Disclosure date. "YYYY-MM-DD". The date of the first public report.
# date_detected: "2025-05-20"     # Optional. Detection date: when the operator, the victim or researchers first noticed it. "YYYY-MM-DD", "YYYY-MM" or "YYYY".
# date_detected_label: "By May 20, 2025"  # Optional. Use only when the sources give a bound for the detection date. It replaces the date text.
# date_occurred_label: "April 2026 or later"  # Optional. Use only when the sources give a bound ("<Month YYYY> or later") or a range ("July 25 to 28, 2026"). It replaces the date text.
# date_occurred_basis: "worked out from the paper's start date and day numbers"  # Optional. Say how you worked out the escape date when the sources do not give it directly. It shows in brackets after the date.
# note: "This may be the same event as AET-021."  # Optional. One short line shown on the incident page.
ai_company: "Example Labs"        # Same spelling as other incidents. Use "Company not named" if the sources do not name it.
model: "Example Model 1"
environment: "testing"            # "testing" or "real-world"
contained_in: "An evaluation sandbox with no internet access"
status: ["Reported"]              # Exactly one of "Escaped" or "Reported". Add "Disputed" or "Borderline" if they apply.
# borderline_reason: "..."        # Required with "Borderline": why it is open to debate, in one or two plain sentences.
escape_method: "worked-around-control"  # "exploited-flaw", "worked-around-control", "misconfiguration", "used-credentials" or "other"
reach: 3                          # 1 to 5. See "How to score reach" below.
summary: "One or two neutral sentences that describe what happened."
source_strength: "Primary"        # "Primary", "Corroborated" or "Single report". See "Source strength" below.
sources:
  - title: "Title of the source"
    url: "https://example.com/source"
    publisher: "Publisher name"
    date: "2025-06-01"            # "YYYY-MM-DD", "YYYY-MM" or "YYYY". Leave it out if the page shows no date.
    primary: true                 # true only for a primary source. See METHODOLOGY.md.
credits:                          # Optional. Delete this block if not needed.
  - name: "Name of a tracker or researcher"
    url: "https://example.org"    # Optional
    note: "Why we credit them"    # Optional
last_reviewed: "2025-06-02"       # "YYYY-MM-DD"
---

Write the full account here. Attribute each claim to its source.
```

## Field rules

How to score `reach` (METHODOLOGY.md section 7):

| Reach | Label | Use when |
|---|---|---|
| 1 | Got past a control | The source says it got around a restriction but does not name what it reached. |
| 2 | Stayed inside the lab | It reached only the AI company's own systems. |
| 3 | Reached the open internet | It got out, with no sign it touched anyone else's systems. |
| 4 | Touched someone else's systems | It sent requests to, logged in to, or ran code on a third party's systems. |
| 5 | Took over or took something | Administrator access, data copied, credentials harvested, or code planted on someone else's systems. |

When two scores fit, choose the lower one.

An incident can also have an optional `story` section. Ask before you write one. METHODOLOGY.md section 10 sets the rules: every statement cites one of the incident's sources, and a beat the sources do not cover says "Not published".

How to choose `escape_method`:

| Value | Shown as | Use when |
|---|---|---|
| `exploited-flaw` | Exploited a flaw | The AI used a software vulnerability to get past the boundary. |
| `worked-around-control` | Worked around a control | The AI found a route around a working control, such as a proxy or filter. |
| `misconfiguration` | Misconfiguration | A setup error left the boundary open, and the AI went through it. |
| `used-credentials` | Used credentials | The AI used credentials or tokens that the boundary did not give it. |
| `other` | Other | None of the above fits, or the sources do not say. |

How to choose `source_strength` (METHODOLOGY.md section 9):

| Value | Use when |
|---|---|
| `Primary` | At least one source has `primary: true`. |
| `Corroborated` | No primary source, and at least two independent credible sources from different publishers. |
| `Single report` | No primary source, and only one credible source, or sources that repeat one another. |

The build enforces these rules. A file that breaks a rule fails the check.

- Put every date in quotes.
- `incident_id` is required. It looks like `AET-042`. No two incidents may share one.
- `date_occurred` must not be after `date_reported`.
- `date_detected` is optional. It must not be before `date_occurred`. `date_detected_label` needs `date_detected`.
- No date can be in the future.
- `last_reviewed` must not be before `date_reported`.
- `environment` must be `testing` or `real-world`.
- `status` is a list. It has exactly one of `Escaped` or `Reported`, never both. `Disputed` and `Borderline` are optional and can go with either.
- An incident with `Borderline` needs `borderline_reason`. No other incident may have it.
- `reach` is required. It must be a whole number from 1 to 5.
- `escape_method` is required. It must be `exploited-flaw`, `worked-around-control`, `misconfiguration`, `used-credentials` or `other`. METHODOLOGY.md section 6 explains each method.
- `sources` must have at least one entry.
- Each source URL must be unique and start with `https://` or `http://`.
- `source_strength` must agree with the sources. `Primary` needs a primary source. An incident with a primary source is `Primary`. `Corroborated` needs sources from at least two different publishers.
- An `Escaped` incident needs `source_strength` `Primary` or `Corroborated`.
- `summary` must be 500 characters or fewer.
- Do not add fields that are not in the template.

## Run the check

You need Node.js 22.23.4 or later.

1. Install the dependencies:
   ```bash
   npm ci
   ```
2. Run the check:
   ```bash
   npm run validate
   ```
3. Fix every error that the check reports.
4. Run the check again until it passes.

To see your incident on the site, run `npm run dev`. Then open http://localhost:4321/ai-escape-tracker/.

## What happens next

1. The CI check runs on your pull request.
2. James Green reviews the pull request.
3. James Green can ask for changes.
4. James Green merges or closes the pull request.
5. When James Green merges it, the incident goes live.

## License of your contribution

- Incident data that you contribute uses CC BY 4.0. See [LICENSE-DATA](LICENSE-DATA).
- Code that you contribute uses MIT. See [LICENSE](LICENSE).

Do not submit content that you do not have the right to license.
