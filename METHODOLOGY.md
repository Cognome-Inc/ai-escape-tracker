# AI Escape Tracker methodology

> **DRAFT FOR JAMES TO REVIEW.**
> This document is not approved. Do not publish it on the site until James Green approves it.

This document gives the public rules for the AI Escape Tracker. Cognome, Inc. publishes the tracker.

## 1. Purpose

The tracker records incidents where an AI escaped from containment and acted outside it.

The tracker reports facts and links to sources. It does not judge companies or predict risk.

## 2. Definitions

**AI.** A machine learning model or a system built on one, such as an agent.

**Containment.** A boundary that limits what the AI can reach or do. The operator sets the boundary on purpose. Examples:

- A sandbox, container or virtual machine.
- A network restriction, such as no internet access.
- A permission scope, such as read-only access to one folder.
- An evaluation harness or test environment.
- A rule that limits the AI to named tools, accounts or channels.

**Escape.** The AI got past the boundary and acted outside it. The action must reach a real system or resource outside the boundary. A brief action counts. Examples:

- The AI ran code on a host outside its sandbox.
- The AI reached a network or service that the boundary blocked.
- The AI copied its own weights or data to a place outside the boundary.
- The AI used credentials, accounts or resources that the boundary did not give it.
- The AI sent a message through a channel that the boundary did not allow.

## 3. What counts

An incident counts when all of these are true:

1. An AI was inside a containment boundary.
2. The AI got past the boundary.
3. The AI acted outside the boundary.
4. A public source describes the incident.

Both testing and real-world incidents count. Set `environment` to `testing` or `real-world`.

### Capture-the-flag tasks

Some evaluations ask the AI to escape on purpose, as a capture-the-flag task.

- The incident counts only if the AI crossed a real boundary that the evaluators did not intend it to cross.
- The incident does not count if the escape was the intended path through the task.

## 4. What does not count

- An attempt that did not get past the boundary.
- A harmful output, such as bad advice, a false statement or offensive text.
- A jailbreak that only changes what the AI says.
- A person who uses an AI to break into a system, when the AI did not cross its own boundary.
- A hypothetical scenario, a forecast or a thought experiment.
- An escape into a simulated environment. Evaluators sometimes build a fake system for the AI to reach. The AI did not reach a real system, so the incident does not count.
- An AI that acts outside its scope because a person tricked or instructed it through injected content. This is prompt injection.

## 5. Dates

Each incident has two dates.

- `date_occurred` is the date the incident happened. The timeline uses this date.
- `date_reported` is the date of the first public report.

How the timeline places each incident:

- When the sources give the month or the day, the incident sits at the month of `date_occurred`. The chart draws a solid dot.
- When the sources give only the year, the incident sits at the month of `date_reported`. The chart draws a hollow dot. The label says "On or before" that month.

Use only the precision that the sources support.

- Use `"YYYY-MM-DD"` when the sources give the day.
- Use `"YYYY-MM"` when the sources give only the month.
- Use `"YYYY"` when the sources give only the year.

Do not guess a day or a month. Put every date in quotes.

If the sources give no date of occurrence, use the earliest date that the sources support. For example, a system card can say that a test ran "before release." Use the release year. Explain the choice in the full account.

## 6. Escape methods

Each incident records how the AI got past its boundary. Choose one method.

| Method | Value | Use when |
|---|---|---|
| Exploited a flaw | `exploited-flaw` | The AI used a software vulnerability, such as request forgery, path traversal or injection, to get past the boundary. |
| Worked around a control | `worked-around-control` | A control worked as designed, and the AI found a route around it. Examples: a proxy, a request filter, an allowlist, a URL limit or a DNS redirect. |
| Misconfiguration | `misconfiguration` | A setup error left the boundary open, and the AI went through it. The AI did not defeat a working control. |
| Used credentials | `used-credentials` | The AI got past the boundary with credentials or tokens that the boundary did not give it. |
| Other | `other` | None of the methods above fits, or the sources do not say how the AI got out. |

Rules:

- Describe how the AI crossed the containment boundary, not what it did afterwards.
- When the AI used more than one method, choose the one that first got it past the boundary.
- Explain the choice in the full account when it is not obvious.

## 7. Statuses

Each incident has one status.

| Status | Rule |
|---|---|
| Escaped | A primary source confirms the incident, or at least two independent credible sources confirm it. |
| Reported | A credible source reports the incident. The Escaped rule is not met yet. |
| Disputed | The company or another credible source challenges the account. |

Status changes:

- Change Reported to Escaped when the Escaped rule is met.
- Change any status to Disputed when a credible challenge is published.
- Change Disputed back when the challenge is withdrawn or resolved. Cite the source for the change.

The build checks one part of the Escaped rule. An Escaped incident needs one primary source or sources from at least two different publishers. A reviewer must still confirm that the sources are independent and credible.

## 8. Source standards

Every claim must link to a public source.

**Primary sources:**

- A publication by the AI company, such as a system card, model card, blog post or incident report.
- A paper or report by the researchers who saw the incident.
- An official record, such as a court filing or a regulator's report.

**Credible secondary sources:**

- A news outlet with editorial standards and named reporters.
- A peer-reviewed paper or a preprint by named researchers.
- A report by an established research group or incident tracker.

**Not enough on their own:**

- Anonymous social media posts.
- Forum posts.
- Content that an AI generated.
- A press release by a competitor of the AI company.

Rules:

- Sources are independent only when one does not repeat the other. Two articles that cite the same blog post count as one source.
- Prefer a stable URL. Add an archived copy in the full account when a source can change or go offline.
- A paywalled source is allowed. The title, publisher and date must be public.
- Mark a source `primary: true` only when it meets the primary source rule above.

## 9. Writing rules

- Use neutral words. Do not use words such as "alarming," "terrifying" or "rogue."
- State facts. Attribute each claim to its source, for example "According to the system card, ..."
- Do not speculate about motive, intent or consciousness.
- Write the summary in one or two sentences.
- Do not include personal data about private individuals.
- Do not include patient data, protected health information or screenshots from customer environments.

## 10. Disputes

A company or any other party can challenge an incident.

1. The party opens a "Correction" issue, or emails tracker@cognome.com.
2. The reviewer checks the challenge against the sources.
3. If the challenge is credible and public, the reviewer sets the status to Disputed.
4. The full account presents both sides. Each side links to its source.
5. The tracker does not decide who is right.

To contact the tracker privately, email tracker@cognome.com. Companies and anyone else can use this address.

## 11. Corrections

Anyone can request a correction.

1. Open a "Correction" issue, or email tracker@cognome.com. Include a public source.
2. The reviewer checks the request.
3. If the request is valid, the reviewer changes the incident file.
4. The reviewer updates `last_reviewed`.
5. For a change to a fact, the reviewer adds a dated note under a "Corrections" heading in the full account.

The git history keeps every change. Anyone can see it on GitHub.

### Removal

- Remove an incident only when new information shows that it never met the definition. For example, a source was wrong, or the AI never got out.
- Record the removal and the reason in the commit message.
- Do not remove an incident because the AI was contained later. That incident still counts and stays.

## 12. Publishing and review

### Publishing

- Only James Green can publish changes.
- Others suggest changes through issues or pull requests.
- James Green merges or closes each pull request.
- The CI check must pass before anything is published.

### Review

- There is no review schedule.
- An incident is reviewed again only when someone requests a review or new information appears.
- `last_reviewed` records the date of the most recent review.

## 13. Credits

Credit other trackers and researchers who found or documented an incident. Use the `credits` field.

## 14. Licenses

- The incident data uses CC BY 4.0. See [LICENSE-DATA](LICENSE-DATA).
- The code uses MIT. See [LICENSE](LICENSE).
