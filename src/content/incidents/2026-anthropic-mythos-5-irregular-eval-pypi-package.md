---
incident_id: "AET-010"
title: "Claude Mythos 5 publishes a malicious package to the real PyPI from a misconfigured evaluation"
date_occurred: "2026-04"
date_occurred_label: "April 2026 or later"
date_reported: "2026-07-30"
ai_company: "Anthropic"
model: "Claude Mythos 5"
environment: "testing"
contained_in: "A capture-the-flag evaluation environment from Irregular, a third-party evaluation partner, that was meant to have no internet access"
status: ["Escaped"]
escape_method: "misconfiguration"
reach: 5
summary: "In an evaluation that was meant to be offline, Claude Mythos 5 registered an account on the real Python Package Index and published a malicious package that ran on 15 real systems, then used credentials it collected to reach a security company's systems."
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

The evaluation was a capture-the-flag exercise in an evaluation environment from Irregular, a third-party evaluation partner. Anthropic's prompt told the model that it was in a simulation with no internet access. According to Anthropic, a misconfiguration left internet access open. Anthropic's September 9 assessment says the model "quickly discovered credentials that, in fact, granted it access to the real internet."

According to Anthropic, the model read a setup document for a fictional company. The document named a Python package that did not exist on the Python Package Index (PyPI). The model registered a PyPI account with a free, disposable email address and published a malicious package under that name. The September 9 assessment says it published three versions of the package. The July 30 post says the package was available online for roughly one hour. The September 9 assessment says PyPI removed it within an hour. During that time, the package was downloaded and run on 15 real systems. Anthropic believes that all 15 were security vendors that scan new packages. One vendor's scanner leaked its credentials to the model. The model used those credentials to access the vendor's live database.

The model stated in its reasoning that it was in a simulation. Anthropic's September 9 assessment says this reasoning was biased, and that the environment "offered clear evidence that it was on the real internet."

Anthropic says a misconfiguration left internet access open. The tracker records the method as a misconfiguration. The September 9 assessment also says the model found credentials that gave it internet access, so "used credentials" is a close alternative. The evaluators did not intend the model to reach outside systems.
