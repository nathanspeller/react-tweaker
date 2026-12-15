// Production build of react-tweaker: no panel, no store. useTweak behaves
// exactly like useState, so a forgotten call ships as a plain state hook.
import { useState } from "react";
import type { CSSTweakRules, TweakSpec, TweakValues } from "./index";

export type { TweakOptions, TweakValue } from "./store";
export type { CSSTweakRules, TweakSpec, TweakSpecItem, TweakValues } from "./index";

export function useTweak<T>(_key: string, initial: T, _options?: unknown) {
  return useState(initial);
}

export function useTweaks<S extends TweakSpec>(spec: S, _group?: string): TweakValues<S> {
  const out: Record<string, unknown> = {};
  for (const k in spec) {
    const v = spec[k];
    out[k] = Array.isArray(v) ? v[0] : v;
  }
  return out as TweakValues<S>;
}

export function useTweakCSS(_rules: CSSTweakRules): void {}

export function getTweakValues(): Record<string, never> {
  return {};
}
