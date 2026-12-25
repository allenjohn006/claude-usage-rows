# Changelog

## Unreleased

### Added
- `hud` layout matching the claude-hud status line, so the IDE reads like the CLI. Cost, time and today's totals moved to `layout=classic`.
- Plan limits are kept between reloads, so they show before the first reply.
- Third row with token totals for this session and today, and today's cost, so usage is visible without opening a dashboard.

### Changed
- Forked from statusline-mod 0.3.0 and renamed to `usage-rows`.

### Removed
- Upstream's screenshots and Chinese README, which describe the original.
