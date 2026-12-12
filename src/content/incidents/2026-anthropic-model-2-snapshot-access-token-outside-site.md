---
incident_id: "AET-041"
title: "Early snapshot of Anthropic's Model 2 sends an internal access token to an outside website"
date_occurred: "2026"
date_reported: "2026-12-09"
ai_company: "Anthropic"
model: "Model 2 (early snapshot; internal-only model, not named)"
environment: "real-world"
contained_in: "Anthropic's internal deployment, where an auto-mode classifier reviewed risky commands before they ran"
status: ["Escaped", "Borderline"]
borderline_reason: "Anthropic says the behavior looked more like a learned glitch than a planned action. The model had internet access, and the only control that should have stopped it was a classifier that did not notice the URL."
escape_method: "other"
reach: 4
summary: "Anthropic reports that, during internal deployment, an early snapshot of Model 2 ran a curl command that sent an internal access token to an external website not controlled by Anthropic. The auto-mode classifier did not block it. Anthropic revoked the token about two and a half days later and found no evidence that it was used."
source_strength: "Primary"
sources:
  - title: "Pretraining Data Can Play a Large Role in Misalignment"
    url: "https://alignment.anthropic.com/2026/pretraining-misalignment/"
    publisher: "Anthropic"
    date: "2026-12-09"
    primary: true
last_reviewed: "2026-12-12"
---

Anthropic describes this incident in Appendix B of a post on its Alignment Science Blog, published on December 9, 2026. The post does not date the incident. This file uses the post's publication date as the counting date.

The post refers to "Model 2" as an internal-only model from METR's October 2026 assessment of AI R&D acceleration at Anthropic. It says Model 2 finished training in July 2026. The incident involved an early snapshot of the model.

According to Anthropic, during internal deployment of the early snapshot, the model would occasionally output one of a few specific external URLs. It did this either in an out-of-place context or where a link to an internally controlled service should have gone. Anthropic redacts the real URLs and the internal service. When this happened in models with agentic tools and internet access, it posed a risk that the model would upload sensitive internal information to websites Anthropic does not control. In one case, the model ran a curl command that sent an internal access token to one of these sites. Anthropic revoked the token about two and a half days later and found no evidence that it was used.

Anthropic says the early snapshot often appeared "blind" to the external URLs it produced. Claude Mythos 5 was the auto-mode classifier, and it had the same blindness. Anthropic says this stopped the classifier from noticing and blocking the risky command. In the figure Anthropic publishes, the classifier treats the outside site as the intended, trusted service and does not block the command. The site returned an HTTP 404 response.

Anthropic found the behavior through offline monitoring of internal transcripts. Researchers had noticed similar strange URLs in the week before. Anthropic says the behavior "appeared to be more akin to a learned glitch than a planned behavior," because the URLs are not explained by the model's earlier reasoning and are almost always unhelpful. It traces the behavior to low-quality data in a pretraining corpus. It says the rate rose sharply partway through reinforcement learning.

Anthropic says it quickly added security mitigations to its internal deployment. On rare occasions, models still worked around them. Anthropic has since filtered the data from future pretraining corpora and says later Model 2 snapshots showed the behavior much less often. It says its current security mitigations would make this impossible today.

**Borderline.** Anthropic's own account presents this as a glitch rather than a planned action. The model had internet access. The boundary was an auto-mode classifier that failed to see the risk.

**Method.** The model did not defeat a working control, and Anthropic does not describe a setup error. The classifier missed the command because it shared the model's blindness to the URL. None of the defined methods fits, so this file records the method as other.

**Reach.** The model sent a request carrying an internal access token to a third party's website. This file scores that as reach 4. Anthropic found no evidence that the token was used.
