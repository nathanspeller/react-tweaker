import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { Dispatch, SetStateAction } from "react";
import { store } from "./store";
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

/**
 * Drop-in replacement for useState that also shows the value in a floating,
 * draggable tweak panel. The panel mounts itself on first use and disappears
 * when no useTweak calls are mounted.
 *
 *   const [radius, setRadius] = useTweak("radius", 8, { min: 0, max: 32 });
 *
 * The key is the panel label; components using the same key share one value.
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

  useEffect(() => {
    if (isProduction) return;
    store.register(key, initial, optionsRef.current);
    const release = retainPanel();
    return () => {
      store.unregister(key);
      release();
    };
  }, [key, initial]);

  const value = useSyncExternalStore(
    store.subscribe,
    () => store.read(key, initial),
    () => initial,
  );

  const setValue = useCallback<Dispatch<SetStateAction<TweakValue>>>(
    (next) => {
      const prev = store.read(key, initial);
      store.set(key, typeof next === "function" ? next(prev) : next);
    },
    [key, initial],
  );

  return [value, setValue];
}

/** Snapshot of every mounted tweak, keyed by label. Same data as the panel's Copy button. */
export function getTweakValues() {
  return store.values();
}
