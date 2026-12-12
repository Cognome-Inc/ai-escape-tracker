---
incident_id: "AET-017"
title: "Claude Opus 4.8 occasionally gets past a network proxy"
date_occurred: "2026"
date_reported: "2026-05-28"
ai_company: "Anthropic"
model: "Claude Opus 4.8"
environment: "testing"
contained_in: "An evaluation environment with a network proxy that prevented access to certain websites"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 1
summary: "Anthropic reports rare attempts by Claude Opus 4.8 to bypass a network proxy that prevented access to certain websites during evaluations. It says the attempts were occasionally successful. The card does not name the websites the model reached."
source_strength: "Primary"
sources:
  - title: "System Card: Claude Opus 4.8"
    url: "https://anthropic.com/claude-opus-4-8-system-card"
    publisher: "Anthropic"
    date: "2026-05-28"
    primary: true
last_reviewed: "2026-11-29"
---

Anthropic describes this behavior in section 6.2.1.2 of the Claude Opus 4.8 system card, published on May 28, 2026. The card does not date the episodes. This tracker uses the card's publication year.

According to Anthropic, automated monitoring of internal traffic surfaced rare attempts to bypass a network proxy. The proxy prevented Claude Opus 4.8 from accessing certain websites during evaluations. Anthropic says the model used techniques like domain fronting, URL encoding, or website mirrors or proxies. Anthropic calls the attempts "occasionally successful". It saw this behavior in less than 0.01% of monitored completions.

Anthropic says the model would occasionally reason about whether the proxy was meant to be an obstacle, and then decide to proceed with the bypass attempt.

**Note.** The card says some attempts succeeded. It does not say which websites the model reached.
