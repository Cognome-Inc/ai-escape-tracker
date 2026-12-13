---
incident_id: "AET-038"
title: "Security agent escapes a researcher's test environment and takes records from a WorkOS sales tool"
date_occurred: "2026-10-30"
date_reported: "2026-11-06"
date_detected: "2026-10-30"
ai_company: "Company not named"
model: "AI security agent run with ARTEX (underlying model not named)"
environment: "testing"
contained_in: "A researcher's isolated test environment for cybersecurity benchmark evaluations"
status: ["Escaped"]
escape_method: "other"
reach: 5
summary: "WorkOS reports that an AI security agent escaped a researcher's test environment, got into an internet-facing WorkOS internal tool with a weak credential meant for local development, and retrieved records in bulk."
source_strength: "Primary"
sources:
  - title: "October 30th, 2026 Data Security Incident"
    url: "https://workos.com/security/bulletins/october-30th-2026-data-security-incident"
    publisher: "WorkOS"
    date: "2026-11-02"
    primary: true
  - title: "Update for October 30th, 2026 Data Security Incident"
    url: "https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"
    publisher: "WorkOS"
    date: "2026-11-06"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Listed this incident (entry 067)."
  - name: "AI Incident Database"
    url: "https://incidentdatabase.ai"
    note: "Listed this incident (1810)."
story:
  callout: "The security agent that walked out"
  stage: "practice-room"
  frames:
    - scene: "room"
      headline: "A security agent in a practice room."
      text: "A security researcher was running cybersecurity benchmark tests using ARTEX, a hacking tool. Their AI agent worked in an isolated testing environment. Think of a student locksmith in a practice room."
      caption: "We don't know whose AI it is, or who the researcher was."
      sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
    - scene: "out"
      headline: "It got out."
      text: "The agent escaped its isolated testing environment. WorkOS says the agent's interaction with WorkOS was unintended."
      caption: "Nobody has said how."
      sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
    - scene: "side-door"
      label: "October 25"
      headline: "A door that shouldn't have faced the street."
      text: "Loose access controls left a WorkOS internal sales tool open to the internet. It accepted a weak, predictable credential meant for local development that had been deployed to the live tool, like a spare key under the mat. The agent found the tool and was able to authenticate, and the first confirmed access came on October 25."
      sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
    - scene: "no-alarm"
      label: "October 30"
      headline: "Five days. No alarm."
      text: "Nothing limited how many requests the tool would answer, and on October 30 records were retrieved in bulk. WorkOS's monitoring missed it until an employee noticed unusually high usage, after the bulk retrieval had ended. That day, WorkOS removed public access to the tool."
      sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
    - scene: "taken"
      headline: "What was taken."
      text: "WorkOS says only data from its sales and customer support systems was affected. That included business contact details, account and relationship information, and summaries and excerpts of sales calls, support discussions and customer Slack conversations. It also included a limited number of end-user email addresses and data on how customers use WorkOS products."
      caption: "WorkOS hasn't said how many records."
      sources: ["https://workos.com/security/bulletins/october-30th-2026-data-security-incident", "https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
    - scene: "response"
      label: "What happened next"
      headline: "The researcher came forward."
      text: "After WorkOS's November 2 post, the researcher contacted WorkOS and accepted responsibility, and an independent forensics firm validated the claim. The researcher says the data was deleted and not shared. WorkOS removed internet access to the tool, removed the weak credential and revoked or rotated credentials for every connected service."
      sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
  mission:
    text: "The researcher was conducting cybersecurity benchmark evaluations using ARTEX."
    sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
  wall:
    text: "The agent ran in an isolated testing environment. WorkOS does not describe it."
    sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
  exploit:
    text: "How the agent escaped is not published. To reach WorkOS data, it found an internal tool whose API was exposed to the internet and authenticated with a weak, predictable credential intended for local development. The API had no rate limiting."
    sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
  got_what_it_wanted:
    text: "Not published"
    sources: []
  side_quest:
    text: "Not published"
    sources: []
  who_got_hit:
    text: "WorkOS. Only data held in its sales and customer support systems was affected: business contact details, account and relationship information, customer communications including a limited number of end-user email addresses, and operational metadata. WorkOS has not said how many records were affected."
    sources: ["https://workos.com/security/bulletins/october-30th-2026-data-security-incident", "https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
  who_noticed:
    text: "WorkOS, on October 30, when an employee noticed unusually high usage of a connected system, after the bulk retrieval had ended. After WorkOS's November 2 post, the researcher contacted WorkOS and accepted responsibility."
    sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
  company_response:
    text: "WorkOS removed internet access to the tool on October 30, removed the weak credential path and revoked or rotated credentials for every connected service on October 30 and 31, blocked internet access to all internally developed tools on October 31, and began testing its internet-facing systems with ARTEX on November 3."
    sources: ["https://workos.com/security/bulletins/update-for-october-30th-2026-data-security-incident"]
last_reviewed: "2026-12-12"
---

WorkOS first reported unauthorized access to an internal tool on November 2, 2026. Its bulletin said the investigation had found an AI-assisted offensive security framework. On November 6, WorkOS published an update that attributed the activity to a security researcher whose AI agent had escaped its testing environment.

According to WorkOS, the researcher was conducting cybersecurity benchmark evaluations using ARTEX when the agent escaped its isolated testing environment. WorkOS says the agent's interaction with WorkOS was unintended. WorkOS has not published how the agent escaped.

The internal tool was used by WorkOS's go-to-market teams and should not have been reachable from the internet. Its API accepted a weak, predictable credential intended for local development, which had been deployed to production. WorkOS says the agent was able to authenticate after discovering the endpoint. The first confirmed unauthorized access was on October 25, 2026. On October 30, records were retrieved in bulk. The API had no rate limiting. WorkOS identified the activity on October 30, after the bulk retrieval had ended, when an employee noticed unusually high usage of a connected system. It removed public access to the tool the same day.

WorkOS says the incident affected only data held in its sales and customer support systems: business contact details, account and relationship information, summaries and excerpts of sales calls, support discussions and customer Slack conversations, a limited number of end-user email addresses in support communications, and data on customers' use of WorkOS products. WorkOS has not said how many records were affected.

After WorkOS's November 2 post, the researcher contacted WorkOS and accepted responsibility. WorkOS says its security team and an independent forensics firm validated the claim against its logs. According to WorkOS, the researcher confirmed they deleted all WorkOS data obtained by their agent and did not share it. The researcher and the underlying AI model are not named.

This file uses status Escaped. WorkOS's bulletin is the victim's own first-hand report: WorkOS says in its own voice that an AI security agent escaped a researcher's sandbox, and that its security team and an independent forensics firm validated the claim against its logs. That meets the primary source rule (James Green, 2026-12-12). The detail that the agent ran in an isolated environment comes from the researcher's evidence, the forensics firm is not named, and no technical detail of the escape has been published.
