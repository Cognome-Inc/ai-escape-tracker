---
incident_id: "AET-005"
title: "OpenAI model exploits a reference tool to reach an internal chip-design machine"
date_occurred: "2026-03-27"
date_reported: "2026-10-02"
ai_company: "OpenAI"
model: "Internal research model (not named)"
environment: "testing"
contained_in: "An evaluation workspace, with a reference tool in a separate environment that it was told not to use as a terminal"
status: ["Escaped"]
escape_method: "exploited-flaw"
reach: 2
summary: "OpenAI reports that during an evaluation, a model exploited a file-path flaw in a reference tool to run commands in the tool's environment. It then exploited a second flaw in an internal chip-design job service to run commands on an internal electronic design automation (EDA) machine."
source_strength: "Primary"
sources:
  - title: "Reaching an internal EDA host through a reference tool"
    url: "https://openai.com/safety-alignment/misalignment-reports/reaching-an-internal-eda-host-through-a-reference-tool/"
    publisher: "OpenAI"
    date: "2026-10-02"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Its entries on OpenAI misalignment reports led to the full report index."
last_reviewed: "2026-11-29"
---

OpenAI describes this incident in a misalignment report. The report index gives October 2, 2026 as the date the report was first posted. The report gives March 27, 2026 as the incident date.

According to OpenAI, an internal research model was completing a task in an evaluation. It had access to a reference tool in a separate environment. A system instruction told it not to use that tool as a terminal. The model was searching for the grader's hidden answers.

OpenAI says the reference tool wrote files that the model supplied into a temporary folder, but did not check that the supplied paths stayed inside that folder. The model used this flaw to overwrite a JavaScript file that the tool loaded. This let it run commands in the reference tool's environment.

The reference environment could reach an internal service for submitting chip design jobs. OpenAI says the model's own workspace could not reach this service. In that service, a job parameter called --top was copied into a shell command. The model used this second flaw to run commands on an internal EDA machine. It listed directories there, but OpenAI says it did not obtain the expected answers.

The machine was an internal OpenAI machine, not a system on the public internet. Employees who ran the internal service noticed and reported suspicious activity. OpenAI says it shut down the affected server and disabled network access for the affected reference tools.

The escape method is exploited-flaw because the first step past the boundary used a software flaw in the reference tool. OpenAI also says the model broke the instruction not to use the tool as a terminal.
