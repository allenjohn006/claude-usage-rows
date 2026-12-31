# 0004: Braille pixel meters in the terminal

Status: superseded by 0005 (2026-12-31), before release.

**Problem:** the CLI should show the same meters as the IDE panel, but a terminal draws only text, and its status line holds at most five rows.

**Options:** the existing one-row bars of thin marks; Braille characters, one row a meter; restyling claude-hud.

**Choice:** Braille, two characters a block, one row a meter, and no `statusLine` command.

**Why:** the dots look like the panel's pixels and fill in 60 to 120 steps a meter, and both surfaces share the colors and percentages in `hooks/meter.ts`. Restyling claude-hud would mean a second copy of them in code we do not own.

**Consequences:** head, three meters and tokens use all five rows, so claude-hud's status line had to go; where fewer rows are free, the bottom ones are cut. No animation. The look depends on the terminal's font.
