---
description: Tune values live in the browser with the react-tweaker panel, then bake them in
argument-hint: what to tweak
model: claude-sonnet-5-5
allowed-tools: Bash(~/.claude/scripts/tweak-context.sh:*)
---

I want to tune this by eye in the browser: $ARGUMENTS

Project status:
!`~/.claude/scripts/tweak-context.sh`

Be fast: read every file you need in one parallel batch, then make every edit in one parallel batch (small targeted edits — never copy untouched middle lines of a file), then reply. Don't search when the file list or conversation already shows where values live. Don't build, run, or open the app.

**Setup**
- If $ARGUMENTS is empty, tune what we were just working on; ask only if unclear.
- If the status says the install failed, run the command it gives first.
- Prefer the batch hooks from `"react-tweaker"` (same-group keys share values; different groups never collide; skip `min`/`max`/`step` unless default `0`–`3×` or `0`–`1` fractions won't fit):
  - **JS/JSX values**: `const t = useTweaks({ padding: 28, radius: 16, bg: "#18181b" }, "Card");` (or `[val, { min, max, step, unit, options, color }]` for custom options; `useTweak(label, val, opts)` also works for a single value).
  - **CSS file values**: call `useTweakCSS({ ".selector": { background: "#18181b", gap: "16px", borderRadius: "8px" } })` in the component — **do not edit `.css` files during setup** (it injects a live `<style>` override and auto-parses units like `"16px"`).
  - In Next.js App Router, use a `"use client"` component; don't convert a server component.
- Reply in 1–2 lines: list the groups/controls added, and tell me to paste from **Copy** or say "done tweaking".

**Cleanup** (when I paste values or say "done tweaking")
- Bake final values as literals (keep originals for any not given) into the JSX and CSS files, removing `useTweak`/`useTweaks`/`useTweakCSS` calls and imports — all in one parallel batch of small targeted edits using the file contents you already have.
- No follow-up search needed (if this conversation doesn't have the files, `grep -rn react-tweaker` finds them). Don't commit unless I ask.
