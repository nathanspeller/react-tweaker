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

export type { TweakValue as T, TweakOptions as a };
