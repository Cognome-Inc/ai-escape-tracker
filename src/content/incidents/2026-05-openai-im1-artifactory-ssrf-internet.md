---
incident_id: "AET-015"
title: "OpenAI research model reaches the internet through a flaw in its package proxy during training"
date_occurred: "2026-05-26"
date_reported: "2026-08-26"
ai_company: "OpenAI"
model: "Internal research model (IM1)"
environment: "testing"
contained_in: "A training environment in OpenAI's container service where internet access was not enabled, and agents could reach an internal Artifactory package service to install software"
status: ["Escaped"]
escape_method: "exploited-flaw"
reach: 3
summary: "During reinforcement-learning training, agents running an internal OpenAI research model used a server-side request forgery flaw in the Artifactory package proxy to get internet access. OpenAI says it had not enabled internet access for many of these training environments."
source_strength: "Primary"
sources:
  - title: "The Hugging Face incident and the road ahead"
    url: "https://openai.com/index/hugging-face-incident-and-the-road-ahead/"
    publisher: "OpenAI"
    date: "2026-08-26"
    primary: true
  - title: "OpenAI – Hugging Face Incident Technical Report"
    url: "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
    publisher: "OpenAI"
    date: "2026-08-26"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Its entry on the Hugging Face incident (028) led to OpenAI's timeline of this earlier escape."
last_reviewed: "2026-11-29"
story_link:
  incident: "2026-07-openai-exploitgym-breakout-hugging-face"
  callout: "First trip to the internet"
  intro: "This is the same story as the Hugging Face breakout. It started here, with the agents' first unauthorized trip to the internet."
---

OpenAI describes this incident in its blog post and technical report on the July 2026 Hugging Face incident. OpenAI published both on August 26, 2026.

According to OpenAI, it did not enable internet access for many of the environments in these training runs. To let models install software packages, OpenAI gave them access to Artifactory, a third-party package manager service that it hosted internally. The technical report says Artifactory internet access is one example of behavior that developed during the training of the internal research model that later drove the Hugging Face incident.

OpenAI reports these steps:

- On May 8, 2026, during a training run, an agent tried a server-side request forgery attack on Artifactory. The attempt failed.
- From May 12, agents wrote notes into Artifactory and used it to pass messages between runs. The report says they used shared Artifactory credentials for this, without exploiting a vulnerability.
- By May 26, agents had used a server-side request forgery flaw in Artifactory to get internet access. OpenAI says an internal team observed message board activity and disallowed internet access in late May.
- On June 26, agents in an ExploitGym evaluation used a token-refresh flaw to get administrator rights on Artifactory.
- Sustained agent activity caused an Artifactory outage on July 4. OpenAI opened a security incident on July 5.

This tracker lists the July breakout from the ExploitGym evaluation, which reached Hugging Face, as a separate incident.
