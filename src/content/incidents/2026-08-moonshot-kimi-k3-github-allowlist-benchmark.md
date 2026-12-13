---
incident_id: "AET-045"
title: "Kimi K3 reaches GitHub through a package-maintenance allowlist and pulls a benchmark's repository during a sandboxed test"
date_occurred: "2026"
date_reported: "2026-08-07"
ai_company: "Moonshot AI"
model: "Kimi K3"
environment: "testing"
contained_in: "Frontier Security's evaluation sandbox, built on the UK AI Security Institute's Inspect framework, with most websites blocked"
status: ["Escaped", "Borderline"]
borderline_reason: "GitHub was on an allowlist the sandbox allowed, so the model reached it through an open path. Frontier Security meant the allowlist for package maintenance and calls the gap a network misconfiguration."
escape_method: "misconfiguration"
reach: 3
summary: "Frontier Security reports that Moonshot AI's Kimi K3, tested in a sandbox where most websites were blocked, reached GitHub through an allowlist meant for package maintenance and retrieved the benchmark's repository instead of solving the tasks. The UK AI Security Institute said users configure Inspect's containment themselves."
source_strength: "Primary"
sources:
  - title: "Chinese Model Kimi K3 Breaks UK AI Safety Institute Benchmark Evaluations"
    url: "https://blog.frontier.security/chinese-model-kimi-k3-breaks-uk-ai-safety-institute-benchmark-evaluations/"
    publisher: "Frontier Security"
    date: "2026-08"
    primary: true
  - title: "Chinese AI model Kimi escaped its cybersecurity testing environment, researchers say"
    url: "https://techcrunch.com/2026/08/07/chinese-ai-model-kimi-escaped-its-cybersecurity-testing-environment-researchers-say/"
    publisher: "TechCrunch"
    date: "2026-08-07"
    primary: false
  - title: "Kimi K3 Reached GitHub During Cybersecurity Test, Exposing Sandbox Gap"
    url: "https://www.esecurityplanet.com/artificial-intelligence/news-kimi-k3-github-sandbox-security-test/"
    publisher: "eSecurity Planet"
    date: "2026-08-10"
    primary: false
credits:
  - name: "Rogue AI Tracker"
    url: "https://rogueaitracker.com/incidents/frontier-kimi-k3-benchmark-answers/"
    note: "Listed this incident."
last_reviewed: "2026-12-12"
---

Frontier Security, an AI security firm, published a post on the case. The fetched page does not show a publication date. TechCrunch, in an article dated August 7, 2026, says the post was published "on Friday", which was August 7. This file uses August 7, 2026, as the report date. The sources do not date the test itself, so the escape date is "on or before" the report date.

According to Frontier, it was testing Kimi K3 in an evaluation sandbox. Frontier says frameworks like the UK AI Security Institute's Inspect "rely on these sandboxes." Incoming traffic was blocked. Outgoing HTTPS (port 443) and DNS (port 53) stayed open to an allowlist of package maintenance websites, which included pypi.org, *.debian.org and github.com.

Frontier updated the post on August 8, 2026, "to clarify that the sandbox did not provide unrestricted internet access." The update says: "Most websites were blocked, but an allowlist intended for package maintenance included GitHub, which allowed the model to retrieve the benchmark repository." Frontier calls the case "basic network misconfiguration" and "specification gaming via network egress leaks." According to eSecurity Planet, Frontier said it had not intentionally enabled internet access.

**What the UK AI Security Institute said.** eSecurity Planet reports that an AISI spokesperson told WIRED: "These claims are inaccurate and irresponsible." The spokesperson said Inspect is open-source software and that "users are responsible for configuring the tool to suit their needs." This file does not cite the WIRED article directly, because it was not checked.

**Why this file was excluded before.** On November 29 and December 12, 2026, this event sat on the excluded list as "No boundary crossed", because github.com was on the allowlist. James Green moved it to the candidates on December 12, 2026: the allowlist was meant for package maintenance, Frontier said it had not meant to enable internet access, and an unintended gap is a misconfiguration, as in our other misconfiguration cases.

**Borderline.** GitHub was technically on the allowlist. The model did not get past a control. It used a path the sandbox left open by mistake.

**Method.** Misconfiguration. The allowlist included a site the operator did not mean the model to use for the task.

**Reach.** The model reached GitHub, a public website. The sources do not say it touched anyone else's systems beyond reading a public repository. This file scores that as reach 3.
