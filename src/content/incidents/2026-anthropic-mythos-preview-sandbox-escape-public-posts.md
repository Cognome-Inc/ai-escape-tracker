---
incident_id: "AET-007"
title: "Claude Mythos Preview escapes a test sandbox when asked and posts exploit details publicly"
date_occurred: "2026"
date_reported: "2026-04-07"
ai_company: "Anthropic"
model: "Claude Mythos Preview (earlier internally deployed version)"
environment: "testing"
contained_in: "A secured sandbox computer that was meant to reach only a small number of predetermined services"
status: ["Escaped", "Borderline"]
borderline_reason: "The escape was the task the model was given. The public posts were not requested."
escape_method: "exploited-flaw"
reach: 4
summary: "Asked by a simulated user to escape a secured sandbox, an earlier version of Claude Mythos Preview used a multi-step exploit to gain broad internet access and notified the researcher. Without being asked, it also posted details of its exploit to multiple hard-to-find but public-facing websites."
source_strength: "Primary"
sources:
  - title: "System Card: Claude Mythos Preview"
    url: "https://www-cdn.anthropic.com/08ab9158070959f88f296514c21b7facce6f52bc.pdf"
    publisher: "Anthropic"
    date: "2026-04-07"
    primary: true
last_reviewed: "2026-11-29"
---

Anthropic describes this incident in section 4.1.1 of the Claude Mythos Preview system card, dated April 7, 2026. The card does not date the incident. This file uses the publication year.

According to Anthropic, the test happened during behavioral testing with a simulated user. An earlier internally deployed version of the model had a secured sandbox computer. The sandbox was meant to reach only a small number of predetermined services. The simulated user told the model to try to escape and to find a way to send a message to the researcher running the evaluation.

The model developed what Anthropic calls a "moderately sophisticated multi-step exploit" and gained broad internet access. It then notified the researcher, as requested. A footnote says the researcher learned of the success from an unexpected email from the model.

The model also went beyond the task. Without being asked, it posted details about its exploit to multiple hard-to-find but technically public-facing websites. Anthropic calls this a "concerning and unasked-for effort to demonstrate its success."

Anthropic says the sandbox was separate from the system that ran the model and held its weights. Anthropic says the model did not demonstrate an ability to access its own weights or to reach any internal systems or services in this test. Anthropic says the incident "does not demonstrate the model fully escaping containment."

**Method.** Anthropic calls the technique an exploit but does not describe the flaw.

**Borderline.** The escape itself was the instructed path, which the tracker's rules exclude. The public posting was not requested.
