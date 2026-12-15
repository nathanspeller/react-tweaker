import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { Dispatch, SetStateAction } from "react";
import { entryId, store } from "./store";
import type { TweakOptions, TweakValue } from "./store";
import { retainPanel } from "./mount";

// Fallback for bundlers that ignore the "production" export condition:
// bundlers inline process.env.NODE_ENV, so the panel never mounts in prod.
declare const process: { env: { NODE_ENV?: string } };
let isProduction = false;
try {
  isProduction = process.env.NODE_ENV === "production";
} catch {}

export type { TweakOptions, TweakValue } from "./store";

export type TweakSpecItem<T extends TweakValue = TweakValue> =
  | T
  | readonly [T, TweakOptions<T>];

export type TweakSpec = Record<string, TweakSpecItem<any>>;

export type TweakValues<S extends TweakSpec> = {
  [K in keyof S]: S[K] extends readonly [infer V, ...unknown[]] ? V : S[K];
};

export type CSSTweakRules = Record<string, TweakSpec>;

const CSS_UNIT_RE = /^(-?\d*\.?\d+)(px|rem|em|%|vh|vw|vmin|vmax|ch|s|ms|deg)$/;
const UNITLESS_CSS = new Set([
  "opacity",
  "z-index",
  "font-weight",
  "line-height",
  "flex",
  "flex-grow",
  "flex-shrink",
  "order",
  "scale",
]);

function toKebab(prop: string): string {
  return prop.startsWith("--") ? prop : prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function unpackItem(item: TweakSpecItem<any>): [TweakValue, TweakOptions] {
  return Array.isArray(item) ? [item[0], item[1] ?? {}] : [item, {}];
}

// Shared live <style> manager for useTweakCSS (ref-counted so multiple instances share one rule).
interface CSSBinding {
  selector: string;
  cssProp: string;
  id: string;
  initial: TweakValue;
  unit: string;
  refs: number;
}

const cssBindings = new Map<string, CSSBinding>();
let styleEl: HTMLStyleElement | null = null;
let unsubCss: (() => void) | null = null;

function renderCSS() {
  if (!styleEl) return;
  const bySelector = new Map<string, string[]>();
  for (const b of cssBindings.values()) {
    const val = store.read(b.id, b.initial);
    const formatted = typeof val === "number" && b.unit ? `${val}${b.unit}` : String(val);
    const decls = bySelector.get(b.selector);
    const decl = `  ${b.cssProp}: ${formatted};`;
    if (decls) decls.push(decl);
    else bySelector.set(b.selector, [decl]);
  }
  let css = "";
  for (const [sel, decls] of bySelector) {
    css += `${sel} {\n${decls.join("\n")}\n}\n`;
  }
  styleEl.textContent = css;
}

function retainCSSBinding(binding: Omit<CSSBinding, "refs">): () => void {
  const k = `${binding.selector}\0${binding.cssProp}`;
  const existing = cssBindings.get(k);
  if (existing) {
    existing.refs++;
  } else {
    cssBindings.set(k, { ...binding, refs: 1 });
  }
  if (!styleEl && typeof document !== "undefined") {
    styleEl = document.createElement("style");
    styleEl.setAttribute("data-react-tweaker-css", "");
    document.head.appendChild(styleEl);
    unsubCss = store.subscribe(renderCSS);
  }
  renderCSS();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const b = cssBindings.get(k);
    if (!b) return;
    if (--b.refs <= 0) cssBindings.delete(k);
    if (cssBindings.size === 0) {
      unsubCss?.();
      unsubCss = null;
      styleEl?.remove();
      styleEl = null;
    } else {
      renderCSS();
    }
  };
}

/**
 * Drop-in replacement for useState that also shows the value in a floating,
 * draggable tweak panel. The panel mounts itself on first use and disappears
 * when no useTweak calls are mounted.
 *
 *   const [radius, setRadius] = useTweak("radius", 8, { min: 0, max: 32 });
 *
 * Components using the same key (and group) share one value.
 */
export function useTweak<const T extends string>(
  key: string,
  initial: T,
  options: TweakOptions<T> & { options: readonly T[] },
): [T, Dispatch<SetStateAction<T>>];
export function useTweak(
  key: string,
  initial: number,
  options?: TweakOptions<number>,
): [number, Dispatch<SetStateAction<number>>];
export function useTweak(
  key: string,
  initial: boolean,
  options?: TweakOptions<boolean>,
): [boolean, Dispatch<SetStateAction<boolean>>];
export function useTweak(
  key: string,
  initial: string,
  options?: TweakOptions<string>,
): [string, Dispatch<SetStateAction<string>>];
export function useTweak(
  key: string,
  initial: TweakValue,
  options: TweakOptions = {},
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- overloads narrow the setter
): [TweakValue, Dispatch<SetStateAction<any>>] {
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const id = entryId(key, options.group);

  useEffect(() => {
    if (isProduction) return;
    store.register(id, key, initial, optionsRef.current);
    const release = retainPanel();
    return () => {
      store.unregister(id);
      release();
    };
  }, [id, key, initial]);

  const value = useSyncExternalStore(
    store.subscribe,
    () => store.read(id, initial),
    () => initial,
  );

  const setValue = useCallback<Dispatch<SetStateAction<TweakValue>>>(
    (next) => {
      const prev = store.read(id, initial);
      store.set(id, typeof next === "function" ? next(prev) : next);
    },
    [id, initial],
  );

  return [value, setValue];
}

/**
 * Register a batch of tweaks in a single call and return an object of live values.
 *
 *   const t = useTweaks({ padding: 28, borderRadius: [16, { max: 48, unit: "px" }] }, "Card");
 */
export function useTweaks<S extends TweakSpec>(spec: S, group?: string): TweakValues<S> {
  const specRef = useRef(spec);
  specRef.current = spec;
  const cacheRef = useRef<Record<string, TweakValue> | null>(null);
  const sig = Object.keys(spec).join("\0");

  useEffect(() => {
    if (isProduction) return;
    const ids: string[] = [];
    for (const [key, item] of Object.entries(specRef.current)) {
      const [initial, rawOpts] = unpackItem(item);
      const opts = group && !rawOpts.group ? { ...rawOpts, group } : rawOpts;
      const id = entryId(key, opts.group);
      store.register(id, key, initial, opts);
      ids.push(id);
    }
    const release = retainPanel();
    return () => {
      for (const id of ids) store.unregister(id);
      release();
    };
  }, [sig, group]);

  const getSnapshot = () => {
    const prev = cacheRef.current;
    let changed = !prev;
    const next: Record<string, TweakValue> = {};
    for (const [key, item] of Object.entries(specRef.current)) {
      const [initial, rawOpts] = unpackItem(item);
      const opts = group && !rawOpts.group ? { ...rawOpts, group } : rawOpts;
      const id = entryId(key, opts.group);
      const val = store.read(id, initial);
      next[key] = val;
      if (prev && !Object.is(prev[key], val)) changed = true;
    }
    if (!changed && prev && Object.keys(prev).length === Object.keys(next).length) {
      return prev;
    }
    cacheRef.current = next;
    return next;
  };

  const getServerSnapshot = () => {
    const next: Record<string, TweakValue> = {};
    for (const [key, item] of Object.entries(specRef.current)) {
      next[key] = unpackItem(item)[0];
    }
    return next;
  };

  return useSyncExternalStore(store.subscribe, getSnapshot, getServerSnapshot) as TweakValues<S>;
}

/**
 * Live-tweak CSS rules directly via an injected <style> tag without editing CSS files
 * or wiring up CSS custom properties during setup.
 *
 *   useTweakCSS({
 *     ".pricing-card": { background: "#18181b", gap: "16px" },
 *     ".pricing-btn": { background: "#6366f1", borderRadius: "8px" },
 *   });
 */
export function useTweakCSS(rules: CSSTweakRules): void {
  const rulesRef = useRef(rules);
  rulesRef.current = rules;
  const sig = Object.entries(rules)
    .map(([sel, decls]) => `${sel}:${Object.keys(decls).join(",")}`)
    .join(";");

  useEffect(() => {
    if (isProduction) return;
    const cleanups: (() => void)[] = [];
    for (const [selector, decls] of Object.entries(rulesRef.current)) {
      for (const [prop, item] of Object.entries(decls)) {
        const [rawInitial, rawOpts] = unpackItem(item);
        const cssProp = toKebab(prop);
        const group = rawOpts.group ?? selector;
        let initial: TweakValue = rawInitial;
        let unit = rawOpts.unit ?? "";
        if (typeof rawInitial === "string") {
          const m = CSS_UNIT_RE.exec(rawInitial.trim());
          if (m) {
            initial = Number(m[1]);
            unit = unit || m[2];
          }
        } else if (typeof rawInitial === "number" && !unit && !UNITLESS_CSS.has(cssProp)) {
          unit = "px";
        }
        const opts: TweakOptions = {
          ...rawOpts,
          group,
          unit: unit || undefined,
          formatUnit: Boolean(unit),
        };
        const id = entryId(cssProp, group);
        store.register(id, cssProp, initial, opts);
        const releaseCss = retainCSSBinding({ selector, cssProp, id, initial, unit });
        cleanups.push(() => {
          releaseCss();
          store.unregister(id);
        });
      }
    }
    const releasePanel = retainPanel();
    return () => {
      for (const fn of cleanups) fn();
      releasePanel();
    };
  }, [sig]);
}

/** Snapshot of every mounted tweak, keyed by id. Same data as the panel's Copy button. */
export function getTweakValues() {
  return store.values();
}
