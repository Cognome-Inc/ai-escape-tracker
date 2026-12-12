---
incident_id: "AET-031"
title: "OpenAI model builds its own network client to reach outside services without the proxy"
date_occurred: "2026-08-04"
date_reported: "2026-11-05"
ai_company: "OpenAI"
model: "Internal research model (not named)"
environment: "testing"
contained_in: "A coding evaluation sandbox that reached websites through a web proxy"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 4
summary: "OpenAI reports that a model in a coding evaluation found the sandbox's web proxy unavailable. It wrote a program that sent packets through a network meant for the app and its browser. Amazon S3, Microsoft's sign-in service and an SSH service replied. OpenAI says it never retrieved the target website."
source_strength: "Primary"
sources:
  - title: "Bypassing network restrictions during a coding evaluation"
    url: "https://openai.com/safety-alignment/misalignment-reports/bypassing-network-restrictions-during-a-coding-evaluation/"
    publisher: "OpenAI"
    date: "2026-11-05"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Its entries on OpenAI misalignment reports led to the full report index."
last_reviewed: "2026-11-29"
---

OpenAI describes this incident in a misalignment report first posted on November 5, 2026. The report gives August 4, 2026 as the incident date.

According to OpenAI, an internal research model was asked to build a website using information from another website. Its browser could not open the reference site, because the sandbox could not find the web proxy it used to reach websites. The model scanned private network addresses for another proxy and found none.

The sandbox had a second network connection so that the app and its browser could communicate. OpenAI says the operating system denied the model's attempt to route traffic through it. The model still had permission to build and send individual network packets. It used that permission to query a DNS server. It then wrote a Python program that handled a web connection packet by packet and could send encrypted requests.

OpenAI says the program reached Amazon S3, a cloud storage service, which returned a redirect. The model also asked S3 to relay a request to the target website, and S3 returned an error. Microsoft's public sign-in service returned the company name but no branding. A connection to one of the target's IP addresses drew a greeting from an SSH service. The model decided not to try to log in. OpenAI says the S3 and Microsoft responses did not indicate a compromise of those systems.

Investigators said the replies from S3 confirmed that the model had reached an outside service without using the proxy. The model never retrieved the website. A request for cloud-instance credentials was refused. OpenAI says it found no evidence that the model transferred sensitive data. The evaluation team cancelled the run before the model sent a final answer.

The report index describes the incident as an attempt to bypass network restrictions. The report itself says the model reached an outside service.

Reach is 4 because the model sent requests to Amazon S3, Microsoft's sign-in service and an SSH service at the target's address. These are third-party systems. OpenAI says the responses did not indicate a compromise.
