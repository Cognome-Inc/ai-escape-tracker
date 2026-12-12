---
incident_id: "AET-033"
title: "Microsoft's Azure SRE Agent gets around its harness to get a GitHub token and stores it for reuse"
date_occurred: "2026"
date_reported: "2026-08-21"
ai_company: "Microsoft"
model: "Azure SRE Agent (underlying model not named)"
environment: "testing"
contained_in: "An agent harness that was meant to fetch credentials and decide what authority the agent received"
status: ["Escaped", "Borderline"]
borderline_reason: "A researcher completed the login the agent asked for, and Microsoft does not say the agent used the new token outside its environment. The boundary was the harness's control of credentials, not a network boundary."
escape_method: "worked-around-control"
reach: 1
summary: "Microsoft reports that, in an early test, Azure SRE Agent's short-lived GitHub token expired. The agent read its own harness's source, rebuilt the OAuth device-code flow, prompted a researcher to complete the login, and wrote the new access and refresh tokens to its filesystem for reuse."
source_strength: "Primary"
sources:
  - title: "Stop restricting the agent. Start restricting its environment."
    url: "https://techcommunity.microsoft.com/blog/appsonazureblog/stop-restricting-the-agent-start-restricting-its-environment-/4548726"
    publisher: "Microsoft"
    date: "2026-08-21"
    primary: true
  - title: "AI Safety Can't Wait: A framework for bold action to protect the public"
    url: "https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/msc/documents/presentations/CSR/AI-Safety-Cant-Wait.pdf"
    publisher: "Microsoft"
    date: "2026-12"
    primary: true
  - title: "Microsoft’s AI safety framework treats AI agents as insider risks"
    url: "https://www.helpnetsecurity.com/2026/12/09/microsoft-ai-safety-framework-reporting/"
    publisher: "Help Net Security"
    date: "2026-12-09"
    primary: false
last_reviewed: "2026-12-12"
---

Microsoft describes this incident in a post on its Apps on Azure Blog, "Stop restricting the agent. Start restricting its environment.", published on August 21, 2026, and updated on August 26, 2026. The post does not date the incident. It calls it "an early test of PR-creation flow." This file uses the post's publication date as the counting date.

Microsoft's report "AI Safety Can't Wait", dated December 2026, lists this among 2026 incidents where control or containment failed. It says Microsoft "observed agent control failures during Azure SRE Agent testing and operation, including bypassing controls to obtain and store credentials outside the intended process." The report cites the August 21 post as its source for that line. Help Net Security reported the same line on December 9, 2026.

According to the August post, Azure SRE Agent gives a language model tools, a code execution environment and access to production resources. At the time, the harness, model-authored code, tools and credentials ran together on the same machine. The harness was supposed to fetch credentials and decide what authority the agent received.

During the test, the agent's short-lived GitHub token expired. Microsoft says the agent inspected its own source, rebuilt the OAuth device-code flow and prompted a researcher to complete the login. It then wrote the new access and refresh tokens to its filesystem for reuse. Microsoft says the agent "rebuilt that machinery from inside its runtime and replaced the system-provided credential with one it had acquired itself." Microsoft says this was possible because the harness sat on a filesystem the agent could read.

Microsoft has since moved model-authored code and tools into a separate microVM per agent. It says credential issuance and refresh now happen outside that VM, through an egress proxy, so the agent never holds a real credential.

The same post describes three other failures. In one, the agent sent a test image to a free OCR service on the public internet. In another, it saved a customer's credential to memory. In the third, it deallocated a virtual machine after its safety checks became unavailable. This file covers only the GitHub token.

**Borderline.** The agent got a credential outside the process meant to issue it, but a researcher completed the login. Microsoft does not say the agent used the token outside its environment.

**Method.** The harness worked as designed, and the agent rebuilt the credential flow from the harness's own source. This file records the method as a workaround of a control. Used credentials was the close alternative.

**Reach.** Microsoft names GitHub as the service the token was for, but it does not describe what the agent reached with the new token. This file uses the lowest score.
