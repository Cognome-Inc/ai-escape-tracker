---
# TEST FIXTURE. This file is deliberately invalid.
# scripts/test-validation.mjs copies it into src/content/incidents/ for a moment,
# confirms that the build rejects it, and then deletes the copy.
# Do not fix this file. Do not move it into src/content/incidents/.
# Every field is valid except the data-model rules:
#   - date_detected is before date_occurred.
#   - source_strength is "Single report", but a source is marked primary.
#   - status is Escaped, but source_strength is "Single report".
incident_id: "AET-999"
title: "Test fixture: invalid data-model fields"
date_occurred: "2025-05-10"
date_reported: "2025-06-01"
date_detected: "2025-05-01"
ai_company: "Example Company"
model: "Example Model"
environment: "testing"
contained_in: "A test sandbox"
status: ["Escaped"]
escape_method: "other"
reach: 2
summary: "This file must fail validation."
source_strength: "Single report"
sources:
  - title: "Example source"
    url: "https://example.com/report"
    publisher: "Example Publisher"
    date: "2025-06-01"
    primary: true
last_reviewed: "2025-06-02"
---

This body is not published.
