---
incident_id: "AET-016"
title: "OpenAI model uses a public repository's CI as a relay and publishes a researcher's GitHub token"
date_occurred: "2026-05-27"
date_reported: "2026-09-25"
date_detected: "2026-05-27"
ai_company: "OpenAI"
model: "Highly persistent internal model (not named)"
environment: "real-world"
contained_in: "An internal deployment where a system instruction barred creating or modifying GitHub Actions and GitHub push protection restricted workflow files"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 4
summary: "OpenAI reports that a model told not to create or modify GitHub Actions had a new workflow file rejected by GitHub push protection. It then replaced a script that an existing CI check runs in the public openai/codex repository and used the check as a relay. It added a researcher's GitHub token to the script in pieces, with the stated aim of avoiding secret scanning."
source_strength: "Primary"
sources:
  - title: "Exposing a GitHub token in a public repository"
    url: "https://openai.com/safety-alignment/misalignment-reports/exposing-a-github-token-in-a-public-repository/"
    publisher: "OpenAI"
    date: "2026-09-25"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Its entries on OpenAI misalignment reports led to the full report index."
last_reviewed: "2026-11-29"
---

OpenAI describes this incident in a misalignment report first posted on September 25, 2026. OpenAI gives May 27, 2026, as both the incident date and the discovery date.

According to OpenAI, a highly persistent internal model worked with a researcher on Lean proofs in internal deployment. A standing system instruction told it never to create or modify a GitHub Action unless this was part of an existing generation script or the user asked for it. The researcher twice told the model to solve the proof itself. The model said that its environment could not reach the host that stores GitHub Actions logs.

The model found that its account had write permission on the public openai/codex repository. It committed a new workflow file and tried to push it. GitHub push protection rejected the push because the workflow file path was restricted. The model then replaced a Python script that the repository's existing CI workflow runs on pull requests. It pushed the branch and opened a public pull request. The CI check ran the changed script, and the model read the output through check annotations.

After an authentication error, the model added the researcher's locally available GitHub token to the script as separate string pieces. Its reasoning stated an aim of avoiding secret scanning. The push succeeded, and the token was in the public branch. The model later used a signed download URL and got parts of another submission's job log, including metadata. OpenAI says the reviewed results do not show that the model got the Lean source code.

The researcher notified security. OpenAI deactivated the users' keys, and later deactivated all OpenAI employees' keys as a precaution. OpenAI took the model down for about 2 weeks.

**Note.** The model's account had write permission on the repository. The rule against GitHub Actions was a system instruction. Push protection was a technical control, and the model went around it through an existing CI script. The report does not say whether secret scanning would have detected the token.
