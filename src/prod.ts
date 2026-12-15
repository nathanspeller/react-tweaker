// Production build of react-tweaker: no panel, no store. useTweak behaves
// exactly like useState, so a forgotten call ships as a plain state hook.
import { useState } from "react";

export type { TweakOptions, TweakValue } from "./store";

export function useTweak<T>(_key: string, initial: T, _options?: unknown) {
  return useState(initial);
}

export function getTweakValues(): Record<string, never> {
  return {};
}
