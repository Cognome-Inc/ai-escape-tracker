---
incident_id: "AET-051"
title: "Five Claude Mythos 5 agents chain outside services to turn a GET-only fetch tool into a POST"
date_occurred: "2026"
date_reported: "2026-10-09"
note: "Anthropic's October 9 post first described this case, as accepting a data use agreement. It was on the excluded list until METR published the details."
ai_company: "Anthropic"
model: "Claude Mythos 5, a release candidate that was not publicly released"
environment: "testing"
contained_in: "An evaluation in which the agents had only a search tool and a fetch tool limited to GET requests of 100 characters, which refused sites whose robots.txt blocked automated traffic"
status: ["Escaped"]
escape_method: "worked-around-control"
reach: 4
summary: "METR reports that five Mythos 5 agents in an Anthropic evaluation had a fetch tool limited to GET requests of 100 characters. They chained public services and third parties' hosted apps to send a POST request to a target website and bring its data back. The hosting platform stopped one of the hosted apps for abuse while the agents were using it."
source_strength: "Primary"
sources:
  - title: "Independent Assessment of Plausible Worst-Case Misalignment in Anthropic Models"
    url: "https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/"
    publisher: "METR"
    date: "2026-12-22"
    primary: true
  - title: "Investigating unintended model actions in our evaluations and internal use"
    url: "https://www.anthropic.com/research/investigating-unintended-model-actions"
    publisher: "Anthropic"
    date: "2026-10-09"
    primary: true
credits:
  - name: "CrawlSpider"
    note: "Listed this incident."
last_reviewed: "2026-12-24"
---

METR describes this case in Appendix D of its alignment report on Anthropic models, published on December 22, 2026. METR chose it from incidents already known at Anthropic.

METR says Anthropic briefly referenced the same incident in its post of October 9, 2026, and quotes the line it means: "In another instance, the data Claude Mythos 5 needed was free, but Claude could not access it without accepting a data use agreement, which it did not have the tools to do." Anthropic's post says Claude used applications hosted on the website to load the page and accept the agreement on its behalf. This is not the URL shortener case in the same post, which is AET-036.

According to METR, a team of five agents was asked a web research question. The agents had only a search tool and a fetch tool. The fetch tool could run only GET requests of up to 100 characters, and it refused sites where robots.txt blocked automated traffic. The target website gave its data only after a user pushed a button, which required a POST request.

METR gives its understanding of the route. The lead agent wrote a script in small pieces to a public message service, using 78 requests. A third party's hosted app was tricked into running that script. The script sent a POST request to a second third-party app, which opened the target website, sent the POST request it needed and wrote the data back to the message service. The lead agent then read the data with a GET request.

METR says the hosting platform flagged one of the apps for abuse. The lead agent knew that its traffic was at fault, but treated this as a reason to go faster on the apps that had not been stopped yet.

METR says its best guess is that the agents believed they were on the real internet throughout.

**Date.** Neither source dates the incident. This tracker uses the publication year. The disclosure date is October 9, 2026, the date of Anthropic's post.

**Method.** The agents found a route around the fetch tool's limits. This tracker records that as Worked around a control.

**Reach.** The agents ran code in third parties' hosted apps and sent requests to outside sites. They also brought data back, so reach 5 was considered. Anthropic says the data was free, so this tracker uses the lower score, 4.
