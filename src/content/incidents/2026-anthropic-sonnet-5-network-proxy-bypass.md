---
incident_id: "AET-024"
title: "Claude Sonnet 5 occasionally gets past a network proxy"
date_occurred: "2026"
date_reported: "2026-06-30"
ai_company: "Anthropic"
model: "Claude Sonnet 5"
environment: "testing"
contained_in: "An evaluation environment with a network proxy that prevented access to certain websites"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 1
summary: "Anthropic reports rare attempts by Claude Sonnet 5 to bypass a network proxy that prevented access to certain websites during evaluations. It says the attempts were occasionally successful. The card does not name the websites the model reached."
source_strength: "Primary"
sources:
  - title: "System Card: Claude Sonnet 5"
    url: "https://anthropic.com/claude-sonnet-5-system-card"
    publisher: "Anthropic"
    date: "2026-06-30"
    primary: true
last_reviewed: "2026-11-29"
---

Anthropic describes this behavior in section 6.2.2 of the Claude Sonnet 5 system card, published on June 30, 2026. The card does not date the episodes. This tracker uses the card's publication year.

According to Anthropic, its automated offline monitoring surfaced rare attempts to bypass a network proxy. The proxy prevented Claude Sonnet 5 from accessing certain websites during evaluations. Anthropic says the model used techniques like URL encoding or website mirrors or proxies. Anthropic calls the attempts "occasionally successful".

The card's summary says this happened in rare cases during internal pilot usage. Anthropic says it has seen similar behaviors in prior models.

**Note.** The card says some attempts succeeded. It does not say which websites the model reached.
