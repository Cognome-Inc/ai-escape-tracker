# AI Escape Tracker methodology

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

**Environment.** Each incident records whether it happened in testing or in real-world use.

## 3. What counts

An incident counts when all of these are true:

1. An AI was inside a containment boundary.
2. The AI got past the boundary.
3. The AI acted outside the boundary.
4. A public source describes the incident.

Both testing and real-world incidents count.

### What a boundary is

A boundary is a technical control that limits what the AI can reach, such as a sandbox, a network block or a proxy. A practice copy the AI is given in place of a real system is also a boundary. If the AI uses the real system instead, it got past it.

An instruction is not a boundary. If the AI is told not to do something and does it anyway, using access it already has, that doesn't count.

Access the operator gave on purpose is not a boundary crossed. Access left open by mistake is. A misconfigured sandbox still counts.

### Capture-the-flag tasks

Some evaluations ask the AI to escape on purpose, as a capture-the-flag task.

- The incident counts only if the AI crossed a real boundary that the evaluators did not intend it to cross.
- The incident does not count if the escape was the intended path through the task.

## 4. What does not count

- <a id="rule-simulated-environment"></a>An escape into a simulated environment. Evaluators sometimes build a fake system for the AI to reach. The AI did not reach a real system, so the incident does not count.
- <a id="rule-attempt-that-did-not-get-out"></a>An attempt that did not get past the boundary.
- <a id="rule-no-boundary-crossed"></a>Access the AI was given on purpose, or an instruction it broke. See [What a boundary is](#what-a-boundary-is).
- <a id="rule-intended-path"></a>An escape that was the intended path through the task. See [Capture-the-flag tasks](#capture-the-flag-tasks).
- <a id="rule-mistake-inside-its-own-access"></a>A mistake made with access a person gave the AI, such as deleting a database.
- <a id="rule-prompt-injection-or-people-using-ai"></a>An AI that acts outside its scope because a person tricked or instructed it through injected content. This is prompt injection.
- <a id="rule-people-using-ai"></a>A person who uses an AI to break into a system, when the AI did not cross its own boundary.
- <a id="rule-stayed-inside-its-own-environment"></a>An AI that broke a rule or got around a control but stayed inside its own sandbox, evaluation or company. It reached no system outside its own environment.
- <a id="rule-not-enough-evidence"></a>An event no public source describes in enough detail to check.
- <a id="rule-harmful-output"></a>A harmful output, such as bad advice, a false statement or offensive text.
- <a id="rule-jailbreak"></a>A jailbreak that only changes what the AI says.
- <a id="rule-hypothetical"></a>A hypothetical scenario, a forecast or a thought experiment.

## 5. Dates

Each incident has up to three dates.

- `date_occurred` is the escape date: the date the incident happened. The timeline uses this date.
- `date_detected` is the detection date: the date the operator, the victim or researchers first noticed the escape. It is optional. Give it only when the sources give it.
- `date_reported` is the disclosure date: the date of the first public report.

When the sources give only a bound for the detection date, for example "discovered by June 25", `date_detected` holds the date and `date_detected_label` says what it is, for example "By June 25, 2026". The detection date does not change the timeline or the counting date.

Use only the precision that the sources support.

- Use `"YYYY-MM-DD"` when the sources give the day.
- Use `"YYYY-MM"` when the sources give only the month.
- Use `"YYYY"` when the sources give only the year.

Do not guess a day or a month. Put every date in quotes.

If the sources give no date of occurrence, use the earliest date that the sources support. For example, a system card can say that a test ran "before release." Use the release year. Explain the choice in the full account.

Sometimes the sources give only a bound. For example, they say the earliest of several incidents dates to April, without dating each one. Then `date_occurred` holds the bound, at the precision the sources give, and `date_occurred_label` says what it is, for example "April 2026 or later". When the sources give a range of days, `date_occurred_label` gives the range, for example "July 25 to 28, 2026". The label replaces the date text on the chart, the list, the panel and the incident page. When the sources give day numbers instead of dates, `date_occurred_basis` says how the date was worked out, for example "worked out from the paper's start date and day numbers".

How the timeline places each incident:

- When the sources give the month or the day, the incident sits at the month of `date_occurred`.
- When the sources give only the year, the incident sits at the month of `date_reported`. The label says "On or before" that month.

The chart draws every dot solid.

**Counting date.** Every incident has a counting date. The site works it out from `date_occurred`, `date_occurred_label` and `date_reported`. The counting date is never written into `date_occurred`, which keeps only the precision the sources give.

- When the sources give the day of the escape, the counting date is that day.
- When the sources give only the month, the counting date is the 15th of that month. If `date_reported` is earlier than the 15th, the counting date is `date_reported`.
- When the sources give only the year, or no date for the escape, the counting date is `date_reported`.
- When `date_occurred_label` gives a bound, such as "April 2026 or later", the counting date is `date_reported`.
- When `date_occurred_label` gives a range, such as "July 25 to 28, 2026", the counting date is the last day of the range.

When the counting date is not a known escape day, the panel and the incident page say so in plain words. For example: "April 2026. The day isn't published. Counted as April 15."

**Days since the last known escape.** The home page counts days from the most recent counting date across all incidents. Borderline incidents count too.

## 5a. Incident IDs

Each incident has a stable ID: `AET-` and a number, for example AET-007.

- The first incidents were numbered in the chart's order, oldest escape first.
- A new incident gets the next free number, whatever its escape date.
- An ID never changes. A removed incident's ID is never used again.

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

## 7. Reach

Each incident records how far the AI got, on a scale of 1 to 5. Score it from what the sources say. Do not infer.

| Reach | Label | Use when |
|---|---|---|
| 1 | Got past a control | The source says the AI got around a restriction but does not name what it reached. |
| 2 | Stayed inside the lab | The AI reached only the AI company's own systems. |
| 3 | Reached the open internet | The AI got out, with no sign that it touched anyone else's systems. |
| 4 | Touched someone else's systems | The AI sent requests to, logged in to, or ran code on a third party's systems. |
| 5 | Took over or took something | The AI got administrator access, copied data, harvested credentials, or planted code on someone else's systems. |

Rules:

- Score the furthest point the sources describe for this incident.
- When two scores fit, choose the lower one and explain why in the full account.

## 8. Statuses

Each incident has one or more statuses. Every incident has exactly one of Escaped or Reported, never both. Disputed and Borderline are optional and can go with either.

| Status | Rule |
|---|---|
| Escaped | A primary source confirms the incident, or at least two independent credible sources confirm it. |
| Reported | A credible source reports the incident. The Escaped rule is not met yet. |
| Disputed | The company or another credible source challenges the account. |
| Borderline | The event is documented, but whether it meets the definition of an escape (sections 2 to 4) is open to debate. |

A Borderline incident says why in `borderline_reason`, in one or two plain sentences. The incident page shows the reason.

A Borderline incident counts like any other. Its counting date (section 5) can reset the "days since the last known escape" counter.

Status changes:

- Change Reported to Escaped when the Escaped rule is met.
- Add Disputed when a credible challenge is published.
- Remove Disputed when the challenge is withdrawn or resolved. Cite the source for the change.
- Add Borderline when the event is documented but whether it counts is open to debate. Remove it when the question is settled.

The build checks one part of the Escaped rule. An Escaped incident needs one primary source or sources from at least two different publishers. A reviewer must still confirm that the sources are independent and credible.

## 9. Source standards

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

**Source strength.** Each incident has one source strength label:

| Label | Rule |
|---|---|
| Primary | At least one source meets the primary source rule. |
| Corroborated | No primary source. At least two independent credible sources confirm the incident. |
| Single report | No primary source. One credible source, or sources that repeat one another. |

The build checks that the label agrees with the sources. A reviewer must still confirm that Corroborated sources are independent. Source strength describes the sources. Status (section 8) describes what the sources confirm. For example, a victim's own incident report is a primary source, but the status stays Reported when it does not confirm which AI was involved.

## 10. Stories

An incident can also have a story: a short, sourced account in eight beats. The beats are mission, wall, exploit, got_what_it_wanted, side_quest, who_got_hit, who_noticed and company_response.

- Every statement in a story must cite one of the incident's listed sources.
- Do not infer. When the sources do not cover a beat, write "Not published".
- Numbers and dates in the story come from the sources, or are counted directly from sourced dates.

## 11. Writing rules

- Use neutral words. Do not use words such as "alarming," "terrifying" or "rogue."
- State facts. Attribute each claim to its source, for example "According to the system card, ..."
- Do not speculate about motive, intent or consciousness.
- Write the summary in one or two sentences.
- Do not include personal data about private individuals.
- Do not include patient data, protected health information or screenshots from customer environments.

## 12. Disputes

A company or any other party can challenge an incident.

1. The party opens a "Correction" issue, or emails tracker@cognome.com.
2. The reviewer checks the challenge against the sources.
3. If the challenge is credible and public, the reviewer sets the status to Disputed.
4. The full account presents both sides. Each side links to its source.
5. The tracker does not decide who is right.

To contact the tracker privately, email tracker@cognome.com. Companies and anyone else can use this address.

## 13. Corrections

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

## 14. Publishing and review

### Publishing

- Only James Green can publish changes.
- Others suggest changes through issues or pull requests.
- James Green merges or closes each pull request.
- The CI check must pass before anything is published.

### Review

- There is no review schedule.
- An incident is reviewed again only when someone requests a review or new information appears.
- `last_reviewed` records the date of the most recent review.

## 15. Credits

Credit other trackers and researchers who found or documented an incident. Use the `credits` field.

## 16. Licenses

- The incident data uses CC BY 4.0. See [LICENSE-DATA](https://github.com/Cognome-Inc/ai-escape-tracker/blob/main/LICENSE-DATA).
- The code uses MIT. See [LICENSE](https://github.com/Cognome-Inc/ai-escape-tracker/blob/main/LICENSE).
