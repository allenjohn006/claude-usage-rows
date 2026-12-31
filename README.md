# usage-rows

A Claude Code mod that shows usage above the prompt box (VS Code / Antigravity panel and desktop app): model, context used, session cost, cache hit rate, time, 5-hour and 7-day plan limits, git branch, and token totals for this session and today.

**Problem:** the IDE chat panel does not run the CLI's `statusLine` command, so usage is invisible while working there.

Fork of [harry18456/cc-statusline-mod](https://github.com/harry18456/cc-statusline-mod) (MIT) with one added row (`hooks/totals.ts`).

## Install

```
claude plugin marketplace add <path to this repo>
claude plugin install usage-rows@claude-usage-rows
```

Then reload the IDE window.

## Settings

Set with `/config usage-rows.<name>=<value>` in a terminal. `layout=hud` shows pixel battery meters for context, 5-hour and 7-day use; `layout=classic` (the default) is the dense upstream rows with cost, time and today's totals. `show_totals` hides the token totals row; `context_window=model` measures context against the model's whole window; `show_in_terminal=false` leaves the terminal to another status line. Each section has its own `show_<section>` switch.

In a terminal the `hud` layout draws the three meters on one line above the prompt, one `▦` for each block of the panel's meters, animated while the window has focus. In a narrow window the figures shorten, so the meters stay side by side. No `statusLine` command is needed; one you keep still shows under the prompt.

## Architecture

- `hooks/register.tsx`: event hooks and drawing.
- `hooks/format.ts`: pure functions that build the rows.
- `hooks/hud.ts`, `hooks/meter.ts`: the `hud` layout and its battery meters (SVG in the panel, one character a block in a terminal through `hooks/terminal-meters.tsx`). Colors are in `PALETTES`, the percents they sit at in `STOPS`.
- `hooks/totals.ts`: token and cost totals, kept in `$.store`, one key per session and day, 30 days.

It reads usage, git status, the session list and a few settings. It makes no network or model calls.

## Test

```
claude plugin validate .
claude plugin test .
```

## Limits

- Totals count only from when the mod is installed.
- Cost is Claude Code's own estimate, not the bill.
- Plan limits appear after the first reply, on subscription plans.
