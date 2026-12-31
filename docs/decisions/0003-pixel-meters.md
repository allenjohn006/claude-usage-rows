# 0003: Pixel meters with CSS animation

Status: accepted (2026-12-31). Changes the look chosen in 0002; drawing with `Svg` stands.

**Problem:** the rounded glowing blocks were bulky and looked generated. The wanted look is thin, flat, bright and pixelated, with movement.

**Options:** solid thin bars; pixel blocks animated by CSS inside the SVG; frames redrawn on a timer by the mod.

**Choice:** 3 by 3 pixel blocks, animated by CSS in the SVG, with the color blended between four stops.

**Why:** the panel runs the animation itself, so the mod needs no timer and no redraws (the engine allows at most ten a second). Small pixels also show finer steps: 45 to 90 per meter.

**Consequences:** the animation restarts when the meter redraws, and it never stops while the panel is open, at a small drawing cost. The system's reduced-motion setting turns it off. The cream 7-day color is hard to read on a light theme.
