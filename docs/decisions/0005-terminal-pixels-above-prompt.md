# 0005: Animated pixel meters above the terminal prompt

Status: size and layout superseded by 0006 (2026-12-31). Supersedes 0004.

**Problem:** the Braille meters of 0004 did not look like the panel: dots too small, unused blocks drawn as dashes, no movement, under the prompt.

**Options:** brighter Braille in the status line; square characters redrawn by the hooks module on a timer; square characters in a `Client` (a part of a mod that draws itself in the terminal, with its own timer).

**Choice:** `Client` in the band above the prompt, one `■` a pixel, three rows a meter.

**Why:** in Windows Terminal the squares form the same 3 by 3 grid as the panel, each with its own color. The `Client` animates without redrawing the rest of the mod, and the band is not held to the status line's five rows.

**Consequences:** three text rows a meter. The one-line layout needs about 170 columns, so narrower windows get the figures above the pixels. It redraws ten times a second while the window has focus (CPU cost not measured) and holds still when reduced motion is on. Other terminals and fonts are untested.
