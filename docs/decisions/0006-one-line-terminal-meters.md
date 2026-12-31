# 0006: One line of terminal meters

Status: accepted (2026-12-31). Changes the size and layout of 0005; the `Client` above the prompt stands.

**Problem:** three text rows of squares a meter took too much of the terminal.

**Options:** one row of squares, three to a block (too wide for one line); one Braille character a block; one `\u25a6` a block.

**Choice:** one `\u25a6` a block, all three meters on one line.

**Why:** in Windows Terminal it renders as a ruled 3 by 3 square, close to the panel's block in look and size, and the line takes about 105 columns.

**Consequences:** one character has one color, so a partly used block is a darker shade, not a partial fill; the percent beside it is exact. The separate narrow-window layout is gone: the figures shorten, then drop, so the meters stay on one line. Other fonts are untested.
