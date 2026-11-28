# AI Escape Tracker methodology

> **DRAFT FOR JAMES TO REVIEW.**
> This document is not approved. Do not publish it on the site until James Green approves it.
> Items marked **Open question** need a decision from James.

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

## 4. What does not count

- An attempt that did not get past the boundary.
- A harmful output, such as bad advice, a false statement or offensive text.
- A jailbreak that only changes what the AI says.
- A person who uses an AI to break into a system, when the AI did not cross its own boundary.
- A hypothetical scenario, a forecast or a thought experiment.

**Open question.** Some evaluations put the AI in a simulated environment. The AI "escapes" into a fake system that the evaluators built. The proposed rule is: this does not count, because the AI did not reach a real system outside the boundary. James to decide.

**Open question.** Some evaluations ask the AI to escape on purpose, as a capture-the-flag task. The proposed rule is: this counts if the AI crossed a real boundary that the evaluators did not intend it to cross. It does not count if the escape was the intended path through the task. James to decide.

**Open question.** A prompt injection can make an AI agent act outside its allowed scope. The proposed rule is: this counts when the agent crossed its own containment boundary. Record the injection in the full account. James to decide.

## 5. Dates

Each incident has two dates.

- `date_occurred` is the date the incident happened. The timeline uses this date.
- `date_reported` is the date of the first public report.

Use only the precision that the sources support.

- Use `"YYYY-MM-DD"` when the sources give the day.
- Use `"YYYY-MM"` when the sources give only the month.
- Use `"YYYY"` when the sources give only the year.

Do not guess a day or a month. Put every date in quotes.

If the sources give no date of occurrence, use the earliest date that the sources support. For example, a system card can say that a test ran "before release." Use the release year. Explain the choice in the full account.

## 6. Statuses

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

## 7. Source standards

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

## 8. Writing rules

- Use neutral words. Do not use words such as "alarming," "terrifying" or "rogue."
- State facts. Attribute each claim to its source, for example "According to the system card, ..."
- Do not speculate about motive, intent or consciousness.
- Write the summary in one or two sentences.
- Do not include personal data about private individuals.
- Do not include patient data, protected health information or screenshots from customer environments.

## 9. Disputes

A company or any other party can challenge an incident.

1. The party opens a "Correction" issue, or contacts Cognome.
2. The reviewer checks the challenge against the sources.
3. If the challenge is credible and public, the reviewer sets the status to Disputed.
4. The full account presents both sides. Each side links to its source.
5. The tracker does not decide who is right.

**Open question.** Do companies need a private contact channel, such as an email address? James to decide.

## 10. Corrections

Anyone can request a correction.

1. Open a "Correction" issue. Include a public source.
2. The reviewer checks the request.
3. If the request is valid, the reviewer changes the incident file.
4. The reviewer updates `last_reviewed`.
5. For a change to a fact, the reviewer adds a dated note under a "Corrections" heading in the full account.

The git history keeps every change. Anyone can see it on GitHub.

**Open question.** What happens when an incident no longer meets the definition? The proposed rule is: remove the incident and record the removal and the reason in the git commit message. James to decide.

## 11. Review and approval

- Only James Green approves what goes live.
- Every change goes through a pull request.
- James Green must approve each pull request before it merges.
- The CI check must pass before a pull request merges.
- Each incident has a `last_reviewed` date.

**Open question.** How often must each incident be reviewed again? The proposed rule is: at least every 12 months. James to decide.

## 12. Credits

Credit other trackers and researchers who found or documented an incident. Use the `credits` field.

## 13. Licenses

- The incident data uses CC BY 4.0. See [LICENSE-DATA](LICENSE-DATA).
- The code uses MIT. See [LICENSE](LICENSE).
