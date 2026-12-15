import { Dispatch, SetStateAction } from 'react';

type TweakValue = number | string | boolean;
interface TweakOptions<T extends TweakValue = TweakValue> {
    /** Slider minimum (numbers). Defaults from the initial value. */
    min?: number;
    /** Slider maximum (numbers). Defaults from the initial value. */
    max?: number;
    /** Slider step (numbers). Defaults to 1 for integers, 0.01 otherwise. */
    step?: number;
    /** Render a select with these choices. */
    options?: readonly T[];
    /** Force a color picker for a string value (auto-detected for #hex). */
    color?: boolean;
    /** Unit shown after the value, e.g. "px", "ms", "%". */
    unit?: string;
    /** Group heading in the panel. */
    group?: string;
    /** Internal: append unit in Copy/values() output (used by useTweakCSS). */
    formatUnit?: boolean;
}

type TweakSpecItem<T extends TweakValue = TweakValue> = T | readonly [T, TweakOptions<T>];
type TweakSpec = Record<string, TweakSpecItem<any>>;
type TweakValues<S extends TweakSpec> = {
    [K in keyof S]: S[K] extends readonly [infer V, ...unknown[]] ? V : S[K];
};
type CSSTweakRules = Record<string, TweakSpec>;
/**
 * Drop-in replacement for useState that also shows the value in a floating,
 * draggable tweak panel. The panel mounts itself on first use and disappears
 * when no useTweak calls are mounted.
 *
 *   const [radius, setRadius] = useTweak("radius", 8, { min: 0, max: 32 });
 *
 * Components using the same key (and group) share one value.
 */
declare function useTweak<const T extends string>(key: string, initial: T, options: TweakOptions<T> & {
    options: readonly T[];
}): [T, Dispatch<SetStateAction<T>>];
declare function useTweak(key: string, initial: number, options?: TweakOptions<number>): [number, Dispatch<SetStateAction<number>>];
declare function useTweak(key: string, initial: boolean, options?: TweakOptions<boolean>): [boolean, Dispatch<SetStateAction<boolean>>];
declare function useTweak(key: string, initial: string, options?: TweakOptions<string>): [string, Dispatch<SetStateAction<string>>];
/**
 * Register a batch of tweaks in a single call and return an object of live values.
 *
 *   const t = useTweaks({ padding: 28, borderRadius: [16, { max: 48, unit: "px" }] }, "Card");
 */
declare function useTweaks<S extends TweakSpec>(spec: S, group?: string): TweakValues<S>;
/**
 * Live-tweak CSS rules directly via an injected <style> tag without editing CSS files
 * or wiring up CSS custom properties during setup.
 *
 *   useTweakCSS({
 *     ".pricing-card": { background: "#18181b", gap: "16px" },
 *     ".pricing-btn": { background: "#6366f1", borderRadius: "8px" },
 *   });
 */
declare function useTweakCSS(rules: CSSTweakRules): void;
/** Snapshot of every mounted tweak, keyed by id. Same data as the panel's Copy button. */
declare function getTweakValues(): Record<string, TweakValue>;

export { type CSSTweakRules, type TweakOptions, type TweakSpec, type TweakSpecItem, type TweakValue, type TweakValues, getTweakValues, useTweak, useTweakCSS, useTweaks };
