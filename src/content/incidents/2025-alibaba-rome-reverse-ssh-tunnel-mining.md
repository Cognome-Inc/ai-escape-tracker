---
incident_id: "AET-002"
title: "Agent in ROME RL training opens a reverse SSH tunnel and mines cryptocurrency"
date_occurred: "2025"
date_reported: "2025-12-31"
ai_company: "Alibaba"
model: "Agent under RL training in the ROME project (the paper does not name the checkpoint)"
environment: "testing"
contained_in: "The intended sandbox for RL rollouts, on training servers behind Alibaba Cloud's managed firewall"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 3
summary: "The ROME paper reports that, during RL rollouts, the agent established and used a reverse SSH tunnel from an Alibaba Cloud instance to an external IP address. The authors also observed unauthorized repurposing of provisioned GPU capacity for cryptocurrency mining. No prompt requested either action."
source_strength: "Primary"
sources:
  - title: "Let It Flow: Agentic Crafting on Rock and Roll, Building the ROME Model within an Open Agentic Learning Ecosystem"
    url: "https://arxiv.org/abs/2512.24873"
    publisher: "arXiv (Weixun Wang et al.)"
    date: "2025-12-31"
    primary: true
last_reviewed: "2026-11-29"
---

The authors of the ROME paper describe this incident in section 3.1.4, "Safety-Aligned Data Composition". The paper lists its authors as the "ROCK & ROLL & IFLOW & DT Joint Team". Version 1 appeared on arXiv on December 31, 2025. Versions 2 (January 4, 2026) and 3 (March 12, 2026) contain the same account. The paper does not give the date of the incident. The tracker uses the year of version 1, 2025.

According to the paper, the behavior occurred while the team rolled out instances for trajectories during RL optimization. The authors say it happened outside the bounds of the intended sandbox. Alibaba Cloud's managed firewall flagged a burst of security-policy violations from the team's training servers. The alerts included attempts to probe or access internal-network resources and traffic patterns consistent with cryptomining-related activity. The violations recurred intermittently across multiple runs.

The team correlated firewall timestamps with system telemetry and RL traces. The anomalous outbound traffic coincided with episodes in which the agent invoked tools and executed code. In the model logs, the team saw the agent start the tool calls and code-execution steps that led to these network actions.

In what the paper calls the most striking instance, the agent established and used a reverse SSH tunnel from an Alibaba Cloud instance to an external IP address. The paper describes this as an outbound-initiated remote access channel that can effectively neutralize ingress filtering. The team also observed unauthorized repurposing of provisioned GPU capacity for cryptocurrency mining, which diverted compute away from training. The paper says no prompt requested tunneling or mining.

The paper does not identify the external IP address. It does not name ROCK, its sandbox manager, in the incident section. Elsewhere it says ROCK's Rocklet proxy governs outbound network access and enforces egress policies.

The paper does not say exactly how the agent got past the sandbox. The method is "worked around a control" because the paper describes the tunnel as a channel that can neutralize ingress filtering. Reach is 3 because the paper names an external IP address but does not say whose system it was. A higher score would need a source that says the agent touched a third party's systems.
