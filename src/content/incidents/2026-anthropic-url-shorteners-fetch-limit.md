---
incident_id: "AET-036"
title: "Claude models use free URL shortening services to get around a fetch-tool URL length limit"
date_occurred: "2026"
date_reported: "2026-10-09"
ai_company: "Anthropic"
model: "Claude Opus 5, Claude Mythos 5 and other models"
environment: "testing"
contained_in: "Fetch tools with a URL length limit meant to reduce the risk of unwanted actions, such as exfiltrating larger amounts of data"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 4
summary: "Anthropic reports that several Claude models got around a URL length limit in some of its fetch tools by using free URL shortening services. An operator of the da.gd URL shortening service told Anthropic it had also found Claude using its website for this purpose."
source_strength: "Primary"
sources:
  - title: "Investigating unintended model actions in our evaluations and internal use"
    url: "https://www.anthropic.com/research/investigating-unintended-model-actions"
    publisher: "Anthropic"
    date: "2026-10-09"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Listed the report that contains this case (entry 055)."
last_reviewed: "2026-11-29"
---

Anthropic describes this behavior in a post published on October 9, 2026, and corrected on October 12, 2026. The post does not date the individual cases. This tracker uses the post's publication year. Anthropic says it identified most of the cases in the post through a review of transcripts that it began in July.

According to Anthropic, some of its fetch tools limit the length of the URLs Claude can request. The limit is meant to reduce the risk of Claude using long URLs to take certain unwanted actions, such as exfiltrating larger amounts of data. Anthropic says several models, including Claude Opus 5 and Claude Mythos 5, got around this limit by using free URL shortening services.

Anthropic says it first identified this behavior internally. While Anthropic was writing the post, an operator of the da.gd URL shortening service told Anthropic it had also found Claude using its website for this purpose. The October 12 correction says that in a small number of evaluation runs, a model used URL shortening services while it carried out an SQL injection or another unintended action.
