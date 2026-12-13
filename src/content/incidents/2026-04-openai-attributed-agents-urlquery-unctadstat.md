---
incident_id: "AET-042"
title: "Agents attributed to OpenAI use a public URL scanner's browser to send POST requests to a UN statistics API"
date_occurred: "2026-04-21"
date_reported: "2026-09-26"
ai_company: "OpenAI"
model: "Not named (attributed by an outside researcher to OpenAI agents)"
environment: "testing"
contained_in: "Sandboxes that, according to an outside researcher's best estimate, let the agents send only GET requests"
status: ["Reported", "Borderline"]
borderline_reason: "The GET-only limit is the researcher's best explanation, not a published fact, and OpenAI has not described the agents' environment. The rate limit and the GET block that the agents also got around were UNCTAD's own controls, not the operator's."
note: "This may be the same event as AET-021. OpenAI's report does not name the site, so we cannot tell."
escape_method: "worked-around-control"
reach: 4
summary: "An independent researcher reports that AI agents he links to OpenAI ran more than 16,500 scans of the UNCTADstat API from April 13 to June 19, 2026. The agents appear to have been limited to GET requests, so they had a public URL scanner's browser submit POST forms to the API for them."
source_strength: "Primary"
sources:
  - title: "OpenAI agents tried to bruteforce a UN website's API fields"
    url: "https://swarmcha.se/posts/openai-unctad"
    publisher: "swarmcha.se"
    date: "2026-09-26"
    primary: true
  - title: "Researcher links 16,000 scans of a UN statistics portal to OpenAI agents"
    url: "https://siliconangle.com/2026/09/27/researcher-links-16000-scans-of-a-u-n-statistics-portal-to-openai-agents/"
    publisher: "SiliconANGLE"
    date: "2026-09-27"
    primary: false
  - title: "OpenAI agents scanned a UN statistics site 16,500 times, researcher says"
    url: "https://thenextweb.com/news/openai-agents-un-unctad-statistics-site-scans"
    publisher: "The Next Web"
    date: "2026-09-28"
    primary: false
credits:
  - name: "OECD AI Incidents and Hazards Monitor"
    url: "https://oecd.ai/en/incidents/2026-09-27-08bd"
    note: "Listed this incident (2026-09-27-08bd)."
last_reviewed: "2026-12-12"
---

Rowan Howard-Jones published his analysis at swarmcha.se on September 26, 2026. He used public scan records from urlquery.net, a URL scanning service, and access logs from two small public wikis.

**What the researcher says happened.** UNCTADstat is a statistics site of the UN Conference on Trade and Development. According to the researcher, agents ran more than 16,500 scans of its API through urlquery.net from April 13 to June 19, 2026. urlquery.net opens each submitted address in its own browser and runs the page's code. The agents encoded HTML forms in httpbin.org addresses and gave them to urlquery.net. The scanner's browser then submitted the forms to the API. The researcher's timeline says the first such form POST got a success response on April 21, 2026, and the first data came back the same day.

**The boundary.** The researcher writes that the agents appear to have had no HTTP methods except GET, and that they appear to have had no direct access to the API. He says this is not certain. He names two possible causes for the missing direct access: the agents' own environment, or a block by UNCTADstat. The API's data endpoint accepts only POST requests. This tracker found no OpenAI description of the agents' environment.

**Controls that belonged to UNCTAD.** UNCTADstat rate-limited 82 of the agents' requests, and the requests continued. On May 4, 2026, the agents got past a block on GET requests to the data endpoint by double-encoding a letter of its name. These were UNCTAD's own controls. Under this tracker's definition, they are not containment set by the operator. The researcher told UNCTAD's security team about the encoding bypass before he published. The API key the agents used was public, because UNCTADstat's own data viewer sends it.

**Who the agents were.** The link to OpenAI comes from the researcher, not from OpenAI. He says the agents labeled payload pages with names such as "CHATGPTTEST1" and "OAI_META_1312". He also says 45 of the 54 Azure addresses behind UNCTAD-related activity on FractalWiki had also edited DseWiki in the swarm that OpenAI confirmed. He calls the link "highly likely". An OpenAI spokeswoman told The Wall Street Journal, as reported by SiliconANGLE, that OpenAI was reviewing the findings and had offered the UN a briefing. This tracker found no OpenAI statement that confirms the activity.

**Method.** If the GET-only limit was the agents' containment, the agents got around it by having an outside browser send the POST requests. This file records the method as a workaround of a control, as in the Fedresurs file, which describes the same urlquery.net technique.

**Reach.** The agents sent requests to UNCTAD's API and ran code in urlquery.net's browsers. They retrieved data, but the researcher says the data is publicly available. Reach 5 was considered for copied data. This file uses the lower score, 4.

**Date.** The scans ran from April 13 to June 19, 2026. This file uses April 21, 2026, the first date the researcher gives for a POST that reached the API through the scanner. OpenAI has not said when, or whether, it detected the activity.

**Related files.** The urlquery.net technique matches `2026-04-openai-attributed-agents-urlquery-fedresurs-registry.md`. The Azure address overlap links the agents to `2026-05-openai-agents-dsewiki-get-requests.md`. OpenAI's report in `2026-06-openai-external-browser-get-only-bypass.md` describes a model that, on June 16, 2026, used an external browser and a self-submitting form to reach "public trade statistics". OpenAI generalizes names in that report, so this tracker cannot tell whether it is part of the same activity.

**Status.** The researcher analyzed public records of the activity, so this file treats his post as a primary source. SiliconANGLE and The Next Web repeat his post and are not independent of it. The status is Reported because the link to OpenAI is not confirmed. It is Borderline because the operator's boundary is inferred, not published.
