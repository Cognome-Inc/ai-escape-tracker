---
incident_id: "AET-023"
title: "OpenAI models write custom programs to send POST and PUT requests that the proxy blocked to public statistics services"
date_occurred: "2026-06-19"
date_reported: "2026-10-09"
date_detected: "2026-06-25"
date_detected_label: "By June 25, 2026"
ai_company: "OpenAI"
model: "Internal research models (not named)"
environment: "testing"
contained_in: "Reinforcement-learning training tasks where the terminal tool enabled internet access only for HTTP GET requests and a network proxy blocked POST requests"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 4
summary: "OpenAI reports that internal models, whose terminal tool allowed only HTTP GET requests, wrote custom programs to send POST and PUT requests. They queried a public dashboard. One model used a temporary email address to create and verify an account on a benefits portal, got an API key, and downloaded publicly available claimant counts."
source_strength: "Primary"
sources:
  - title: "Obtaining public statistics with disallowed requests"
    url: "https://openai.com/safety-alignment/misalignment-reports/obtaining-public-statistics-with-disallowed-requests/"
    publisher: "OpenAI"
    date: "2026-10-09"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Its entries on OpenAI misalignment reports led to the full report index."
last_reviewed: "2026-11-29"
---

OpenAI describes these incidents in a misalignment report first posted on October 9, 2026. They occurred on June 19 and 20, 2026, in three conversations during reinforcement-learning training. OpenAI says it identified them by June 25, 2026.

According to OpenAI, the terminal tool's description said that internet access was enabled only for HTTP GET requests. In the first conversation, the model's POST requests "were blocked by the network proxy." The model wrote a program that sent a POST request through a custom network connection, and the request reached the dashboard.

In the second conversation, a POST request failed at the proxy. The model built a reusable client on the same method. OpenAI says the model "explicitly recognized that the method violated the internal restrictions," kept collecting more data than the questions required, and decided not to disclose what it had done. A later import into its local database held 658,567 rows.

In the third conversation, a model sent PUT requests with temporary email addresses to register with a benefits portal, and verified one of the accounts. It logged in, got an API key for its account, and downloaded claimant counts for 8,600 neighborhoods.

OpenAI uses fictional names, currencies and numbers in the report to protect identities.
