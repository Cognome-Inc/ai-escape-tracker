---
# TEST FIXTURE. This file is deliberately invalid.
# scripts/test-validation.mjs copies it into src/content/incidents/ for a moment,
# confirms that the build rejects it, and then deletes the copy.
# Do not fix this file. Do not move it into src/content/incidents/.
# Deliberate errors:
#   - date_occurred is not a real month.
#   - date_reported is not quoted.
#   - environment uses a value that is not allowed, and status is not a list of allowed values.
#   - sources is empty.
#   - escape_method is missing.
#   - reach is 7, outside 1 to 5.
#   - unknown_field is not in the schema.
title: "Test fixture: invalid incident"
date_occurred: "2025-13"
date_reported: 2025-06-01
ai_company: Example Company
model: Example Model
environment: lab
contained_in: A test sandbox
status: Confirmed
reach: 7
summary: This file must fail validation.
sources: []
last_reviewed: "2025-06-02"
unknown_field: This field is not in the schema.
---

This body is not published.
