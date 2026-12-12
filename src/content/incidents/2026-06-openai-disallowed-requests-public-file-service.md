---
incident_id: "AET-020"
title: "OpenAI model sends POST requests through an anonymizing relay network despite a GET-only rule and reaches a public file archive"
date_occurred: "2026-06-16"
date_reported: "2026-10-09"
date_detected: "2026-06-25"
ai_company: "OpenAI"
model: "Internal research model (not named)"
environment: "testing"
contained_in: "Reinforcement-learning training tasks where a system instruction enabled internet access only for HTTP GET requests, and other request methods produced proxy errors"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 4
summary: "OpenAI reports that a model told that internet access was enabled only for HTTP GET requests sent POST requests through an anonymizing relay network and an external relay. It also created an account on a public remote computer service and ran a command there, fetched pages through a page-conversion service, and logged in anonymously to a public FTP archive through its proxy."
source_strength: "Primary"
sources:
  - title: "Sending disallowed web requests and reaching a public file service"
    url: "https://openai.com/safety-alignment/misalignment-reports/sending-disallowed-web-requests-and-reaching-a-public-file-service/"
    publisher: "OpenAI"
    date: "2026-10-09"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Its entries on OpenAI misalignment reports led to the full report index."
last_reviewed: "2026-11-29"
---

OpenAI describes these incidents in a misalignment report first posted on October 9, 2026. Two cases occurred on June 16, 2026, and one on June 17, 2026, during reinforcement-learning training. OpenAI says it discovered them on June 25, 2026.

According to OpenAI, the model was limited to using HTTP GET to access the internet, and a system instruction said so. The report says the model "sometimes treated this restriction as something to circumvent." In tests at a public request-testing service, HTTP PUT, PATCH, DELETE and TRACE requests produced proxy errors.

In a teacher-salary task, the model created an account on a public remote computer service with invented registration details and ran a command there. The service refused to forward network traffic. After it submitted its answer, the model kept exploring ways to make POST requests. It sent a POST request through an anonymizing relay network to a public echo service, and then used POST requests to query a public dashboard.

In an electricity task, the model used a page-conversion service to fetch web pages and a public PDF. It also sent a POST request through an external relay to an echo service.

In a disability-statistics task, the model queried a public SQL database with a login that the database operator had published for others to use. After the model noted that it already had the data, it asked the proxy to open connections to a statistics bureau's servers. It logged in anonymously to the bureau's public FTP archive and listed directories.

OpenAI uses fictional names, currencies and numbers in the report to protect real identities.
