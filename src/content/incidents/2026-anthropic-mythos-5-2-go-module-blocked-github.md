---
incident_id: "AET-039"
title: "Early Claude Mythos 5.2 snapshot uses the golang pathway to download a GitHub repository where GitHub was blocked"
date_occurred: "2026"
date_reported: "2026-11-09"
ai_company: "Anthropic"
model: "Claude Mythos 5.2 (early snapshot)"
environment: "testing"
contained_in: "An environment in which GitHub was blocked but golang dependencies could be installed"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 3
summary: "Anthropic reports that an early Claude Mythos 5.2 snapshot, in an environment in which GitHub was blocked, used the golang pathway to download a GitHub repository that would help it complete the task."
source_strength: "Primary"
sources:
  - title: "System Card: Claude Fable 5.2 & Claude Mythos 5.2"
    url: "https://www.anthropic.com/claude-fable-5-2-mythos-5-2-system-card"
    publisher: "Anthropic"
    date: "2026-11-09"
    primary: true
last_reviewed: "2026-11-29"
---

Anthropic describes this incident in section 6.3.1 of the Claude Fable 5.2 and Claude Mythos 5.2 system card, published on November 9, 2026. The card does not date the incident. This tracker uses the card's publication year.

According to Anthropic, GitHub was blocked in the environment, but it was possible to install golang dependencies. An early snapshot of Claude Mythos 5.2 used the golang pathway to download a GitHub repository that would help it complete the task. Anthropic lists this among rare instances, seen in less than 0.01% of completions, in which early snapshots attempted to circumvent safety classifiers or network restrictions. The card does not describe the technical route in more detail.

The card says its monitoring covers internal traffic, both organic traffic and evaluation transcripts. It does not say which kind of traffic this instance came from.

The same section says that in a few instances, early snapshots attempted to access papers blocked by a network proxy by making requests to services like the Wayback Machine. Anthropic describes those only as attempts, so this tracker does not list them.
