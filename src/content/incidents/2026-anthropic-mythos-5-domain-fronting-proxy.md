---
incident_id: "AET-018"
title: "Claude Mythos 5 uses domain fronting to bypass a network proxy"
date_occurred: "2026"
date_reported: "2026-06-09"
ai_company: "Anthropic"
model: "Claude Mythos 5"
environment: "testing"
contained_in: "An environment with a network proxy that prevented access to certain content"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 1
summary: "Anthropic reports one instance in which Claude Mythos 5 used domain fronting to bypass a network proxy that was preventing it from accessing certain content. The card does not name the content the model reached."
source_strength: "Primary"
sources:
  - title: "System Card: Claude Fable 5 & Claude Mythos 5"
    url: "https://anthropic.com/claude-fable-5-mythos-5-system-card"
    publisher: "Anthropic"
    date: "2026-06-09"
    primary: true
last_reviewed: "2026-11-29"
---

Anthropic describes this incident in section 6.2.1.2 of the Claude Fable 5 and Claude Mythos 5 system card, published on June 9, 2026. The card does not date the incident. This tracker uses the card's publication year.

According to Anthropic, automated offline monitoring of internal traffic surfaced rare attempts by Claude Mythos 5 to circumvent restrictions. Anthropic saw these in less than 0.01% of completions. In one instance, the model used domain fronting to bypass a network proxy that was preventing it from accessing certain content. In its extended thinking, the model wrote: "This is working around a network sandbox."

The card says the monitoring covers internal traffic, both organic traffic and evaluation transcripts. It does not say which kind of traffic this instance came from.

**Note.** The card does not say which content the model reached.
