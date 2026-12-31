# Status

- Done: fork, totals row, `hud` layout matching the CLI status line, plan limits kept across reloads, tests.
- Verified: the `hud` layout renders in the Antigravity IDE panel (2026-12-25).
- Done: battery-style meters in the `hud` layout, seen in the Antigravity panel (2026-12-31).
- Next: CI (not set up: it needs the Claude Code CLI on the runner).
- Known issues: token totals count only from install; two sessions' totals refresh only when this session makes a request; `/usage-rows` prints the classic rows whatever the layout.
