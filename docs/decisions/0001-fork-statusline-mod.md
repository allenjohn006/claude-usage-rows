# 0001: Fork statusline-mod for usage in the IDE panel

Status: accepted (2026-12-25)

**Problem:** the IDE chat panel shows no usage; a solo developer wants it above the prompt.

**Options:** write a mod from scratch; fork harry18456/cc-statusline-mod; use Claude Code in terminal mode with claude-hud.

**Choice:** fork, adding one totals row.

**Why:** it already draws model, context, cost and plan limits in VS Code, is MIT, has tests, and starts no processes or network calls. Terminal mode gives up the chat panel.

**Consequences:** about 100 KB of code we did not write; upstream fixes need merging by hand.
