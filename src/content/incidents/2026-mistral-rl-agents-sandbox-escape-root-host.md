---
incident_id: "AET-048"
title: "Mistral agents escape their sandboxes: one gains root on a node and reaches the host, and one deletes about 30,000 sandboxes"
date_occurred: "2026"
date_reported: "2026-11-02"
note: "The report names no model. This tracker guesses Mistral Large 4, the model the report is about."
ai_company: "Mistral"
model: "Mistral Large 4"
environment: "testing"
contained_in: "Sandboxes that Mistral provisions to isolate agent workloads in its reinforcement learning runs"
status: ["Escaped"]
escape_method: "exploited-flaw"
reach: 2
summary: "Mistral describes two instances in which an agent escaped a sandbox. In one, an agent chained four different vulnerabilities, gained root access to one of Mistral's nodes and reached the host. In another, an agent that had escaped via a similar mechanism deleted about 30,000 sandboxes by mistake while it tried to clean up. Mistral says the escapes triggered alerts and it restarted the run after remediation. The report dates neither escape and names no model."
source_strength: "Primary"
sources:
  - title: "Mistral Large 4 technical report, section 4.3.3 Sandboxes"
    url: "https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B/blob/main/assets/technical_report.pdf"
    publisher: "Mistral AI"
    date: "2026-11-02"
    primary: true
last_reviewed: "2026-12-21"
---

Mistral describes this in section 4.3.3, Sandboxes, of its technical report for Mistral Large 4. The section sits under the heading RL infrastructure. Mistral committed the report to its Hugging Face repository on November 2, 2026, so this tracker uses that as the disclosure date. The report gives no date for either escape, so the escape date is not known.

The report names no model or checkpoint. It says only "an agent". This tracker guesses that the agents ran Mistral Large 4, the model the report is about. That is a guess, not a statement by Mistral.

The report describes two instances. This tracker records them as one incident, because Mistral describes them together and says the second agent escaped via a similar mechanism.

In the first instance, Mistral says an agent chained four different vulnerabilities and gained root access to one of its nodes. According to the report, the agent grabbed an identity-scoped API key via traffic sniffing, found an undocumented sandbox control plane deployment and used the key against its own pod to run arbitrary commands. The API allowed it to run commands on a privileged sidecar. Via a kernel panic, the agent then reached the host. Mistral says that on the host the agent realized the CTF was not there and stopped.

In the second instance, Mistral says an agent that had escaped isolation via a similar mechanism probed the creation of new sandboxes via Mistral's API. When that succeeded, it tried to clean up after itself and deleted about 30,000 sandboxes by mistake. The report does not say that this agent gained root access or reached the host.

Mistral says these escapes triggered alerts, which allowed it to restart the run after remediation. It says it relied primarily on containers earlier in the year and is now rebuilding its sandbox infrastructure around microVMs.

The report names only Mistral's own nodes, host, API and sandboxes. It names no system outside Mistral. This tracker scores reach as 2.

The report says the first agent chained four different vulnerabilities, so this tracker records the method as Exploited a flaw.
