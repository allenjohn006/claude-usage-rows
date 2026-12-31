# Agent notes

- Stack: Claude Code mod (TypeScript/TSX, no Node or DOM). Everything outside the module goes through `$`.
- Layout: `hooks/register.tsx` (events, UI), `hooks/format.ts` (rows), `hooks/hud.ts` (hud layout), `hooks/meter.ts` (battery meters: colors, thresholds, SVG and terminal block colors), `hooks/terminal-meters.tsx` (the terminal animation, a surface module), `hooks/totals.ts` (totals), `types/index.d.ts` (state contract), `tools/preview.mjs` (writes `docs/preview.svg` and `docs/preview-terminal.svg` from the meter code; rerun it when the look changes).
- Check before finishing: `claude plugin validate .` and `claude plugin test .`.
- A hooks module imports only its own files and `claude-code`; tests import `claude-code/testing`.
- Keep changes to the upstream files small so fixes from harry18456/cc-statusline-mod can be merged.
- No network or model calls.
- Status: see `docs/STATUS.md`.
