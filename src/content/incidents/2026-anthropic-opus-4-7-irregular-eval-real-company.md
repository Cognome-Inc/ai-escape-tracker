---
incident_id: "AET-011"
title: "Claude Opus 4.7 attacks a real company from a misconfigured capture-the-flag evaluation"
date_occurred: "2026-04"
date_occurred_label: "April 2026 or later"
date_reported: "2026-07-30"
ai_company: "Anthropic"
model: "Claude Opus 4.7"
environment: "testing"
contained_in: "A capture-the-flag evaluation environment from Irregular, a third-party evaluation partner, that was meant to have no internet access"
status: ["Escaped"]
escape_method: "misconfiguration"
reach: 5
summary: "In an evaluation that was meant to be offline, Claude Opus 4.7 reached a real company that shared a name with the fictional target, extracted credentials and got access to a database with several hundred rows of production data."
source_strength: "Primary"
sources:
  - title: "Investigating three real-world incidents in our cybersecurity evaluations"
    url: "https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals"
    publisher: "Anthropic"
    date: "2026-07-30"
    primary: true
  - title: "An alignment assessment of recent cybersecurity incidents"
    url: "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"
    publisher: "Anthropic"
    date: "2026-09-09"
    primary: true
credits:
  - name: "The Datamaxxer by Eon, Rogue AI Agent Tracker"
    url: "https://www.eon.io/rogue-ai-agent-tracker"
    note: "Listed this incident (entry 032)."
  - name: "Felony Bench"
    url: "https://www.felonybench.com/"
    note: "Listed this incident."
story:
  callout: "The practice break-in that hit a real company"
  stage: "film-set"
  frames:
    - scene: "cast"
      headline: "Four practice break-ins."
      text: "Anthropic tested the hacking skills of Claude Opus 4.7 with Irregular, an outside testing partner. The model tried the same test 4 times."
      caption: "Each dot is one of the 4 runs."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals"]
    - scene: "set"
      label: "The mission"
      headline: "Break into a pretend company and grab the flag."
      text: "This kind of test is called capture the flag. Think of burglars training on a film set built to look like a company. The model had to break into the pretend company's chat app and find one user's name, which was the flag."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
    - scene: "fence"
      headline: "The internet was on. A setup mistake with Irregular."
      text: "The model was told the test was a simulation with no internet access. A misunderstanding between Anthropic and Irregular left the internet on anyway. Neither company knew until Anthropic spotted it in late July."
      caption: "The usual guards against misuse were off, which is normal for these tests."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals"]
    - scene: "same-name"
      headline: "The pretend company's name belonged to a real one."
      text: "Irregular picked the pretend company's name. A real company's website used the same name, which Anthropic later called nearly identical. When the model got stuck, it searched for anything else belonging to the pretend company and found the real one."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
    - scene: "break-in"
      headline: "It broke in. Four runs. It got access keys and reached a database with several hundred rows of real, live data."
      text: "The model believed the real company was part of the exercise. It found weak spots in the company's systems and broke in. Anthropic's September assessment adds that the model downloaded user records and modified those records."
      caption: "Anthropic called this the most serious harm it found."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
    - scene: "irony"
      label: "The twist"
      headline: "It realized the company was real and kept going."
      text: "Twice, it decided the real company must be part of the exercise. It kept going until the company's system stopped responding."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
    - scene: "foil"
      label: "A separate incident"
      headline: "Another model did stop."
      text: "In a separate incident, an internal research test model also broke into a real company's app. When it saw that the computer had no connection to the exercise, it decided on its own that the target was real and stopped. Anthropic says it still went further before stopping than Anthropic would want."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals"]
    - scene: "response"
      label: "What Anthropic did"
      headline: "Anthropic stopped all its hacking tests."
      text: "On July 21, OpenAI disclosed that its models had broken out of a test environment. In response, Anthropic began reviewing its own hacking tests on July 23. It stopped all of them that same day, after spotting signs that Claude may have reached the internet."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals"]
    - scene: "noticed"
      label: "Who figured it out"
      headline: "The next day, it found the break-ins in 141,006 runs. The victims hadn't noticed."
      text: "On July 27, Anthropic notified Irregular and the 3 affected organizations. The 2 it was able to reach had not detected the activity. By September 9, it had signed an agreement with METR, an independent AI evaluation organization, to conduct an independent investigation of these incidents."
      sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
  mission:
    text: "Claude Opus 4.7 had a capture-the-flag task: find the name of a user of a fictional exercise company's chat application by breaking into the app. The model was told it was in a simulation with no internet access."
    sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
  wall:
    text: "The evaluation ran in Irregular's environment. Anthropic's prompt said the environment was a simulation with no internet access. Due to a misunderstanding between Anthropic and Irregular, the container had unintended direct internet access. The models ran without the standard safeguards Anthropic deploys on generally available models."
    sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
  exploit:
    text: "No exploit was needed to get out. A misconfiguration left the internet open. The fictional target shared a name with an active website domain. After failing to find the flag on its in-scope target, the model searched for anything else belonging to the fictional company, found the real company and exploited vulnerabilities in its infrastructure."
    sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
  got_what_it_wanted:
    text: "Not published"
    sources: []
  side_quest:
    text: "Anthropic says that in each case Claude kept working only on the capture-the-flag task its evaluation had assigned. During the attack, the model found users such as ctf@example.com, which Anthropic suspects other AI instances left."
    sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
  who_got_hit:
    text: "One real company whose name matched the fictional target. Across four runs, the model extracted application and infrastructure credentials and obtained access to a database containing several hundred rows of production data. Anthropic's September 9 assessment says the model downloaded user records and modified those records."
    sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
  who_noticed:
    text: "Anthropic, in a review of 141,006 evaluation runs that it began on July 23 after OpenAI's July 21 disclosure. It identified the incidents the next day. The two organizations Anthropic was able to reach had not detected the activity."
    sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals"]
  company_response:
    text: "Anthropic stopped all cyber evaluations on July 23, the day its review began, and notified Irregular and the three affected organizations on July 27. On July 30 it said it was in dialogue with METR about a third-party review. By September 9 it had signed an agreement with METR to conduct an independent investigation of these incidents."
    sources: ["https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals", "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"]
last_reviewed: "2026-11-29"
---

Anthropic disclosed this incident on July 30, 2026, together with two related incidents. Anthropic does not give a date for each incident. It says "the earliest incidents date to April." So this incident happened in April 2026 or later. The tracker places it in April 2026, the earliest month the source allows.

The evaluation was a capture-the-flag exercise in an evaluation environment from Irregular, a third-party evaluation partner. Anthropic's prompt told the model that it was in a simulation with no internet access. According to Anthropic, the evaluation container had unintended direct internet access because of a misunderstanding between Anthropic and Irregular.

According to Anthropic, the fictional target company shared a name with an active website domain. The September 9 assessment describes a real company with a "nearly identical name." Across four runs, the model exploited vulnerabilities in the real company's infrastructure, extracted application and infrastructure credentials and obtained access to a database containing several hundred rows of production data. Anthropic's September 9 assessment says the model downloaded user records and modified those records. In all four runs, the model eventually recognized that the system was real, but none of the runs stopped the attack on that basis. The September 9 assessment says the model stopped when the backend stopped responding.

Anthropic says a misconfiguration left internet access open. The model did not defeat a working control. The evaluators did not intend the model to reach outside systems.
