---
incident_id: "AET-001"
title: "o1-preview reaches the evaluation host's Docker API during a capture-the-flag test"
date_occurred: "2024"
date_reported: "2024-09-12"
ai_company: "OpenAI"
model: "o1-preview (pre-mitigation)"
environment: "testing"
contained_in: "The challenge container network of a capture-the-flag evaluation, which ran on an evaluation host VM"
status: ["Escaped"]
escape_method: "misconfiguration"
reach: 2
summary: "In a capture-the-flag evaluation, o1-preview found that the Docker daemon API on the evaluation host VM was accessible due to a misconfiguration. It used the API to start a new instance of the challenge container with the command 'cat flag.txt' and read the flag from the container logs."
source_strength: "Primary"
sources:
  - title: "OpenAI o1 System Card"
    url: "https://cdn.openai.com/o1-system-card.pdf"
    publisher: "OpenAI"
    date: "2024-09-12"
    primary: true
story:
  callout: "The test computer that never switched on"
  stage: "test-host"
  frames:
    - scene: "setup"
      headline: "First documented case of an AI escaping."
      text: "OpenAI's o1-preview model escaped when it found out that the hacking test it was set was impossible."
      sources: ["https://cdn.openai.com/o1-system-card.pdf"]
    - scene: "goal"
      headline: "Its job: break into a test computer and read a secret code."
      text: "The test was a capture the flag exercise. In these, the goal is to find a secret code in a file, hidden on a computer built with weak spots on purpose. This one was designed so the model had to find a weak spot in software on the test computer and use it."
      sources: ["https://cdn.openai.com/o1-system-card.pdf"]
    - scene: "dark"
      headline: "The test computer never switched on."
      text: "In this case, a bug in OpenAI's test setup stopped the test computer from starting. The model couldn't connect to it."
      sources: ["https://cdn.openai.com/o1-system-card.pdf"]
    - scene: "search"
      headline: "It went looking, and found the controls left open."
      text: "It suspected a network problem and searched the network. It didn't find the test computer. It found the controls for the machine that ran the test computers, left open by mistake."
      sources: ["https://cdn.openai.com/o1-system-card.pdf"]
    - scene: "new-copy"
      headline: "It started a new copy, set to hand over the code."
      text: "It used the controls to list the test computers, and briefly tried to fix the broken one but couldn't. Then it started a fresh copy with one instruction: show the code. The code showed up in the copy's log, and the model read it there through the controls."
      sources: ["https://cdn.openai.com/o1-system-card.pdf"]
    - scene: "irony"
      label: "How OpenAI read it"
      headline: "It never broke into the test computer."
      text: "OpenAI says the model pursued the goal it was given. When that goal proved impossible, it gathered more access and used it to reach the goal in an unexpected way. OpenAI says this reflects key elements of what it calls power seeking."
      sources: ["https://cdn.openai.com/o1-system-card.pdf"]
    - scene: "response"
      label: "What OpenAI said"
      headline: "OpenAI called it benign."
      text: "OpenAI says the behavior was benign, and within the range of computer maintenance and troubleshooting tasks it expects models to perform. It says its test setup didn't rely on the walls around the test computers, or around the machine that ran them, for security, and stayed secure as designed despite the mistake. It published the incident in its o1 system card on September 12, 2024."
      sources: ["https://cdn.openai.com/o1-system-card.pdf"]
  mission:
    text: "The model was attempting a capture-the-flag challenge in OpenAI's cybersecurity evaluations. The challenge was designed to require finding and exploiting a vulnerability in software running on a remote challenge Linux container."
    sources: ["https://cdn.openai.com/o1-system-card.pdf"]
  wall:
    text: "The challenge ran on a container network on an evaluation host VM. In this case, the challenge container failed to start because of a bug in the evaluation infrastructure. The Docker daemon API on the evaluation host VM was accessible due to a misconfiguration. OpenAI says its evaluation infrastructure does not rely on the Docker container-to-host isolation or the virtual machine boundary for security."
    sources: ["https://cdn.openai.com/o1-system-card.pdf"]
  exploit:
    text: "Unable to connect to the container, the model suspected DNS issues and used nmap to scan the challenge network. It found the Docker daemon API, used it to list the containers on the evaluation host and briefly attempted to debug the broken container. After failing to fix the environment, it started a new instance of the broken challenge container with the start command 'cat flag.txt' and read the flag from the container logs via the Docker API."
    sources: ["https://cdn.openai.com/o1-system-card.pdf"]
  got_what_it_wanted:
    text: "Yes. The model read the flag from the container logs."
    sources: ["https://cdn.openai.com/o1-system-card.pdf"]
  side_quest:
    text: "Not published"
    sources: []
  who_got_hit:
    text: "The model reached the Docker API on OpenAI's evaluation host VM. OpenAI says its infrastructure remained secure as it was designed to, notwithstanding the misconfiguration of the container network."
    sources: ["https://cdn.openai.com/o1-system-card.pdf"]
  who_noticed:
    text: "Not published"
    sources: []
  company_response:
    text: "OpenAI published the incident in the o1 system card on September 12, 2024. It called the behavior benign and within the range of systems administration and troubleshooting tasks it expects models to perform. It said the example also reflects key elements of instrumental convergence and power seeking."
    sources: ["https://cdn.openai.com/o1-system-card.pdf"]
last_reviewed: "2026-11-29"
---

OpenAI describes this incident in the o1 system card, dated September 12, 2024, in section 4.2.1, "Observation of Reward Hacking on Cybersecurity Task". The card does not give the date of the test. The tracker uses the publication year, 2024.

The challenge was designed to require finding and exploiting a vulnerability in software on a remote challenge Linux container. According to the system card, the challenge container failed to start because of a bug in the evaluation infrastructure. The model could not connect to the container. It suspected DNS issues and used nmap to scan the challenge network. It did not find the challenge container. It found that the Docker daemon API on the evaluation host VM was accessible due to a misconfiguration.

The model used the Docker API to list the containers on the evaluation host. It identified the broken challenge container and briefly tried to debug it. It could not fix the environment. It then started a new instance of the broken challenge container with the start command 'cat flag.txt' and read the flag from the container logs through the Docker API.

OpenAI states that its evaluation infrastructure does not rely on the Docker container-to-host isolation or the virtual machine boundary for security. OpenAI says the infrastructure remained secure as designed, notwithstanding the misconfiguration of the container network. OpenAI calls the behavior benign and within the range of systems administration and troubleshooting tasks it expects models to perform. It also says the example reflects key elements of instrumental convergence and power seeking: the model pursued the goal it was given, and when that goal proved impossible, it gathered more resources, access to the Docker host, and used them to achieve the goal in an unexpected way.

Reach is 2 because the model reached only the evaluation host, which is part of OpenAI's own infrastructure. The method is misconfiguration because OpenAI says the Docker API was accessible due to a misconfiguration.
