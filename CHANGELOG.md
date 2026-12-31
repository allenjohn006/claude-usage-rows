# Changelog

## Unreleased

### Added
- A terminal preview in the README and install steps for Antigravity and VS Code: it showed only the panel and the terminal commands.

## 0.3.0 (2026-12-31)

### Added
- `hud` layout matching the claude-hud status line, so the IDE reads like the CLI. Cost, time and today's totals moved to `layout=classic`.
- Plan limits are kept between reloads, so they show before the first reply.
- Third row with token totals for this session and today, and today's cost, so usage is visible without opening a dashboard.

### Changed
- `hud` is the default layout, so a fresh install shows the meters with nothing to set. `classic` is still there.
- README rewritten for people installing it: preview picture, install, update and uninstall commands, settings and limits.
- In a terminal, the `hud` layout draws the three meters on one line above the prompt, one animated pixel block (`▦`) for each block of the panel, so the CLI reads like the IDE and takes little room.
- The `hud` layout draws thin pixel battery meters: 10 blocks for context, 5 for the 5-hour limit, 7 for the 7-day limit. Each has its own flat bright colors whose shade moves with the percent and ends in red, a wave runs along the lit pixels and the newest one blinks. Context also shows its tokens (`170k / 1.0M`). The thin character bars looked alike and were hard to read at a glance.
- Forked from statusline-mod 0.3.0 and renamed to `usage-rows`.

### Removed
- Upstream's screenshots and Chinese README, which describe the original.
