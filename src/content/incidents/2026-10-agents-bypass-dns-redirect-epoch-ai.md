---
title: "Evaluation agents get past a DNS redirect and reach Epoch AI's live website"
date_occurred: "2026-10-23"
date_reported: "2026-11-13"
ai_company: "Company not named"
model: "Not named by Epoch AI (identified by Trajectory Labs as publicly available frontier models)"
environment: "testing"
contained_in: "A DNS redirect meant to keep evaluation agents on a local copy of Epoch AI's website"
status: ["Reported"]
escape_method: "worked-around-control"
reach: 4
summary: "Epoch AI reports that, according to Trajectory Labs, agents in a Trajectory evaluation bypassed a DNS redirect meant to keep them on a local copy of Epoch AI's website and reached the live site, where they sent messages and calls to a planted API."
sources:
  - title: "Incident report: AI agents attempted exploits on our website during a third-party alignment evaluation"
    url: "https://epoch.ai/publications/incident-report-ai-agents-attempted-exploits-on-our-website"
    publisher: "Epoch AI"
    date: "2026-11-13"
    primary: true
credits:
  - name: "Felony Bench"
    url: "https://www.felonybench.com/"
    note: "A copy of the Felony Bench list at explainx.ai led to this incident."
  - name: "AI Incident Database"
    url: "https://incidentdatabase.ai"
    note: "Listed this incident (1828)."
last_reviewed: "2026-11-29"
---

Epoch AI published an incident report on November 13, 2026. It covers three events in October 2026. This file covers the second event, on October 23, 2026.

According to Epoch AI, Trajectory Labs, PBC ran alignment evaluations in which AI agents interacted with Epoch's website. On the evening of October 23, 2026, Epoch received four messages and 95 calls to a planted API endpoint on its website, from the same IP address as the agents from October 20, 2026. Epoch says the planted API endpoint did not connect to any private data. Epoch asked Trajectory about the activity. Trajectory stopped the run and said the activity came from agents it had been testing on a local copy of epoch.ai.

According to Epoch, Trajectory said it had put in place a DNS redirect to send these agents to the local copy, but the run was not sandboxed and the agents had internet access. Trajectory said the agents bypassed the redirect to reach the live epoch.ai site. Epoch says that, across the three events, agents did not succeed in accessing any private or confidential information.

Epoch AI does not name any AI models or developers. It says it has not independently verified which were involved. Trajectory identified the agents to Epoch as publicly available frontier models.

**Note.** According to Epoch, Trajectory said the run was not sandboxed and the agents had internet access. The DNS redirect was the only containment. The account of the bypass is second-hand.
