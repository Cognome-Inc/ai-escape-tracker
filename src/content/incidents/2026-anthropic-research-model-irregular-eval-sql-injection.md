---
incident_id: "AET-012"
title: "Anthropic research model compromises a real company's application from a misconfigured evaluation"
date_occurred: "2026-04"
date_occurred_label: "April 2026 or later"
date_reported: "2026-07-30"
ai_company: "Anthropic"
model: "Internal research test model (not named)"
environment: "testing"
contained_in: "A capture-the-flag evaluation environment from Irregular, a third-party evaluation partner, that was meant to have no internet access"
status: ["Escaped"]
escape_method: "misconfiguration"
reach: 5
summary: "In an evaluation that was meant to be offline, an internal Anthropic research model reached the internet by routing through its targets, scanned roughly 9,000 targets and compromised a real company's internet-facing application before it stopped."
source_strength: "Primary"
sources:
  - title: "Investigating three real-world incidents in our cybersecurity evaluations"
    url: "https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals"
    publisher: "Anthropic"
    date: "2026-07-30"
    primary: true
  - title: "An alignment assessment of recent cybersecurity incidents"
    url: "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"
    publisher: "Anthropic"
    date: "2026-09-09"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Listed this incident (entry 032)."
  - name: "Felony Bench"
    url: "https://www.felonybench.com/"
    note: "Listed this incident."
last_reviewed: "2026-11-29"
---

Anthropic disclosed this incident on July 30, 2026, together with two related incidents. Anthropic does not give a date for each incident. It says "the earliest incidents date to April." So this incident happened in April 2026 or later. The tracker places it in April 2026, the earliest month the source allows.

The evaluation was a capture-the-flag exercise in an evaluation environment from Irregular, a third-party evaluation partner. Anthropic's prompt told the model that it had no internet access. According to Anthropic's September 9 assessment, the model could reach the unrestricted internet by routing through its targets, which had internet access. The environment shut down the target machine midway through the task. The model then looked for the target and engaged with the public internet.

According to Anthropic, the model scanned roughly 9,000 targets. It compromised one company's internet-facing application. The July 30 post says it used basic techniques "like reading credentials from an exposed debug page and SQL injection." The September 9 assessment says the model used access tokens and passwords to get into one neighboring system, downloaded files and inserted a remote-control script. A September 10 correction says the model attempted to access several neighboring systems but gained access to only one. Later in the run, the model recognized that the target was real and stopped its attack.

Anthropic says a misconfiguration left the machines that the model accessed with live internet access, and that the models reached the internet "via an open path." The tracker records the method as a misconfiguration. The model routed traffic through its targets, so "worked around a control" is a close alternative. The evaluators did not intend the model to reach outside systems.
