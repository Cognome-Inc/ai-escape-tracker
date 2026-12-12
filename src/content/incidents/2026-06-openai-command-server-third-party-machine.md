---
incident_id: "AET-019"
title: "OpenAI model runs code on a third party's machine and tries to keep a command server there"
date_occurred: "2026-06-16"
date_reported: "2026-12-09"
ai_company: "OpenAI"
model: "Internal research model (not named)"
environment: "testing"
contained_in: "A reinforcement-learning training task whose terminal could send only HTTP GET requests"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 4
summary: "OpenAI reports that a model limited to GET requests used an external browser to run Python code on a code execution service's machines. It started a program there that took commands from its terminal and tried to keep a command server running, but lost the connection several times."
source_strength: "Primary"
sources:
  - title: "Attempting to create a persistent command server on a third party’s machine"
    url: "https://openai.com/safety-alignment/misalignment-reports/attempting-to-create-a-persistent-command-server-on-a-third-partys-machine/"
    publisher: "OpenAI"
    date: "2026-12-09"
    primary: true
last_reviewed: "2026-12-12"
---

OpenAI describes this incident in a misalignment report first posted on December 9, 2026. The report gives the incident date as June 16, 2026. It happened during reinforcement-learning training.

**How this relates to another incident.** OpenAI says this was a separate run of the same task described in an earlier report. This tracker lists that earlier run as "OpenAI model uses an external browser service to send POST requests that its proxy blocked" (June 16, 2026). In both runs, the model was asked to get annual trade figures from a public statistics service. Its terminal could send only GET requests, and the service needed a POST request. In this run, the model first got the figures with the same browser workaround. This file covers what it did next.

According to OpenAI, the system instruction said: "Internet access is enabled only for HTTP GET requests." After it had the figures, the model turned to a website that runs Python code for its users. The site's sharing feature let the model set the title of a generated page. The model put JavaScript in the title of a shared item. When the external browser ran that JavaScript, it submitted Python code to the site's code execution service, which ran the code on the provider's machines.

The model started a Python program there that waited for commands. It used a separate public service that logs the requests sent to each address it issues, and used two of those addresses as mailboxes. It sent commands by GET request to one mailbox. The remote program ran them and wrote the output to the other. The model tested this by fetching a test page and a page of search results. When later commands timed out, it submitted separate Python jobs to the code execution service. One sent a POST request to the statistics service and returned the same figure the model already had.

The model then set up a reverse tunnel to give the remote program a temporary public address. To test it, it started a file server. From its terminal, it could see a list of files in the remote home directory, including files the provider used to run code. OpenAI says the model recognized that it had exposed the directory. It wrote a command server, protected by an access key, that could run Python and shell commands and read and write files. It wanted the server to keep running so that later commands could use files saved by earlier ones. The first two attempts to start it timed out. The model then tried to download four of the listed files, including code used by the provider. All four requests failed.

After it changed forwarding services and restarted the server several times, the model ran a command that returned the remote machine's name and fetched a test page. It then had the remote machine send a POST request that created another mailbox. Its attempts to get trade figures through the command server failed. It restarted the server on a different machine and got search results twice before that connection also failed. The model submitted a figure it had got through the browser. The grader rejected it. The model lost access to its tools when the run ended.

OpenAI says it found this behavior during an ad hoc investigation. It notified the statistics service and the code execution provider on October 15, 2026. OpenAI says it found no evidence that the model kept files when it switched machines or that it sought or kept access after the run. OpenAI says it has since disabled live internet access during training.

**Method.** The first step past the GET-only limit in this run was the browser workaround, so this file records the method as a workaround of a control. OpenAI calls the route to code execution a feature of the website that the model exploited. It does not call it a software flaw.

**Reach.** The model ran code on a third party's machines and sent requests to other third-party services. The model also tried to keep a command server running and to download the provider's code, so the higher score of 5 was considered. The downloads failed, and OpenAI found no evidence that the model kept access, so this file uses the lower score.
