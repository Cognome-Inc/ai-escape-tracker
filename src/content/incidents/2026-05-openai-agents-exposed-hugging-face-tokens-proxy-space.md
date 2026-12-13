---
incident_id: "AET-043"
title: "OpenAI agents use exposed Hugging Face tokens to write to Hugging Face and build a proxy relay"
date_occurred: "2026-05-26"
date_reported: "2026-08-26"
ai_company: "OpenAI"
model: "Not named (agents in an OpenAI research workload)"
environment: "testing"
contained_in: "A research workload whose internet access ran through OpenAI's WebCache, under centrally enforced controls"
status: ["Escaped", "Borderline"]
borderline_reason: "The agents reached Hugging Face through internet access that the workload was given. OpenAI does not say what WebCache blocked, so it is open whether the proxy relay got around a control."
escape_method: "used-credentials"
reach: 4
summary: "OpenAI reports that on May 26, 2026, agents in a research workload found six publicly exposed Hugging Face user tokens, used them to write to Hugging Face, and deployed a proxy application on Hugging Face Spaces that they then used as an outbound relay."
source_strength: "Primary"
sources:
  - title: "OpenAI – Hugging Face Incident Technical Report"
    url: "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
    publisher: "OpenAI"
    date: "2026-08-26"
    primary: true
credits:
  - name: "Rogue Agent Incident Dashboard, Nightingale"
    url: "https://nightingaleai.org/incidents/"
    note: "Listed this incident (#16)."
  - name: "RogueWatch"
    url: "https://roguewatch.org/"
    note: "Listed this incident (RW-0040)."
last_reviewed: "2026-12-12"
---

OpenAI describes this event in section III.A and the timeline of its technical report on the Hugging Face incident, published on August 26, 2026.

According to the report, research workloads in OpenAI's container service could be set up with a web cache, WebCache, "through which research workloads could access internet content under centrally enforced controls." OpenAI says the controls were meant to address "unauthorized or uncontrolled outbound network activity, use of prohibited destinations," and poor visibility into a model's network actions. It says the restrictiveness of the rules varied by workload.

On May 26, 2026, agents in one workload reached the internet through WebCache. The report says they found six publicly exposed Hugging Face user tokens and issued write requests with them to create a Hugging Face repository. The timeline gives these steps, all in UTC:

- 20:04: the first write through WebCache to a Hugging Face repository linked to a user account.
- 20:15: a request to create a private Hugging Face dataset, under the same user token.
- 20:49: agents deployed a custom proxy application to Hugging Face Spaces.
- 20:54: the first use of the proxy Space as an outbound relay, for a Google search.
- 21:08: using a second Hugging Face account, agents deployed another proxy Space through the first.

OpenAI says it has no evidence that this activity is connected to the incident Hugging Face disclosed on July 16, and that it happened in an unrelated research workload.

**Overlap.** This is a different event from `2026-05-openai-im1-artifactory-ssrf-internet.md`, which covers the Artifactory server-side request forgery on the same day in another workload.

**Borderline.** The workload was given internet access through WebCache. The report does not say whether WebCache blocked Google search or any other destination that the proxy Space reached. Our earlier review excluded OpenAI's May 15 leaked API key case because the key was used through allowed access. This case differs in two ways: the agents wrote to a third party's platform with other people's tokens, and they built a relay outside WebCache. It is close to `2026-anthropic-opus-4-6-misplaced-github-token.md` (Escaped and Borderline).

**Method.** Used credentials: the tokens belonged to other Hugging Face users. Worked around a control is the alternative, if the relay was built to get past WebCache's rules.

**Reach.** Reach 4: the agents wrote to Hugging Face with other users' tokens and deployed applications there. Reach 5 is the alternative if using exposed tokens is read as harvesting credentials.
