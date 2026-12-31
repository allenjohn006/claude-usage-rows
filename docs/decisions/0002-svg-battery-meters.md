# 0002: Draw the hud meters as SVG

Status: accepted (2026-12-31)

**Problem:** the usage bars should read like a phone battery: separate rounded blocks, partly filled, colored by level.

**Options:** block characters in text; nested `Box` elements with background colors; an `Svg` element.

**Choice:** `Svg`, built by a pure function in `hooks/meter.ts`, with the label and figures as normal text beside it.

**Why:** characters cannot fill a block partly from the bottom or be rounded, and `Box` has no corner radius. Both the VS Code panel and the desktop app draw `Svg`. Text outside the picture keeps the panel's font and size.

**Consequences:** a terminal draws no SVG, so it gets a character version (`▰▰▱▱▱`). Colors are fixed hex values, not theme colors; they were picked on a dark theme, and yellow and lime text is weaker on a light one. Blocks are equal shares of the limit, not hours or days. Revisit if theme support is needed.
