# Status

- Done: fork, totals row, `hud` layout matching the CLI status line, plan limits kept across reloads, tests.
- Verified: the `hud` layout renders in the Antigravity IDE panel (2026-12-25).
- Done: battery meters in the `hud` layout, seen in the Antigravity panel (2026-12-31).
- Done, not yet seen in the IDE: the thinner pixel version with animation. Checked by tests and a browser render.
- Done: animated pixel meters in the CLI, on one line above the prompt, replacing the claude-hud status line (2026-12-31). Seen in a real Windows Terminal window.
- Done: 0.3.0 for other people to install: `hud` by default, new README with `docs/preview.svg` (2026-12-31).
- Next: CI (not set up: it needs the Claude Code CLI on the runner).
- Known issues: in a terminal a partly used block shows as a darker shade, not a partial fill, and reset countdowns move only when something else redraws; token totals count only from install; two sessions' totals refresh only when this session makes a request; `/usage-rows` prints the classic rows whatever the layout.
