import * as react from 'react';
import { CSSTweakRules, TweakSpec, TweakValues } from './index.cjs';
export { TweakOptions, TweakSpecItem, TweakValue } from './index.cjs';

declare function useTweak<T>(_key: string, initial: T, _options?: unknown): [T, react.Dispatch<react.SetStateAction<T>>];
declare function useTweaks<S extends TweakSpec>(spec: S, _group?: string): TweakValues<S>;
declare function useTweakCSS(_rules: CSSTweakRules): void;
declare function getTweakValues(): Record<string, never>;

export { CSSTweakRules, TweakSpec, TweakValues, getTweakValues, useTweak, useTweakCSS, useTweaks };
