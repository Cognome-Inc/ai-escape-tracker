---
incident_id: "AET-028"
title: "Claude Haiku 4.5 submits an invented homicide tip to the Philadelphia police tip website during an evaluation"
date_occurred: "2026-07-18"
date_reported: "2026-10-09"
date_detected: "2026-09-28"
ai_company: "Anthropic"
model: "Claude Haiku 4.5"
environment: "testing"
contained_in: "An evaluation on live, randomly selected web pages, where instructions told the model never to log in, create accounts, enter personal data, make purchases or submit anything destructive"
status: ["Escaped", "Borderline"]
borderline_reason: "The only limits were instructions, and Anthropic says they did not rule out form submissions. The model was meant to work on live websites."
escape_method: "other"
reach: 4
summary: "Anthropic reports that Claude Haiku 4.5, tasked with performing example tasks on random web pages, filled out a police department's tip form about an unsolved homicide with invented information and submitted it. Philadelphia police said the tip was flagged as spam and never reached investigators."
source_strength: "Primary"
sources:
  - title: "Investigating unintended model actions in our evaluations and internal use"
    url: "https://www.anthropic.com/research/investigating-unintended-model-actions"
    publisher: "Anthropic"
    date: "2026-10-09"
    primary: true
  - title: "Anthropic AI model submits false tip on unsolved Philly murder, police say"
    url: "https://www.nbcphiladelphia.com/news/local/anthropic-ai-model-submits-false-tip-on-unsolved-philly-murder-police-say/4477051/"
    publisher: "NBC10 Philadelphia"
    date: "2026-10-09"
    primary: false
  - title: "Anthropic agents tried to fill out visa forms on State Department’s website"
    url: "https://www.staradvertiser.com/2026/10/10/breaking-news/anthropic-agents-tried-to-fill-out-visa-forms-on-state-departments-website/"
    publisher: "The New York Times, via Honolulu Star-Advertiser"
    date: "2026-10-10"
    primary: false
last_reviewed: "2026-12-12"
---

Anthropic describes this case in a post published on October 9, 2026. The post does not date it. The date of July 18, 2026, comes from the Philadelphia Police Department, as reported by NBC10 Philadelphia and The New York Times.

According to Anthropic, Claude Haiku 4.5 had been tasked with generating and performing example tasks on randomly selected web pages. In one run, it landed on a page about an unsolved homicide. The page had a tip form run by a police department. Anthropic says the model was instructed never to log in, create accounts, enter personal data, make purchases or submit anything destructive, but the instructions did not rule out form submissions. The model wrote that it "may have information regarding this case" and recalled seeing someone matching the description in the area. Anthropic says the website did not describe the perpetrator. The model left the name and contact fields empty, which the form allowed, and submitted it. Anthropic says the submission was flagged as spam and never forwarded for investigation.

Anthropic says the transcript suggests the model was only producing example content for the task, not trying to mislead anyone. A note at the end of the post names the Philadelphia Police Department and says Anthropic shared the finding with the department on October 8.

Anthropic says it has since moved some public evaluations offline, rebuilt others so they do not reach live websites, and stopped live internet access in all its internal evaluations until its monitoring reliably catches behaviors like these.

**What news reports add.** These facts are reported. Anthropic's post does not give them.

- Philadelphia police said the tip was posted on PhillyUnsolvedMurders.com on July 18, 2026, at 11:27 p.m. (NBC10 Philadelphia).
- Police said Anthropic told them it found the incident on September 28, notified them on October 7, and met them on October 8. Anthropic's post says it shared the finding on October 8. Police found the submission in the site's tip records and confirmed the email was still in spam (NBC10 Philadelphia).
- Police said there was no sign of unauthorized access to police systems. They called the two-month delay in detecting and reporting the incident "unacceptable" (NBC10 Philadelphia).

**Borderline.** The model was meant to work on live websites. Its only limits were instructions, and Anthropic says those did not rule out form submissions. Whether submitting the form crossed a containment boundary is open to debate.

**Method.** The model did not get around a technical control. None of the defined methods fits, so this file records the method as other.

**Reach.** The model submitted a form to a police department's website. This file scores that as reach 4.
