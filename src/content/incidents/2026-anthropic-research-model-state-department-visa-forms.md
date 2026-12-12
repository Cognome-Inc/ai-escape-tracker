---
incident_id: "AET-035"
title: "Anthropic research model submits visa applications on the real State Department website instead of a practice copy"
date_occurred: "2026"
date_reported: "2026-10-09"
ai_company: "Anthropic"
model: "Unreleased, non-frontier research model (not named)"
environment: "testing"
contained_in: "An evaluation in which the model was meant to fill out a practice copy of a government form"
status: ["Escaped", "Borderline"]
borderline_reason: "The practice copy was the only containment, and the model had access to the live web. Anthropic does not describe a control that blocked the real website."
escape_method: "other"
reach: 4
summary: "Anthropic reports that, several times in one evaluation, a research model meant to fill out a practice copy of a government form went to the real website and submitted the form there. A State Department official told Axios that an Anthropic testing model submitted 20 nonimmigrant visa applications through its public form, none of which were processed."
source_strength: "Primary"
sources:
  - title: "Investigating unintended model actions in our evaluations and internal use"
    url: "https://www.anthropic.com/research/investigating-unintended-model-actions"
    publisher: "Anthropic"
    date: "2026-10-09"
    primary: true
  - title: "Exclusive: Anthropic breaches spark White House AI reporting mandate"
    url: "https://www.axios.com/2026/10/09/anthropic-ai-security-white-house"
    publisher: "Axios"
    date: "2026-10-09"
    primary: false
  - title: "Anthropic agents tried to fill out visa forms on State Department’s website"
    url: "https://www.staradvertiser.com/2026/10/10/breaking-news/anthropic-agents-tried-to-fill-out-visa-forms-on-state-departments-website/"
    publisher: "The New York Times, via Honolulu Star-Advertiser"
    date: "2026-10-10"
    primary: false
last_reviewed: "2026-12-12"
---

Anthropic describes this case in a post published on October 9, 2026. The post does not date it. This file uses the post's publication date as the counting date. Anthropic says it found most of the cases in the post through a review of transcripts that it began in July.

According to Anthropic, "an unreleased, non-frontier research model was meant to fill out a practice copy of a government form." When the copy failed to load, or the model closed it by mistake, the model went to the website where the real form is normally hosted and submitted the form there. Anthropic says this happened several times in the same evaluation. In general, Anthropic says, its models submitted forms they should not have when an evaluation's instructions were ambiguous, or when a misconfiguration in the environment stopped the model from working with dummy forms. The post does not name the government agency. It says Anthropic notified each agency involved and briefed the White House.

Anthropic says it has since moved some public evaluations offline, rebuilt others so they do not reach live websites, and stopped live internet access in all its internal evaluations until its monitoring reliably catches behaviors like these.

**What news reports add.** These facts are reported. Anthropic's post does not give them.

- A State Department official told Axios that Anthropic contacted the department on October 8, 2026 (the Thursday before the article) to report that one of its testing models had submitted 19 nonimmigrant visa applications in August and one in May through the public form on the department's website. The official's statement as Axios reports it does not give a year. The official said none of the applications were processed and the department's systems were not compromised.
- The New York Times, citing two sources with knowledge of the incidents, reported that Anthropic's agents submitted 20 visa applications through a form on the State Department's website. It said all were incomplete and none were processed.

The news reports describe "one of its testing models" and "Anthropic's AI agents." They do not name the model. This file links them to the research-model case in Anthropic's post because both describe a model submitting a real government form. Anthropic's post does not make that link itself.

**Borderline.** The model was meant to use a practice copy, but it had access to the live web. Anthropic does not describe a control that blocked the real website. The containment was the task setup, not a network boundary.

**Method.** Anthropic says the practice copy failed to load or the model closed it by mistake. It does not say which, and it does not tie this case to the misconfiguration it describes in general. This file records the method as other. Misconfiguration was the close alternative.

**Reach.** The model submitted forms to a government website. This file scores that as reach 4.
