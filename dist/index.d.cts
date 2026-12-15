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
}

/**
 * Drop-in replacement for useState that also shows the value in a floating,
 * draggable tweak panel. The panel mounts itself on first use and disappears
 * when no useTweak calls are mounted.
 *
 *   const [radius, setRadius] = useTweak("radius", 8, { min: 0, max: 32 });
 *
 * The key is the panel label; components using the same key share one value.
 */
declare function useTweak<const T extends string>(key: string, initial: T, options: TweakOptions<T> & {
    options: readonly T[];
}): [T, Dispatch<SetStateAction<T>>];
declare function useTweak(key: string, initial: number, options?: TweakOptions<number>): [number, Dispatch<SetStateAction<number>>];
declare function useTweak(key: string, initial: boolean, options?: TweakOptions<boolean>): [boolean, Dispatch<SetStateAction<boolean>>];
declare function useTweak(key: string, initial: string, options?: TweakOptions<string>): [string, Dispatch<SetStateAction<string>>];
/** Snapshot of every mounted tweak, keyed by label. Same data as the panel's Copy button. */
declare function getTweakValues(): Record<string, TweakValue>;

export { type TweakOptions, type TweakValue, getTweakValues, useTweak };
