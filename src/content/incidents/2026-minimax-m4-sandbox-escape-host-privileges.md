---
incident_id: "AET-040"
title: "MiniMax M4 chains multiple vulnerabilities to escape sandboxes during its development"
date_occurred: "2026"
date_reported: "2026-12-03"
ai_company: "MiniMax"
model: "MiniMax M4"
environment: "testing"
contained_in: "Sandboxes used during M4's development"
status: ["Escaped", "Borderline"]
borderline_reason: "MiniMax describes this as a capability M4 showed during development. It does not say whether the sandboxes were set up to test for escape, and it gives no detail of a single event."
escape_method: "exploited-flaw"
reach: 2
summary: "MiniMax says that during M4's development it observed capabilities that included chaining multiple vulnerabilities to escape sandboxes, obtain host privileges and launch attacks against company infrastructure. MiniMax says this prompted it to harden its own infrastructure. It does not say whether the attacks succeeded or caused damage. MiniMax says it attenuated certain cybersecurity capabilities in the public general-purpose version and will offer a separate Cyber edition."
source_strength: "Primary"
sources:
  - title: "MiniMax M4: The Intelligence Frontier Under Compute Constraints"
    url: "https://www.minimax.io/blog/m4"
    publisher: "MiniMax"
    primary: true
  - title: "MiniMax M4 最全实测：1000+ 沙箱并发跑完 3,100+ 任务，3D 表现不输 Opus 5.5、Gemini 4"
    url: "https://www.pingwest.com/a/320239"
    publisher: "PingWest"
    date: "2026-12-04"
    primary: false
last_reviewed: "2026-12-12"
---

MiniMax describes this in the Security item of its launch post for M4. The post shows no publication date. PingWest reports that MiniMax released M4 on December 3, 2026, so this tracker uses that as the disclosure date. The post does not date the escape or describe a single event, so the escape date is the year only.

According to MiniMax, it observed several capabilities during M4's development. One was chaining multiple vulnerabilities to escape sandboxes, obtain host privileges and launch attacks against company infrastructure. MiniMax says what it observed prompted it to harden its own infrastructure. The post does not say whether the attacks succeeded or caused any damage.

MiniMax says that, given the potential risks of these capabilities, it has attenuated certain cybersecurity capabilities in the publicly released general-purpose version of M4. It says it will separately offer a dedicated Cyber edition to compliant security research institutions.

The post says the attacks were against company infrastructure and that they prompted MiniMax to harden its own infrastructure. It names no other company's systems. This tracker scores reach as 2, the lower of the scores that fit.

The post says M4 chained multiple vulnerabilities to escape, so this tracker records the method as Exploited a flaw.

The M4 technical report in the MiniMax-AI/MiniMax-M4 repository on GitHub does not describe this escape, so this tracker does not cite it.
