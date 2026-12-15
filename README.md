# react-tweaker

A throwaway, draggable dev panel for tuning React values live. Swap `useState` for `useTweak` and a panel appears. Remove the calls and it's gone.

```jsx
import { useTweak } from "react-tweaker";

const [radius, setRadius] = useTweak("radius", 12, { min: 0, max: 48 });
```

- **Same shape as `useState`**: returns `[value, setValue]`, and the setter accepts an updater function.
- **No setup**: the panel mounts itself on `document.body` (in its own React root) on the first `useTweak` call. It removes itself when no `useTweak` call is mounted.
- **Draggable**: drag the header to move the panel. Position and collapsed state persist in `localStorage`. Double-click the header to collapse it.
- **Copy**: the Copy button puts every current value on the clipboard as JSON, ready to paste back to the agent.
- **Reset**: the Reset button restores all initial values. A changed row shows a ↺ button that resets just that value. Its slot is always reserved, so rows don't shift. Labels whose value has changed turn blue.

## Controls (inferred from the initial value)

| Initial value | Control |
|---|---|
| number | slider + number field |
| boolean | checkbox |
| `"#hex"` string (or `{ color: true }`) | color picker + text |
| string with `{ options: [...] }` | select |
| other string | text field |

Options: `min`, `max`, `step`, `unit` (shown after the control, e.g. `"px"`), `options`, `color`, `group` (a heading in the panel).

Without `min`/`max`, a number gets a range of 0 to 3× its initial value. Values between 0 and 1 get 0 to 1 with a step of 0.01.

Components that use the same key share one value.

## Installing

Install it from GitHub as a dev dependency:

```bash
npm i -D github:nathanspeller/react-tweaker
```

Add `#v0.1.0` (or another tag) to pin a release.

Requires React 18+. With the Next.js App Router, call `useTweak` only in client components (`"use client"`). The package ships with that directive.

## Production

It's safe to leave installed. Production builds resolve the package's `production` export, where `useTweak` is plain `useState` and there is no panel or store (about 200 bytes). Vite and webpack/Next.js pick that export automatically. Other bundlers get the full build, which still never mounts the panel when `process.env.NODE_ENV` is `"production"`.

- **Unused:** nothing from the package is bundled.
- **A forgotten `useTweak` call:** ships as `useState(initial)`, with no panel.

## For the /tweak skill (agent instructions)

1. If `react-tweaker` isn't in the project's devDependencies, install it with the GitHub command above. Leave it installed afterwards.
2. For each value to tune, replace the hard-coded literal or `useState` with `useTweak("<label>", <current value>, { ...range })`. Use short labels and `group` for related values. Don't write any panel UI.
3. For a value in a CSS file, set a custom property from the tweak and read it with the original as fallback: `var(--cta-bg, #6366f1)`.
4. Ask the user to tune the values, click **Copy**, and paste the JSON back.
5. Write the pasted values into the code as literals (or back into `useState`) and delete every `useTweak` call, the import and the custom properties. `grep -rn useTweak` finds anything left over.

## Developing

```bash
npm install && npm run build
```

```bash
npm --prefix example install && npm run example
```

The built `dist/` folder is committed, because GitHub installs use it as is. Run `npm run build` before each commit that changes `src/`.

The example app (`example/`) links the package with `file:..` and covers every control type, StrictMode, unmounting and remounting.
