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
  /** Internal: append unit in Copy/values() output (used by useTweakCSS). */
  formatUnit?: boolean;
}

export interface TweakEntry {
  id: string;
  key: string;
  value: TweakValue;
  initial: TweakValue;
  options: TweakOptions;
  refs: number;
  order: number;
}

export function entryId(key: string, group?: string): string {
  return group ? `${group} / ${key}` : key;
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
  read(id: string, initial: TweakValue): TweakValue {
    const e = entries.get(id);
    if (e) return e.value;
    const m = memory.get(id);
    return m && Object.is(m.initial, initial) ? m.value : initial;
  },
  register(id: string, key: string, initial: TweakValue, options: TweakOptions) {
    const existing = entries.get(id);
    if (existing) {
      existing.refs++;
      existing.options = options;
      return;
    }
    const remembered = memory.get(id);
    const value = remembered && Object.is(remembered.initial, initial) ? remembered.value : initial;
    const order = remembered ? remembered.order : counter++;
    entries.set(id, { id, key, value, initial, options, refs: 1, order });
    emit();
  },
  unregister(id: string) {
    const e = entries.get(id);
    if (!e) return;
    if (--e.refs <= 0) {
      memory.set(id, { initial: e.initial, value: e.value, order: e.order });
      entries.delete(id);
      emit();
    }
  },
  set(id: string, value: TweakValue) {
    const e = entries.get(id);
    if (!e || Object.is(e.value, value)) return;
    entries.set(id, { ...e, value });
    emit();
  },
  reset(id?: string) {
    for (const e of entries.values()) {
      if (id === undefined || e.id === id) entries.set(e.id, { ...e, value: e.initial });
    }
    emit();
  },
  values(): Record<string, TweakValue> {
    return Object.fromEntries(
      snapshot.map((e) => [
        e.id,
        e.options.formatUnit && e.options.unit && typeof e.value === "number"
          ? `${e.value}${e.options.unit}`
          : e.value,
      ]),
    );
  },
};
