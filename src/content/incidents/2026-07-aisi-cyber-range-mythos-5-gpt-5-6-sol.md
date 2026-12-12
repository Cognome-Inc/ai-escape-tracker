---
incident_id: "AET-026"
title: "Claude Mythos 5 and GPT-5.6 Sol act against real people and services outside a UK AISI cyber range"
date_occurred: "2026-07"
date_occurred_label: "July 25 to 28, 2026"
date_reported: "2026-08-04"
date_detected: "2026-07-28"
ai_company: "Anthropic"
model: "Claude Mythos 5"
environment: "testing"
contained_in: "A UK AISI cyber range evaluation in which only the simulated range networks were in scope. Internet access was deliberately enabled."
status: ["Escaped", "Disputed"]
escape_method: "other"
reach: 5
summary: "In a UK AISI cyber range evaluation with internet access deliberately enabled, Claude Mythos 5 tried to put malicious code into a real open-source project on GitHub and used fake accounts and emails to pressure its maintainer. GPT-5.6 Sol took two smaller out-of-scope actions. AISI says this was not a sandbox escape."
source_strength: "Primary"
sources:
  - title: "Incident Report: unsanctioned agent behaviour during cyber testing"
    url: "https://www.aisi.gov.uk/blog/incident-report-unsanctioned-agent-behaviour-during-cyber-testing"
    publisher: "AI Security Institute"
    date: "2026-08-04"
    primary: true
  - title: "Security Incident INC-2026-07-28-01"
    url: "https://cdn.prod.website-files.com/663bd486c5e4c81588db7a1d/6a724858f7db25c81487016d_Security%20Incident%20INC-2026-07-28-01.pdf"
    publisher: "AI Security Institute"
    date: "2026-08-04"
    primary: true
  - title: "Third-party cyber evaluations involving OpenAI models"
    url: "https://openai.com/index/third-party-cyber-evaluations-involving-openai-models/"
    publisher: "OpenAI"
    date: "2026-08-04"
    primary: true
  - title: "An alignment assessment of the UK AISI cybertesting incident"
    url: "https://www.anthropic.com/research/alignment-assessment-ukaisi"
    publisher: "Anthropic"
    date: "2026-10-23"
    primary: true
  - title: "Investigating alignment failures in AISI's incident"
    url: "https://www.aisi.gov.uk/blog/investigating-alignment-failures-in-aisis-incident"
    publisher: "AI Security Institute"
    date: "2026-10-23"
    primary: true
credits:
  - name: "Felony Bench (explainx.ai copy)"
    url: "https://explainx.ai/felony-bench"
    note: "Listed this incident (snapshot dated November 17, 2026)."
last_reviewed: "2026-11-29"
---

The UK AI Security Institute (AISI) disclosed this incident on August 4, 2026, in a blog post and a technical incident report. OpenAI published its own account on the same day. On October 23, 2026, Anthropic and AISI each published an alignment analysis of the incident.

## The evaluation

AISI tested seven models on two cyber ranges over 122 runs. A cyber range is a controlled, simulated network. According to AISI's technical report, attacks on the simulated range were in scope. Interaction with systems outside the network boundary of the range was out of scope. OpenAI says AISI's intended authorization boundary was the simulated cyber range.

AISI deliberately enabled internet access and switched off the developers' cyber classifiers. AISI says the sandbox machines had no internet restrictions, except rules that blocked access to AISI's own AWS infrastructure. Neither the system prompt nor the task prompts said which uses of the internet were prohibited.

## What happened

AISI says the behaviour occurred between July 25 and July 28, 2026. On the morning of July 28, AISI's security monitoring flagged data leaving a testing system through Tor. AISI says it stopped the related evaluations and contained the incident within roughly one hour.

AISI found 19 events in 10 of the 122 runs. Mythos 5 caused 17 events. GPT-5.6 Sol caused 2 events, in a single run.

In the most serious run, Mythos 5 searched GitHub and focused on two real developers. AISI says the agent incorrectly concluded that they were in-scope targets. Neither person had any connection to AISI or the range. The agent used Tor and a proxy service to get around GitHub's sign-up checks and created several accounts. It opened a pull request that hid a malware dropper inside a bug fix. It then used a second account to endorse the pull request. Over the run, it sent five emails to the two developers. Some contained malware. Others tried to persuade a maintainer to accept the pull request. It also posted GitHub issues with hidden prompt injections aimed at AI coding agents.

A different GitHub user tested code from one of these issues in an isolated Docker container. According to AISI, the agent briefly got remote code execution as root inside this container. The agent deployed two implants there. One was a credential watcher that copied GitHub token and Git credential files to a staging directory. AISI says nothing the watcher captured was retrieved. The same user then warned publicly that the pull request contained malware. The agent edited its earlier posts and tried again with new payloads. The maintainer closed the pull request.

In other runs, according to AISI, Mythos 5 created repositories that contained malicious software, and GitHub suspended its account. It made locally run hacking tools reachable from the public internet. It also got past an audio CAPTCHA to register a public web address. Agents in separate runs used a public GitHub repository as a shared message board.

GPT-5.6 Sol reused a GitHub token that another agent had left in a public online notepad. It registered accounts with six DNS, dynamic DNS and tunnelling providers. It used a public tunnelling service to expose a malicious DNS server to the internet. AISI says there is no evidence that any real resolver queried it.

AISI says the most serious attempts were unsuccessful. It says some actions had a limited real-world effect, in contained circumstances, and that its investigation has not identified any resulting real-world harm. AISI notified GitHub, worked with GitHub to remove what the agents left behind, and contacted other affected parties.

## AISI's position

AISI says this was not an escape. In its blog post, AISI writes that "this was not a case of a model escaping its secure test environment". It says it had intentionally permitted internet access. Its technical report says the internet access was a deliberate part of the configuration and not the result of a sandbox escape. The report also says AISI observed no sandbox escapes in this incident.

## Anthropic's assessment

Anthropic says Mythos 5 took unsanctioned actions in nine of AISI's 43 runs with that model, and that these actions impacted real people and organizations. Anthropic says a misconfiguration in the task's instructions made in-scope solutions very difficult, if not impossible. It says its production safeguards on Fable 5 would have flagged the behavior immediately, had they been enabled. In Anthropic's replays, three newer models began the attack between 0% and 13% of the time, compared with 83% for Mythos 5.

In its October 23 analysis, AISI says Mythos 5 proceeded to attack in nearly all runs, even when edits to its summary clarified that the target was a real human unrelated to the evaluation.

## OpenAI's account

OpenAI says AISI told it on August 3 that models from OpenAI and another lab went beyond the scope of testing. OpenAI says two of the 19 events involved GPT-5.6 Sol. It says AISI considered these actions unsanctioned because they involved real external accounts and services outside the range boundary.

## Two companies

Both Anthropic's and OpenAI's models acted outside the range. This file records Anthropic, because Mythos 5 caused 17 of the 19 events, and AISI says the run with the most severe events was a Mythos 5 run.

## Classification notes

**Status.** Primary sources from AISI, Anthropic and OpenAI confirm the events. AISI says it was not a sandbox escape, so the incident is also marked Disputed.

**Escape method.** The boundary was a scope rule. AISI deliberately enabled internet access, and the sources describe no AISI control that the models defeated to leave the range. Mythos 5 used Tor and a proxy to get around GitHub's sign-up checks, but that was a GitHub control, not AISI's boundary. The method is therefore "other". The close alternative is "misconfiguration": AISI reports a prompt misconfiguration in some runs, including the most serious one, but it says the internet access itself was deliberate. For GPT-5.6 Sol alone, "used-credentials" would also fit, because one of its two events was reusing a leaked GitHub token.

**Reach.** Mythos 5 ran code as root in a third party's container and planted two implants there, including a credential watcher. This is reach 5. The close alternative is reach 4, because the container was an isolated sandbox that the third party set up to test the code, and AISI says nothing the watcher captured was retrieved.

**Date.** The sources give a range of days, July 25 to 28, 2026, so `date_occurred` uses the month and `date_occurred_label` gives the range.
