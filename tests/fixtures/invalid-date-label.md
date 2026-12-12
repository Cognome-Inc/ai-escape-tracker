---
# TEST FIXTURE. This file is deliberately invalid.
# scripts/test-validation.mjs copies it into src/content/incidents/ for a moment,
# confirms that the build rejects it, and then deletes the copy.
# Do not fix this file. Do not move it into src/content/incidents/.
# Every field is valid except date_occurred_label:
#   - it is neither a bound ("April 2026 or later") nor a range
#     ("July 25 to 28, 2026"), so the incident has no counting date.
incident_id: "AET-999"
title: "Test fixture: no counting date"
date_occurred: "2025-05"
date_occurred_label: "Sometime in spring 2025"
date_reported: "2025-06-01"
ai_company: "Example Company"
model: "Example Model"
environment: "testing"
contained_in: "A test sandbox"
status: ["Escaped"]
escape_method: "other"
reach: 2
summary: "This file must fail validation."
source_strength: "Primary"
sources:
  - title: "Example source"
    url: "https://example.com/report"
    publisher: "Example Publisher"
    date: "2025-06-01"
    primary: true
last_reviewed: "2025-06-02"
---

This body is not published.
