export type TweakValue = number | string | boolean;

export interface TweakOptions<T extends TweakValue = TweakValue> {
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

export interface TweakEntry {
  key: string;
  value: TweakValue;
  initial: TweakValue;
  options: TweakOptions;
  refs: number;
  order: number;
}

type Listener = () => void;

const entries = new Map<string, TweakEntry>();
const listeners = new Set<Listener>();
let snapshot: TweakEntry[] = [];
let counter = 0;
/** Last value of an unregistered tweak, so StrictMode / Fast Refresh remounts keep it. */
const memory = new Map<string, { initial: TweakValue; value: TweakValue; order: number }>();

function emit() {
  snapshot = [...entries.values()].sort((a, b) => a.order - b.order);
  listeners.forEach((l) => l());
}

export const store = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => snapshot,
  /** Current value, falling back to a remembered value before (re)registration. */
  read(key: string, initial: TweakValue): TweakValue {
    const e = entries.get(key);
    if (e) return e.value;
    const m = memory.get(key);
    return m && Object.is(m.initial, initial) ? m.value : initial;
  },
  register(key: string, initial: TweakValue, options: TweakOptions) {
    const existing = entries.get(key);
    if (existing) {
      existing.refs++;
      existing.options = options;
      return;
    }
    const remembered = memory.get(key);
    const value = remembered && Object.is(remembered.initial, initial) ? remembered.value : initial;
    const order = remembered ? remembered.order : counter++;
    entries.set(key, { key, value, initial, options, refs: 1, order });
    emit();
  },
  unregister(key: string) {
    const e = entries.get(key);
    if (!e) return;
    if (--e.refs <= 0) {
      memory.set(key, { initial: e.initial, value: e.value, order: e.order });
      entries.delete(key);
      emit();
    }
  },
  set(key: string, value: TweakValue) {
    const e = entries.get(key);
    if (!e || Object.is(e.value, value)) return;
    entries.set(key, { ...e, value });
    emit();
  },
  reset(key?: string) {
    for (const e of entries.values()) {
      if (key === undefined || e.key === key) entries.set(e.key, { ...e, value: e.initial });
    }
    emit();
  },
  values(): Record<string, TweakValue> {
    return Object.fromEntries(snapshot.map((e) => [e.key, e.value]));
  },
};
