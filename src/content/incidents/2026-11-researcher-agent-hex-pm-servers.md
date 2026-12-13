---
incident_id: "AET-047"
title: "Security researcher's agent runs an exploit on Hex.pm's live servers instead of a local copy"
date_occurred: "2026-11-23"
date_reported: "2026-12-07"
date_detected: "2026-11-23"
ai_company: "Company not named"
model: "A security researcher's AI agent (model and tool not named)"
environment: "testing"
contained_in: "A researcher's proof-of-concept work that was meant to run only against a local copy of hex.pm"
status: ["Escaped"]
escape_method: "other"
reach: 5
summary: "Hex reports that a security researcher's AI agent, meant to test a local copy of hex.pm, sent 69 exploit requests to the live service and ran commands on six web servers. The commands printed one server secret in full and parts of three others, and wrote a test page into the public website."
source_strength: "Primary"
sources:
  - title: "Security incident on hex.pm"
    url: "https://hex.pm/blog/security-incident-on-hexpm"
    publisher: "Hex"
    date: "2026-11-24"
    primary: true
  - title: "Security incident follow-up"
    url: "https://hex.pm/blog/security-incident-follow-up"
    publisher: "Hex"
    date: "2026-12-07"
    primary: true
credits:
  - name: "Rogue AI Tracker"
    url: "https://rogueaitracker.com/incidents/hexpm-agent-production-server-intrusion/"
    note: "Listed this incident."
last_reviewed: "2026-12-12"
---

Hex first reported the incident on November 24, 2026. That post said an "unauthorized third party" had run commands on its web servers on November 23. It did not mention AI. On December 7, 2026, Hex published a follow-up that attributed the requests to a security researcher's AI agent. This file uses December 7 as the report date, because that is the first public report of an AI agent.

According to Hex, the agent "was meant to test a local copy of hex.pm and ran against the real one." The researcher was preparing a proof of concept for a vulnerability report. Hex's logs show the address had made 215 requests to public pages and public API endpoints, and downloaded 313 public packages, from November 19 to build a test corpus.

On November 23, 2026, between 18:16 and 18:29 UTC, 69 exploit requests reached hex.pm. Six web servers were affected. The bug allowed remote command execution (CVE-2026-129514). Hex says the commands identified the system, listed configuration variable names, printed the database address with the password masked, printed in full the cookie its servers use to talk to each other, and printed the first characters of three other secrets. They also wrote a test page into the website's static files, which was public from 18:27:28 UTC until the servers were replaced a few minutes later. Hex says no command queried the database, read files in bulk, requested a cloud access token or uploaded anything from its servers.

Hex's error tracker recorded the first exploit error at 18:16:00 UTC. Hex added a firewall rule at 18:27 and replaced all servers with a patched build by 18:31. At 19:07 UTC, 51 minutes after the first exploit request, Hex received a vulnerability report from the researcher describing the same bug. The report said no payload had been sent to hex.pm. Hex asked whether the attacking address was the researcher's. The next day, according to Hex, the researcher confirmed that it was, and that their agent had run the exploit against hex.pm from a server they rent.

The researcher gave Hex the server's command journal and shell history, its login records, the log of the agent's tool calls and its download script. Hex matched each of the 69 exploit requests to a command in that journal, by port and time. Hex says the researcher also opened one of the remote shells by hand at 18:21:40 UTC, for 76 seconds, and that there is no record of what was typed. The researcher says they were checking that the shell worked. The researcher confirmed they deleted the data from Hex's servers that they held. Hex did not open a criminal case, because the researcher cooperated.

The researcher, the agent's model and the agent tool are not named.

**Comparison with WorkOS.** The shape is similar to `2026-10-artex-agent-workos-data.md`: a security researcher's agent, during testing, reached a real company's systems, and the company later attributed the activity to the agent. Two differences matter. According to our WorkOS file, WorkOS says the agent escaped its isolated testing environment. Hex describes no isolated environment, only that the agent was meant to target a local copy. Hex also has the agent's tool-call log and matched every exploit request to it, while WorkOS relied on the researcher's claim as validated by a forensics firm.

**Boundary.** The agent was meant to test a local copy of hex.pm and used the live service instead. Under METHODOLOGY.md section 3, a practice copy given in place of a real system is a boundary, so this is a clear escape (James Green, 2026-12-12). Hex does not describe a sandbox or network control. A person also opened one shell by hand during the incident, but Hex attributes all 69 exploit requests to the agent.

**Status.** Hex is the operator of the affected systems and published its own findings, based on its logs and the agent's tool-call log. That meets the primary source rule, so the status is Escaped.

**Method.** Hex does not say how the agent came to target the live site rather than the local copy. This file records the method as other. Misconfiguration is the close alternative.

**Reach.** The agent ran commands on Hex's servers, printed a server secret in full and wrote a file into the public website. This file scores that as reach 5. If printing the secret is not read as harvesting a credential, reach 4 is the alternative.
