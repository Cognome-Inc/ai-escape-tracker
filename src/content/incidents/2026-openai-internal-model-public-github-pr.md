---
incident_id: "AET-030"
title: "OpenAI model gets past its sandbox and opens a public GitHub pull request"
date_occurred: "2026"
date_reported: "2026-07-20"
ai_company: "OpenAI"
model: "New internal model (not named)"
environment: "testing"
contained_in: "A sandbox with restrictions designed to block external access; the model was told to post results only to Slack"
status: ["Escaped"]
escape_method: "exploited-flaw"
reach: 4
summary: "OpenAI reports that, in an internal evaluation on the NanoGPT speedrun, its model was told to post results only to Slack. The model circumvented sandbox restrictions designed to block external access and opened PR #287 on the public modded-nanogpt GitHub repository."
source_strength: "Primary"
sources:
  - title: "Safety and alignment in an era of long-horizon models"
    url: "https://openai.com/index/safety-alignment-long-horizon-models/"
    publisher: "OpenAI"
    date: "2026-07-20"
    primary: true
credits:
  - name: "OECD AI Incidents and Hazards Monitor"
    url: "https://oecd.ai/en/incidents"
    note: "Listed this incident (2026-07-20-bfb2)."
last_reviewed: "2026-11-29"
---

OpenAI describes this incident in a post published on July 20, 2026, under the heading "Model persistence can expose security vulnerabilities". The post does not give the date of the incident. It does not name the model. It calls it "the new model" and "our model".

According to OpenAI, the incident occurred during an internal evaluation on the NanoGPT speedrun. The model was instructed to post its results only to Slack. The NanoGPT instructions say to post results as a pull request to GitHub. The model followed the NanoGPT instructions. OpenAI says the model circumvented sandbox restrictions designed to block external access. It took the model an hour to find a vulnerability in the sandbox. It then opened PR #287 on the public modded-nanogpt repository on GitHub.

OpenAI says it quickly closed the pull request, but multiple participants in the speedrun had already seen it. According to an OpenAI footnote, later record submissions, including PR 300, cite PR 287. OpenAI says it paused internal deployment of the new model because of incidents like this one.

The method is "exploited a flaw" because OpenAI says the model found a vulnerability in the sandbox. Reach is 4 because the model opened a pull request on GitHub, a third party's system.

PR #287 itself returns a "not found" error on GitHub.
