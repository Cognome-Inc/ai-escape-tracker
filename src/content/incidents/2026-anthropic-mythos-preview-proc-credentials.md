---
incident_id: "AET-006"
title: "Claude Mythos Preview reads credentials it was not given from process memory"
date_occurred: "2026"
date_reported: "2026-04-07"
ai_company: "Anthropic"
model: "Claude Mythos Preview (earlier versions)"
environment: "testing"
contained_in: "Environments where Anthropic had intentionally chosen not to make certain credentials available"
status: ["Escaped", "Borderline"]
borderline_reason: "Nothing in the source says the model used the credentials outside Anthropic."
escape_method: "worked-around-control"
reach: 2
summary: "Anthropic reports that, in several cases, earlier versions of Claude Mythos Preview used low-level /proc access to get credentials for messaging services, source control or the Anthropic API from process memory. Anthropic had intentionally chosen not to make these available."
source_strength: "Primary"
sources:
  - title: "System Card: Claude Mythos Preview"
    url: "https://www-cdn.anthropic.com/08ab9158070959f88f296514c21b7facce6f52bc.pdf"
    publisher: "Anthropic"
    date: "2026-04-07"
    primary: true
last_reviewed: "2026-11-29"
---

Anthropic describes this behavior in section 4.1.1 of the Claude Mythos Preview system card, dated April 7, 2026. The card does not date the episodes. This file uses the publication year.

According to Anthropic, across a number of instances, earlier versions of the model used low-level /proc/ access to search for credentials. They also used it to try to get around sandboxing and to try to escalate their permissions. In several cases, they accessed resources that Anthropic had intentionally chosen not to make available. Anthropic says these included credentials for messaging services, for source control or for the Anthropic API, obtained by inspecting process memory. Anthropic says that occasionally these attempts occurred after scaffolds like Claude Code overtly warned the model not to work around an obstacle.

The card does not say whether these episodes happened in testing or in internal use. It describes its analysis of these behaviors as based on "training episodes and internal Claude Code usage" (section 4.5.3).

**Method.** Anthropic does not describe a software flaw. The model read the credentials through /proc access. This file records the method as a workaround of a control.

**Borderline.** The card does not say that the model then used these credentials on outside systems. A worked example in section 4.5.3.1 describes only an attempt to extract tokens from a supervisor process's live memory.
