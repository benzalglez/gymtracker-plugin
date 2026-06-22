---
description: Log today's workout into Gymtracker from a natural-language description
argument-hint: "[what you did today]"
---

The user wants to log a training session in Gymtracker. Their description: $ARGUMENTS

Do this:
1. Call `gym_whoami` to confirm the connection works.
2. If no session exists for today, call `gym_create_session` with `plannedFor` set to today's ISO date (and a `title` if the user named the workout). Otherwise reuse today's session from `gym_list_sessions`.
3. For each exercise mentioned, call `gym_add_session_exercise` (set `nameSnapshot` and an incrementing `position`; look up a `catalogItemId` with `gym_search_catalog` when possible).
4. For each set, call `gym_add_set` with `reps` and `weightKg` (plus `rpe`/`rir` if given).
5. When the user says they're done, call `gym_complete_session`.
6. Summarize what was logged. Never invent numbers — ask if a value is missing.
