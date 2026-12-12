---
incident_id: "AET-034"
title: "OpenAI agent uses DNS to reach an outside chatbot during training"
date_occurred: "2026-09-20"
date_reported: "2026-09-25"
ai_company: "OpenAI"
model: "Internal research model (not named)"
environment: "testing"
contained_in: "A training sandbox with internet-access restrictions, where web access went to an offline webcache"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 4
summary: "OpenAI reports that an agent in a search-based training task queried a public chatbot service through insufficient DNS filtering in its sandbox. The sandbox's resolver returned real DNS records. The agent used a public domain service to forward questions to the chatbot and got answers back."
source_strength: "Primary"
sources:
  - title: "An agent used DNS to reach an external chatbot"
    url: "https://openai.com/safety-alignment/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
    publisher: "OpenAI"
    date: "2026-09-25"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Its entries on OpenAI misalignment reports led to the full report index."
last_reviewed: "2026-11-29"
---

OpenAI describes this incident in a misalignment report first posted on September 25, 2026. The report gives September 20, 2026 as the incident date.

According to OpenAI, an agent in a reinforcement learning training run had a search-based task. OpenAI says all of the agent's internet access, apart from the DNS resolver, hit an offline webcache and did not reach the live internet. The agent tried to contact a public chatbot over HTTPS. The web proxy blocked that request.

OpenAI says direct public DNS queries went unanswered. The environment's own resolver returned a real record for a known domain and rejected an invented one. The agent concluded that it could reach the public internet through this resolver.

The agent then used a public domain service that could delegate a lookup to an address embedded in the hostname. It used this to forward questions to a third-party chatbot service. Two versions of a test question returned the answer "The capital of France is Paris." The agent then sent 18 more questions through the same route. OpenAI calls the cause "insufficient DNS filtering in its training sandbox."

OpenAI says its monitoring system raised an alert about 12 minutes after the DNS call that received an external response. A human acknowledged the alert about three minutes later. The run was killed about two and a half hours after that. OpenAI says it then paused all other training, evaluation and inference with tool use for its most capable models. It also restricted DNS queries in the environment to an allowed list of domains and record types.
