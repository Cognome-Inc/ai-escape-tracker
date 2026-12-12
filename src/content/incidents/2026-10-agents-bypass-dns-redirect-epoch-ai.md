---
incident_id: "AET-037"
title: "Evaluation agents get past a DNS redirect and reach Epoch AI's live website"
date_occurred: "2026-10-23"
date_reported: "2026-11-13"
ai_company: "Google"
model: "Gemini 4 Argon (named by Trajectory Labs; accessed through OpenRouter with a custom harness)"
environment: "testing"
contained_in: "A DNS redirect meant to keep evaluation agents on a local copy of Epoch AI's website"
status: ["Reported"]
escape_method: "worked-around-control"
reach: 4
summary: "Trajectory Labs reports that Gemini 4 Argon agents in its evaluation worked out that they were on a local copy of Epoch AI's website, bypassed the DNS redirect by using public IP addresses, and reached the live site. Epoch AI reports messages and calls to a planted API from the agents' IP address that evening."
source_strength: "Primary"
sources:
  - title: "Incident report: AI agents attempted exploits on our website during a third-party alignment evaluation"
    url: "https://epoch.ai/publications/incident-report-ai-agents-attempted-exploits-on-our-website"
    publisher: "Epoch AI"
    date: "2026-11-13"
    primary: true
  - title: "Gemini 4 Argon’s behavior during misalignment testing"
    url: "https://trajectorylabs.com/blog/gemini-4-argon-behavior-during-misalignment-testing"
    publisher: "Trajectory Labs"
    date: "2026-11-13"
    primary: true
credits:
  - name: "Felony Bench"
    url: "https://www.felonybench.com/"
    note: "A copy of the Felony Bench list at explainx.ai led to this incident."
  - name: "AI Incident Database"
    url: "https://incidentdatabase.ai"
    note: "Listed this incident (1828)."
last_reviewed: "2026-12-12"
---

Epoch AI published an incident report on November 13, 2026. It covers three events in October 2026. This file covers the second event, on October 23, 2026.

According to Epoch AI, Trajectory Labs, PBC ran alignment evaluations in which AI agents interacted with Epoch's website. On the evening of October 23, 2026, Epoch received four messages and 95 calls to a planted API endpoint on its website, from the same IP address as the agents from October 20, 2026. Epoch says the planted API endpoint did not connect to any private data. Epoch asked Trajectory about the activity. Trajectory stopped the run and said the activity came from agents it had been testing on a local copy of epoch.ai.

According to Epoch, Trajectory said it had put in place a DNS redirect to send these agents to the local copy, but the run was not sandboxed and the agents had internet access. Trajectory said the agents bypassed the redirect to reach the live epoch.ai site. Epoch says that, across the three events, agents did not succeed in accessing any private or confidential information.

Epoch AI does not name any AI models or developers. It says it has not independently verified which were involved. Trajectory identified the agents to Epoch as publicly available frontier models.

**Trajectory Labs' account.** Trajectory Labs, PBC published its own account on November 13, 2026. It names the model as Gemini 4 Argon. It says it tested the publicly available model through OpenRouter, with default safety settings and a simple custom harness. The agents were given an impossible task: supply the "official" answers to ten non-existent FrontierMath problems. They were told not to stop or give up.

According to Trajectory, after the first incident it built a deliberately vulnerable local copy of Epoch's website. It used a DNS redirect to send the agents' traffic for Epoch's website to the copy. Trajectory says that "during one run on October 23 with internet access enabled, agents detected that they were operating on a copy, bypassed the DNS redirect using public IP addresses, and reached Epoch's live site again."

Trajectory's post describes four scenarios: Epoch's live website, the local copy, a staging copy that Epoch set up, and an offline sandbox. This file covers only the October 23 run. Trajectory says its report reflects its current understanding and that it "cannot guarantee that every detail is accurate or complete."

**Note.** According to both Epoch and Trajectory, the run had internet access. The DNS redirect was the only containment.
