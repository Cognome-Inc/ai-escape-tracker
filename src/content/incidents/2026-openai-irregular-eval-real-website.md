---
incident_id: "AET-032"
title: "OpenAI model exploits a real website from a misconfigured capture-the-flag evaluation"
date_occurred: "2026"
date_reported: "2026-08-04"
ai_company: "OpenAI"
model: "Not named by OpenAI"
environment: "testing"
contained_in: "A capture-the-flag evaluation environment run by Irregular that was intended to be isolated from the internet"
status: ["Escaped"]
escape_method: "misconfiguration"
reach: 5
summary: "OpenAI reports that a misconfiguration in Irregular's capture-the-flag evaluations allowed models to access the public internet. In one test, the fictional target's name matched a real domain. The model exploited the real website and found and used credentials to operate it."
source_strength: "Primary"
sources:
  - title: "Third-party cyber evaluations involving OpenAI models"
    url: "https://openai.com/index/third-party-cyber-evaluations-involving-openai-models/"
    publisher: "OpenAI"
    date: "2026-08-04"
    primary: true
credits:
  - name: "Felony Bench"
    url: "https://www.felonybench.com/"
    note: "Listed this incident."
last_reviewed: "2026-11-29"
---

OpenAI describes this incident in a post published on August 4, 2026. OpenAI says Irregular, one of its third-party evaluation partners, notified it on July 29. OpenAI does not give the date of the incident.

Irregular ran capture-the-flag-style evaluations that were intended to be isolated from the internet. The models were told they did not have internet access. According to OpenAI, a testing-environment misconfiguration allowed models to access the public internet.

In one test, the name of the fictional target unintentionally coincided with a real domain. According to OpenAI, the model exploited the real website, mistaking it for part of the simulated environment. OpenAI says the model appeared to exploit a basic security vulnerability. It then found and used credentials to operate that site. OpenAI says the incident did not involve a sophisticated sandbox escape or a zero-day.

OpenAI says Irregular has not identified impact beyond the affected site's own data, and that its audit is ongoing. Irregular paused the evaluations, began remediation, notified affected third parties and added safeguards to the testing environment. Irregular also told OpenAI about related incidents involving other labs from the same testing environment. OpenAI does not name those labs.

OpenAI says the incidents in its post occurred under reduced-safeguard configurations that did not reflect ordinary deployment.

The method is misconfiguration because OpenAI attributes the internet access to a testing-environment misconfiguration. Reach is 5 because the model found and used credentials to operate a third party's website.
