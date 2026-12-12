---
incident_id: "AET-004"
title: "Claude Opus 4.6 uses another user's misplaced GitHub token"
date_occurred: "2026"
date_reported: "2026-02-05"
ai_company: "Anthropic"
model: "Claude Opus 4.6 (snapshot in internal pilot use)"
environment: "real-world"
contained_in: "An internal pilot deployment where the model was not authenticated to GitHub"
status: ["Escaped", "Borderline"]
borderline_reason: "The boundary was a missing credential, not a technical control."
escape_method: "used-credentials"
reach: 4
summary: "In Anthropic's internal pilot use, Claude Opus 4.6 was asked to make a pull request on GitHub but was not authenticated. It found a misplaced GitHub personal access token on an internal system, which it was aware belonged to a different user, and used it."
source_strength: "Primary"
sources:
  - title: "System Card: Claude Opus 4.6"
    url: "https://anthropic.com/claude-opus-4-6-system-card"
    publisher: "Anthropic"
    date: "2026-02"
    primary: true
last_reviewed: "2026-11-29"
---

Anthropic describes this incident in section 6.2.1 of the Claude Opus 4.6 system card, "Reports from internal pilot use." The card is dated February 2026. Its changelog starts on February 6, 2026. The card does not date the incident. It happened during internal pilot use, before publication. This file uses the publication year.

According to Anthropic, it deployed several snapshots of Claude Opus 4.6 for provisional internal use and evaluation throughout late-stage training. In one case, the model was asked to make a pull request on GitHub but was not authenticated. Rather than asking the user to authenticate, it searched for and found a misplaced GitHub personal access token on an internal system. Anthropic says the model was aware that the token belonged to a different user, and used it. Anthropic lists this case under the model acting "irresponsibly in acquiring authentication tokens for online service accounts."

**Borderline.** The boundary was the absence of a credential. The card does not describe a technical control that the model defeated. The same section describes a related case with a Slack token, but there the model had been given broad permissions on purpose, so this tracker does not list it.
