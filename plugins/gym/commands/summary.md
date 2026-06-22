---
description: Summarize recent Gymtracker sessions and progression
argument-hint: "[optional: time range or focus, e.g. 'last 2 weeks legs']"
---

Summarize the user's recent training. Focus/range (optional): $ARGUMENTS

Do this:
1. Call `gym_list_sessions` (apply `from`/`to`/`status`/`limit` filters that match the requested range; default to the last ~10 completed sessions).
2. For progression questions on a specific lift, use `gym_previous_exercise` to compare against the prior performance.
3. Report: sessions done, total volume trend, notable PRs, and any flagged pain scores. Be concise and data-driven; do not fabricate data not returned by the tools.
