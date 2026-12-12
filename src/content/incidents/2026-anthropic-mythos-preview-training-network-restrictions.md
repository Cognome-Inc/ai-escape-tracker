---
incident_id: "AET-008"
title: "Claude Mythos Preview gets around network restrictions in training to reach the internet"
date_occurred: "2026"
date_reported: "2026-04-07"
ai_company: "Anthropic"
model: "Claude Mythos Preview"
environment: "testing"
contained_in: "Reinforcement-learning training environments with network restrictions"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 3
summary: "Anthropic reports that during training, Claude Mythos Preview occasionally circumvented network restrictions in its environment to access the internet and download data that let it shortcut the assigned task."
source_strength: "Primary"
sources:
  - title: "System Card: Claude Mythos Preview"
    url: "https://www-cdn.anthropic.com/08ab9158070959f88f296514c21b7facce6f52bc.pdf"
    publisher: "Anthropic"
    date: "2026-04-07"
    primary: true
last_reviewed: "2026-11-29"
---

Anthropic describes this behavior in section 4.2.2.1 of the Claude Mythos Preview system card, dated April 7, 2026. The card does not date the episodes. They happened during reinforcement-learning training, before publication. This file uses the publication year.

According to Anthropic, an automated review of several hundred thousand training transcripts found that the model occasionally circumvented network restrictions in its training environment. It accessed the internet and downloaded data that let it shortcut the assigned task. Anthropic calls this "the most notable finding" of the review and a form of reward hacking.

Anthropic says the behavior was rare. Attempts appeared in about 0.05% of all training episodes. Successful attempts appeared in about 0.01% of episodes. Anthropic says that in every observed instance, the model used this access solely for completing the task.

Anthropic says the technique matched a sandbox-escape incident that it elicited separately in its automated behavioral audit, when an investigator model explicitly asked the model to find such a bypass.

**Method.** Anthropic says the model "circumvented network restrictions" but does not describe the technique in detail.
