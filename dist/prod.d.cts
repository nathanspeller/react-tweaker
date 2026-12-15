import * as react from 'react';
export { a as TweakOptions, T as TweakValue } from './store-8mV-M91d.cjs';

declare function useTweak<T>(_key: string, initial: T, _options?: unknown): [T, react.Dispatch<react.SetStateAction<T>>];
declare function getTweakValues(): Record<string, never>;

export { getTweakValues, useTweak };
