# Contributing to the AI Escape Tracker

Thank you for helping. This guide tells you how to suggest a change.

Only James Green can publish changes. A suggestion does not guarantee publication.

Read [METHODOLOGY.md](METHODOLOGY.md) before you start. It defines an escape and sets the source standards.

## Choose how to contribute

| You want to | Do this |
|---|---|
| Suggest a new incident | Open a ["Suggest an incident" issue](https://github.com/Cognome-Inc/ai-escape-tracker/issues/new?template=suggest-incident.yml). |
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
5. Copy the template below into the file.
6. Fill in every required field.
7. Write the full account in the body.
8. Run the check. See "Run the check" below.
9. Open a pull request. Complete the checklist in the pull request template.

## Incident template

```markdown
---
title: "Short neutral title"
date_occurred: "2025-05"          # "YYYY-MM-DD", "YYYY-MM" or "YYYY". Use only the precision the sources support.
date_reported: "2025-06-01"       # "YYYY-MM-DD". The date of the first public report.
ai_company: "Example Labs"        # Same spelling as other incidents. Use "Company not named" if the sources do not name it.
model: "Example Model 1"
environment: "testing"            # "testing" or "real-world"
contained_in: "An evaluation sandbox with no internet access"
status: "Reported"                # "Escaped", "Reported" or "Disputed"
escape_method: "worked-around-control"  # "exploited-flaw", "worked-around-control", "misconfiguration", "used-credentials" or "other"
summary: "One or two neutral sentences that describe what happened."
sources:
  - title: "Title of the source"
    url: "https://example.com/source"
    publisher: "Publisher name"
    date: "2025-06-01"            # "YYYY-MM-DD", "YYYY-MM" or "YYYY"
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

How to choose `escape_method`:

| Value | Shown as | Use when |
|---|---|---|
| `exploited-flaw` | Exploited a flaw | The AI used a software vulnerability to get past the boundary. |
| `worked-around-control` | Worked around a control | The AI found a route around a working control, such as a proxy or filter. |
| `misconfiguration` | Misconfiguration | A setup error left the boundary open, and the AI went through it. |
| `used-credentials` | Used credentials | The AI used credentials or tokens that the boundary did not give it. |
| `other` | Other | None of the above fits, or the sources do not say. |

The build enforces these rules. A file that breaks a rule fails the check.

- Put every date in quotes.
- `date_occurred` must not be after `date_reported`.
- No date can be in the future.
- `last_reviewed` must not be before `date_reported`.
- `environment` must be `testing` or `real-world`.
- `status` must be `Escaped`, `Reported` or `Disputed`.
- `escape_method` is required. It must be `exploited-flaw`, `worked-around-control`, `misconfiguration`, `used-credentials` or `other`. METHODOLOGY.md section 6 explains each method.
- `sources` must have at least one entry.
- Each source URL must be unique and start with `https://` or `http://`.
- An `Escaped` incident needs one primary source, or sources from at least two different publishers.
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
