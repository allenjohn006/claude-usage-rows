# usage-rows

Battery-style meters for your Claude Code context and plan limits, above the prompt box.

![usage-rows: model and folder, then meters for context, the 5-hour limit and the 7-day limit, then session tokens](docs/preview.svg)

**Problem:** how full the context is and how much of your plan is left are easy to miss, and the IDE chat panel does not run the CLI's `statusLine` command, so nothing shows there.

## What you see

- **Context:** 10 blocks, with the tokens used out of the window.
- **5h:** 5 blocks, your 5-hour plan limit and when it resets.
- **7d:** 7 blocks, your 7-day plan limit and when it resets.
- The model, folder, git branch and this session's tokens.

Each meter has its own colors. The shade moves as it fills and ends in red. A wave runs along the used blocks and the newest one blinks.

| Where | How the meters look |
|---|---|
| VS Code and Antigravity panel | Pixel blocks drawn as SVG, as in the picture above |
| Terminal | One `▦` for each block, on one line. A narrow window shortens the figures to keep them side by side |
| Desktop app | Same drawing as the panel (not tried yet) |

## Install

You need a recent Claude Code with plugin mods (built and tested on 2.1.358). In a terminal:

```
claude plugin marketplace add allenjohn006/claude-usage-rows
claude plugin install usage-rows@claude-usage-rows
```

Then start a new `claude` session, or reload your IDE window (`Developer: Reload Window`).

The installer may say that options are not yet set. You can ignore that: the defaults apply.

The 5-hour and 7-day meters need a Claude subscription and show after your first message. With an API key there are no such limits, so they stay empty.

A plugin mod runs code inside Claude Code. Read it before installing any, this one included. This one reads usage, git status, the session list and a few settings, keeps token totals and the last limits on your machine, and makes no network or model calls.

### Update

```
claude plugin marketplace update claude-usage-rows
claude plugin update usage-rows@claude-usage-rows
```

### Uninstall

```
claude plugin uninstall usage-rows@claude-usage-rows
claude plugin marketplace remove claude-usage-rows
```

## Settings

In a session: `/config usage-rows.<name>=<value>`.

| Name | Default | What it does |
|---|---|---|
| `layout` | `hud` | `hud`: the meters. `classic`: dense text rows with cost, time and today's totals |
| `context_window` | `400k` | What the context percent is measured against while auto-compact is `auto`. `model` uses the model's whole window |
| `show_in_terminal` | `true` | Draw in a terminal |
| `show_in_vscode` | `true` | Draw in the VS Code or Antigravity panel |
| `show_in_desktop` | `true` | Draw in the desktop app |
| `show_totals` | `true` | The token totals row |

Each section also has its own `show_<section>` switch.

A `statusLine` command you already use still shows under the prompt. If it repeats the same figures, remove it from `~/.claude/settings.json`.

## Known limits

- In a terminal a partly used block is a darker shade, not a partial fill. The percent is exact.
- A terminal redraws the meters ten times a second while its window has focus. The CPU cost has not been measured. The system's reduced-motion setting stops the animation.
- The reset countdown moves only when something redraws.
- Token totals count from when the mod is installed. Cost is Claude Code's own estimate, not the bill.
- Tried on Windows, in Windows Terminal and Antigravity. macOS, Linux and other terminal fonts are untested.

## Development

```
claude plugin validate .
claude plugin test .
node tools/preview.mjs    # redraw docs/preview.svg
```

- `hooks/register.tsx`: event hooks and drawing.
- `hooks/format.ts`: the settings and the classic rows.
- `hooks/hud.ts`: the `hud` layout.
- `hooks/meter.ts`: the meters. Colors are in `PALETTES`, the percents they sit at in `STOPS`.
- `hooks/terminal-meters.tsx`: the terminal meters and their animation.
- `hooks/totals.ts`: token and cost totals, one stored key per session and day, kept 30 days.

Decisions are recorded in [docs/decisions](docs/decisions), current state in [docs/STATUS.md](docs/STATUS.md).

## Credits

A fork of [harry18456/cc-statusline-mod](https://github.com/harry18456/cc-statusline-mod), which provides the usage reading and the classic rows. MIT licensed, see [LICENSE](LICENSE).
