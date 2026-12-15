# react-tweaker

A throwaway, draggable dev panel for tuning React values live. Swap `useState` for `useTweak` (or batch with `useTweaks` / `useTweakCSS`) and a panel appears. Remove the calls and it's gone.

```jsx
import { useTweak, useTweaks, useTweakCSS } from "react-tweaker";

const [radius, setRadius] = useTweak("radius", 12, { min: 0, max: 48 });

const card = useTweaks({ padding: 28, borderRadius: 16, bg: "#18181b" }, "Card");

useTweakCSS({
  ".pricing-card": { background: "#18181b", gap: "16px" },
  ".pricing-btn": { background: "#6366f1", borderRadius: "8px" },
});
```

- **Same shape as `useState`**: `useTweak` returns `[value, setValue]`, and the setter accepts an updater function.
- **Batch JS values (`useTweaks`)**: pass an object of `{ key: initialValue }` or `{ key: [initialValue, options] }` plus an optional group name; returns a live object of values.
- **Live CSS overrides (`useTweakCSS`)**: pass `{ selector: { prop: value } }` to inject a live `<style>` override without editing CSS files or wiring custom properties. Units like `"16px"` or `"-0.02em"` are auto-parsed into sliders and formatted back in CSS and **Copy** output.
- **No setup**: the panel mounts itself on `document.body` (in its own React root) on the first tweak call and removes itself when none are mounted.
- **Draggable**: drag the header to move the panel. Position and collapsed state persist in `localStorage`. Double-click the header to collapse it.
- **Copy**: the Copy button puts every current value on the clipboard as JSON, ready to paste back to the agent.
- **Reset**: the Reset button restores all initial values. A changed row shows a ↺ button that resets just that value. Its slot is always reserved, so rows don't shift. Labels whose value has changed turn blue.

## Controls (inferred from the initial value)

| Initial value | Control |
|---|---|
| number (or `"16px"` in `useTweakCSS`) | slider + number field |
| boolean | checkbox |
| `"#hex"` string (or `{ color: true }`) | color picker + text |
| string with `{ options: [...] }` | select |
| other string | text field |

Options: `min`, `max`, `step`, `unit` (shown after the control, e.g. `"px"`), `options`, `color`, `group` (a heading in the panel).

Without `min`/`max`, a number gets a range of 0 to 3× its initial value. Values between 0 and 1 get 0 to 1 with a step of 0.01.

Keys are scoped by group: components using the same key and group share one value, while the same label in different groups will not collide.

## Installing

Install it from GitHub as a dev dependency:

```bash
npm i -D github:nathanspeller/react-tweaker
```

Add `#v0.3.0` (or another tag) to pin a release.

Requires React 18+. With the Next.js App Router, call the hooks only in client components (`"use client"`). The package ships with that directive.

## Production

Production builds resolve the package's `production` export (~450 bytes), where `useTweak` is plain `useState`, `useTweaks` returns the initial values, `useTweakCSS` is a no-op, and there is no panel or store. Vite and webpack/Next.js pick that export automatically. Other bundlers get the full build, which still never mounts the panel when `process.env.NODE_ENV` is `"production"`.

- **Unused:** nothing from the package is bundled.
- **A forgotten call:** ships cleanly with no panel or runtime overhead.

## Using it with Claude Code (`/tweak`)

[`claude/commands/tweak.md`](claude/commands/tweak.md) is a sample `/tweak` command. It has the agent wire values into the panel in one round of edits and write the tuned values back in when you're done. [`claude/scripts/tweak-context.sh`](claude/scripts/tweak-context.sh) runs as the command loads: it installs the package if the project doesn't have it and lists the source files, so the agent doesn't spend tool calls on either.

Install both for your user:

```bash
mkdir -p ~/.claude/commands ~/.claude/scripts && cp claude/commands/tweak.md ~/.claude/commands/ && cp claude/scripts/tweak-context.sh ~/.claude/scripts/ && chmod +x ~/.claude/scripts/tweak-context.sh
```

Then, in a React project, type `/tweak the card's padding and colors`, tune in the browser, and paste the **Copy** output back (or say "done tweaking"). The command runs on Sonnet for speed; change `model:` in its front matter to use another model. Neither file is part of the installed package.

## Developing

```bash
npm install && npm run build
```

```bash
npm --prefix example install && npm run example
```

The built `dist/` folder is committed, because GitHub installs use it as is. Run `npm run build` before each commit that changes `src/`.

The example app (`example/`) links the package with `file:..` and covers every control type, StrictMode, unmounting and remounting.
