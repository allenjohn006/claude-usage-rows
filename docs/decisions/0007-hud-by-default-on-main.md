# 0007: Ship the meters as the default, from main

Status: accepted (2026-12-31)

**Problem:** other people should get the meters with two install commands and no setup.

**Options:** publish from a separate branch; keep `classic` the default and document the switch; make `hud` the default on `main`.

**Choice:** `hud` by default, released from `main` as 0.3.0.

**Why:** a plugin install from GitHub reads the default branch, so a side branch is harder to install. The meters are what this fork is for.

**Consequences:** anyone who had not set `layout` moves to the meters on update; `layout=classic` brings the old rows back. Upstream tests that read the classic rows now name that layout.
