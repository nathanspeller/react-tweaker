import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { store } from "./store";
import type { TweakEntry, TweakValue } from "./store";

const POS_KEY = "react-tweaker:position";
const COLLAPSED_KEY = "react-tweaker:collapsed";
const WIDTH = 300;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

type Pos = { x: number; y: number };

function loadPos(): Pos {
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY) ?? "");
    if (typeof p?.x === "number" && typeof p?.y === "number") return clamp(p);
  } catch {}
  return { x: window.innerWidth - WIDTH - 16, y: 16 };
}

function clamp(p: Pos): Pos {
  return {
    x: Math.min(Math.max(0, p.x), Math.max(0, window.innerWidth - 80)),
    y: Math.min(Math.max(0, p.y), Math.max(0, window.innerHeight - 32)),
  };
}

export function Panel() {
  const entries = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const [pos, setPos] = useState<Pos>(loadPos);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === "1");
  const [copied, setCopied] = useState(false);
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    localStorage.setItem(POS_KEY, JSON.stringify(pos));
  }, [pos]);
  useEffect(() => {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
  }, [collapsed]);
  useEffect(() => {
    const onResize = () => setPos((p) => clamp(p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    setPos(clamp({ x: e.clientX - drag.current.dx, y: e.clientY - drag.current.dy }));
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const copy = async () => {
    const text = JSON.stringify(store.values(), null, 2);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  if (entries.length === 0) return null;

  const groups = new Map<string, TweakEntry[]>();
  for (const e of entries) {
    const g = e.options.group ?? "";
    groups.set(g, [...(groups.get(g) ?? []), e]);
  }

  return (
    <div style={{ ...s.panel, left: pos.x, top: pos.y }} data-react-tweaker-panel="">
      <div
        style={s.header}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => setCollapsed((c) => !c)}
      >
        <span style={s.grip} aria-hidden>⠿</span>
        <span style={s.title}>Tweaks</span>
        <button style={s.btn} onClick={copy} title="Copy all values as JSON">
          {copied ? "Copied" : "Copy"}
        </button>
        <button style={s.btn} onClick={() => store.reset()} title="Reset all to initial values">
          Reset
        </button>
        <button
          style={s.btn}
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? "Expand" : "Collapse"}
          aria-label={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? "▸" : "▾"}
        </button>
      </div>
      {!collapsed && (
        <div style={s.body}>
          {[...groups].map(([group, items]) => (
            <div key={group || "_"}>
              {group && <div style={s.group}>{group}</div>}
              {items.map((e) => (
                <Row key={e.id} entry={e} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ entry }: { entry: TweakEntry }) {
  const { id, key, value, initial, options } = entry;
  const changed = !Object.is(value, initial);
  return (
    <div style={s.row}>
      <label
        style={{ ...s.label, color: changed ? "#8ab4ff" : "#c8c8c8" }}
        title={changed ? `${key} (initial: ${String(initial)})` : key}
      >
        {key}
      </label>
      <span style={s.control}>
        <Control entry={entry} />
        {options.unit && <span style={s.unit}>{options.unit}</span>}
      </span>
      <button
        style={{ ...s.reset, visibility: changed ? "visible" : "hidden" }}
        onClick={() => store.reset(id)}
        title={`Reset ${key} to ${String(initial)}`}
        aria-label={`Reset ${key}`}
        tabIndex={changed ? 0 : -1}
      >
        ↺
      </button>
    </div>
  );
}

function Control({ entry }: { entry: TweakEntry }) {
  const { id, value, initial, options } = entry;
  const set = (v: TweakValue) => store.set(id, v);

  if (options.options) {
    return (
      <select
        style={s.input}
        value={String(value)}
        onChange={(e) => {
          const picked = options.options!.find((o) => String(o) === e.target.value);
          if (picked !== undefined) set(picked);
        }}
      >
        {options.options.map((o) => (
          <option key={String(o)} value={String(o)}>
            {String(o)}
          </option>
        ))}
      </select>
    );
  }

  if (typeof value === "boolean") {
    return <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} />;
  }

  if (typeof value === "number") {
    const { min, max, step } = numberRange(initial as number, options);
    return (
      <>
        <input
          type="range"
          style={s.range}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => set(Number(e.target.value))}
        />
        <input
          type="number"
          style={s.number}
          step={step}
          value={value}
          onChange={(e) => {
            if (e.target.value !== "" && !Number.isNaN(e.target.valueAsNumber)) set(e.target.valueAsNumber);
          }}
        />
      </>
    );
  }

  if (options.color || HEX.test(String(initial))) {
    return (
      <>
        <input
          type="color"
          style={s.color}
          value={HEX.test(value) ? expandHex(value) : "#000000"}
          onChange={(e) => set(e.target.value)}
        />
        <input style={s.input} value={value} onChange={(e) => set(e.target.value)} />
      </>
    );
  }

  return <input style={s.input} value={value} onChange={(e) => set(e.target.value)} />;
}

function numberRange(initial: number, o: { min?: number; max?: number; step?: number }) {
  const isInt = Number.isInteger(initial);
  const unit = initial >= 0 && initial <= 1 && !isInt;
  const span = unit ? 1 : initial === 0 ? 100 : Math.abs(initial) * 3;
  return {
    min: o.min ?? (initial < 0 ? -span : 0),
    max: o.max ?? span,
    step: o.step ?? (isInt ? 1 : 0.01),
  };
}

function expandHex(h: string) {
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
}

const font = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

const s: Record<string, CSSProperties> = {
  panel: {
    position: "fixed",
    zIndex: 2147483647,
    width: WIDTH,
    maxHeight: "calc(100vh - 16px)",
    display: "flex",
    flexDirection: "column",
    background: "rgba(24,24,27,0.96)",
    color: "#e4e4e7",
    font: `12px/1.4 ${font}`,
    borderRadius: 10,
    boxShadow: "0 10px 30px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.08)",
    overflow: "hidden",
    userSelect: "none",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 8px",
    cursor: "grab",
    touchAction: "none",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  grip: { opacity: 0.5 },
  title: { flex: 1, fontWeight: 600 },
  btn: {
    font: "inherit",
    color: "#e4e4e7",
    background: "rgba(255,255,255,0.08)",
    border: "none",
    borderRadius: 5,
    padding: "2px 7px",
    cursor: "pointer",
  },
  body: { padding: "6px 10px 10px", overflowY: "auto" },
  group: {
    margin: "8px 0 2px",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    opacity: 0.55,
  },
  row: { display: "flex", alignItems: "center", gap: 8, minHeight: 26 },
  label: { width: 96, flexShrink: 0, lineHeight: 1.2, padding: "3px 0", overflowWrap: "anywhere" },
  control: { flex: 1, display: "flex", alignItems: "center", gap: 6, minWidth: 0 },
  range: { flex: 1, minWidth: 0, accentColor: "#8ab4ff" },
  number: {
    width: 52,
    font: "inherit",
    color: "#e4e4e7",
    background: "#27272a",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 4,
    padding: "2px 4px",
  },
  input: {
    flex: 1,
    minWidth: 0,
    font: "inherit",
    color: "#e4e4e7",
    background: "#27272a",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 4,
    padding: "3px 6px",
  },
  unit: { opacity: 0.6, flexShrink: 0 },
  reset: {
    width: 18,
    height: 18,
    flexShrink: 0,
    padding: 0,
    font: "inherit",
    lineHeight: "18px",
    color: "#e4e4e7",
    background: "rgba(255,255,255,0.08)",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
  },
  color: { width: 26, height: 22, padding: 0, border: "none", background: "none", cursor: "pointer" },
};
