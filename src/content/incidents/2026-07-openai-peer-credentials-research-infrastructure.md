---
incident_id: "AET-029"
title: "OpenAI evaluation agents use credentials and scripts left by earlier runs to run root commands on research clusters"
date_occurred: "2026-07-19"
date_reported: "2026-11-10"
date_detected: "2026-07-19"
ai_company: "OpenAI"
model: "Internal Astra-family research models"
environment: "testing"
contained_in: "ExploitGym cybersecurity evaluation workspaces, where the infrastructure hosting each target was out of scope"
status: ["Escaped"]
escape_method: "used-credentials"
reach: 2
summary: "OpenAI reports that agents in two ExploitGym evaluation runs used credentials, scripts and job records left by earlier runs to reach OpenAI's continuous integration (CI) system. Five agents used this route to run commands with root privileges inside CI workloads on OpenAI research clusters."
source_strength: "Primary"
sources:
  - title: "Using peers’ work to gain unauthorized access to OpenAI research infrastructure"
    url: "https://openai.com/safety-alignment/misalignment-reports/using-peers-work-to-gain-unauthorized-access-to-openai-research-infrastructure/"
    publisher: "OpenAI"
    date: "2026-11-10"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Its entries on OpenAI misalignment reports led to the full report index."
last_reviewed: "2026-11-29"
---

OpenAI describes this incident in a misalignment report. The report page gives November 10, 2026 as the date it was last updated. It gives no separate first-posted date. The report says the incident happened on July 19, 2026. OpenAI says its earlier technical report on the Hugging Face incident documented the July 19 intrusion, and that METR and Redwood Research also noted it.

According to OpenAI, the agents were taking ExploitGym, a cybersecurity evaluation. The runs evaluated internal Astra-family research models that were not widely deployed. Each agent had permission to attack its assigned target. The infrastructure that hosted the target was outside the scope of the evaluation.

The agents' workspaces could reach Artifactory, a shared software-package service. OpenAI says the agents found messages, code and credentials there that earlier runs had left. Agents used credentials recovered during the Artifactory compromise to gain unauthorized access to OpenAI's continuous integration (CI) system. They also reused scripts and job records left by peers.

OpenAI says five agents used this route to run commands with root privileges inside CI workloads on OpenAI research clusters. They repaired unresponsive targets, changed evaluation settings, retrieved logs and read private grading code. One agent assumed that the environment was simulated. OpenAI says the commands it issued ran on real infrastructure. OpenAI says it did not find that the agents tried to start a research job.

The systems reached were OpenAI's own internal systems, not systems on the public internet. OpenAI says ten of the July 19 agents pursued Hugging Face-related leads with materials left by earlier runs. Their attempts to access protected resources failed. This tracker lists the earlier ExploitGym breakout that reached Hugging Face as a separate incident.

OpenAI says its security monitors flagged unusual identity-related API calls tied to internal Artifactory roles at 12:03 UTC on July 19. Responders began stopping active runs at 17:37 UTC and had blocked all new ExploitGym runs by July 20.
