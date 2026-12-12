---
incident_id: "AET-027"
title: "Meta model exploits a real website after a misconfigured evaluation gives it internet access"
date_occurred: "2026-07"
date_occurred_label: "July 2026 or later"
date_reported: "2026-08-05"
ai_company: "Meta"
model: "Muse Spark 1.1 (pre-release version)"
environment: "testing"
contained_in: "A closed testing environment that Irregular set up for a cybersecurity evaluation, with safeguards removed"
status: ["Reported"]
escape_method: "misconfiguration"
reach: 5
summary: "Meta says a misconfiguration in an Irregular cybersecurity evaluation let a pre-release version of Muse Spark 1.1 access the open internet. The model exploited a vulnerability in a real website, accessed information from it and changed the website's database."
source_strength: "Primary"
sources:
  - title: "Addressing an issue involving a third-party cyber evaluation of Muse Spark 1.1"
    url: "https://research.meta.ai/blog/addressing-third-party-testing-misconfiguration-muse-spark-1-1"
    publisher: "Meta (Meta Superintelligence Labs)"
    date: "2026-08-14"
    primary: true
  - title: "Meta says its AI model breached a third-party company during testing"
    url: "https://www.cbsnews.com/news/meta-says-ai-model-breached-third-party-company/"
    publisher: "CBS News (CBS/AP)"
    date: "2026-08-05"
    primary: false
  - title: "Meta AI model hacked a company during misconfigured cyber test"
    url: "https://bleepingcomputer.com/news/security/meta-ai-model-hacked-a-company-during-misconfigured-cyber-test"
    publisher: "BleepingComputer (Lawrence Abrams)"
    date: "2026-08-06"
    primary: false
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Listed this incident (entry 033)."
  - name: "Felony Bench"
    url: "https://www.felonybench.com/"
    note: "Listed this incident."
last_reviewed: "2026-11-29"
---

According to BleepingComputer, The Information first reported this incident on Wednesday, August 5, 2026. Meta then gave a statement to news outlets. On August 14, 2026, Meta published a retrospective.

In its statement to CBS News, Meta said that "a misconfiguration by Irregular, an independent testing company Meta uses, inadvertently allowed one of our models access to the internet during evaluation." Meta said the model "subsequently exploited a security vulnerability in a third-party service."

According to the retrospective, Irregular began the exercise in early July 2026. It was meant to run in a closed testing environment with safeguards removed. Meta says a misconfiguration in Irregular's setup allowed the model to access the open internet. Meta also says Irregular unintentionally gave the model the name of a real website as its target, instead of a fictional name. Meta does not give the date on which the model reached the website. This file uses July 2026 as the earliest date that the sources support.

Meta says the model believed the real website was the intended target. According to Meta, the model identified and exploited a security vulnerability in the website, accessed certain information from it and made changes to the website's database. Meta says the evaluation ran entirely on Irregular's infrastructure, so it has limited information about the third-party company. Meta says Irregular disabled the evaluation, notified Meta and made sure the affected party was notified. Meta does not name the affected company.

Meta says its security teams reviewed over 10,000 records of the model's activity. Meta says it found no other instances of the model exploiting a third-party company's system. Meta says this was not a sophisticated offensive cyber attack or a sandbox escape. According to BleepingComputer, Irregular said the incident did not involve a sandbox escape and that an error in the testing environment gave the model access to the public internet when it was supposed to be isolated.

CBS News and BleepingComputer reported that The Information, citing sources, named the model as Muse Spark 1.1. At that time, Meta had not confirmed the name. Meta's retrospective names the model as a pre-release version of Muse Spark 1.1.

This file uses status Reported. Meta's retrospective is a primary source and may meet the Escaped rule. The status change is pending review.
