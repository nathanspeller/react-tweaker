"use client";
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  getTweakValues: () => getTweakValues,
  useTweak: () => useTweak
});
module.exports = __toCommonJS(index_exports);
var import_react3 = require("react");

// src/store.ts
var entries = /* @__PURE__ */ new Map();
var listeners = /* @__PURE__ */ new Set();
var snapshot = [];
var counter = 0;
var memory = /* @__PURE__ */ new Map();
function emit() {
  snapshot = [...entries.values()].sort((a, b) => a.order - b.order);
  listeners.forEach((l) => l());
}
var store = {
  subscribe(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => snapshot,
  /** Current value, falling back to a remembered value before (re)registration. */
  read(key, initial) {
    const e = entries.get(key);
    if (e) return e.value;
    const m = memory.get(key);
    return m && Object.is(m.initial, initial) ? m.value : initial;
  },
  register(key, initial, options) {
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
  unregister(key) {
    const e = entries.get(key);
    if (!e) return;
    if (--e.refs <= 0) {
      memory.set(key, { initial: e.initial, value: e.value, order: e.order });
      entries.delete(key);
      emit();
    }
  },
  set(key, value) {
    const e = entries.get(key);
    if (!e || Object.is(e.value, value)) return;
    entries.set(key, { ...e, value });
    emit();
  },
  reset(key) {
    for (const e of entries.values()) {
      if (key === void 0 || e.key === key) entries.set(e.key, { ...e, value: e.initial });
    }
    emit();
  },
  values() {
    return Object.fromEntries(snapshot.map((e) => [e.key, e.value]));
  }
};

// src/mount.ts
var import_react2 = require("react");
var import_client = require("react-dom/client");

// src/Panel.tsx
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var POS_KEY = "react-tweaker:position";
var COLLAPSED_KEY = "react-tweaker:collapsed";
var WIDTH = 300;
var HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
function loadPos() {
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY) ?? "");
    if (typeof p?.x === "number" && typeof p?.y === "number") return clamp(p);
  } catch {
  }
  return { x: window.innerWidth - WIDTH - 16, y: 16 };
}
function clamp(p) {
  return {
    x: Math.min(Math.max(0, p.x), Math.max(0, window.innerWidth - 80)),
    y: Math.min(Math.max(0, p.y), Math.max(0, window.innerHeight - 32))
  };
}
function Panel() {
  const entries2 = (0, import_react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
  const [pos, setPos] = (0, import_react.useState)(loadPos);
  const [collapsed, setCollapsed] = (0, import_react.useState)(() => localStorage.getItem(COLLAPSED_KEY) === "1");
  const [copied, setCopied] = (0, import_react.useState)(false);
  const drag = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => {
    localStorage.setItem(POS_KEY, JSON.stringify(pos));
  }, [pos]);
  (0, import_react.useEffect)(() => {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
  }, [collapsed]);
  (0, import_react.useEffect)(() => {
    const onResize = () => setPos((p) => clamp(p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
  };
  const onPointerMove = (e) => {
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
  if (entries2.length === 0) return null;
  const groups = /* @__PURE__ */ new Map();
  for (const e of entries2) {
    const g = e.options.group ?? "";
    groups.set(g, [...groups.get(g) ?? [], e]);
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { ...s.panel, left: pos.x, top: pos.y }, "data-react-tweaker-panel": "", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "div",
      {
        style: s.header,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
        onDoubleClick: () => setCollapsed((c) => !c),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: s.grip, "aria-hidden": true, children: "\u283F" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: s.title, children: "Tweaks" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { style: s.btn, onClick: copy, title: "Copy all values as JSON", children: copied ? "Copied" : "Copy" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { style: s.btn, onClick: () => store.reset(), title: "Reset all to initial values", children: "Reset" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              style: s.btn,
              onClick: () => setCollapsed((c) => !c),
              title: collapsed ? "Expand" : "Collapse",
              "aria-label": collapsed ? "Expand" : "Collapse",
              children: collapsed ? "\u25B8" : "\u25BE"
            }
          )
        ]
      }
    ),
    !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: s.body, children: [...groups].map(([group, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      group && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: s.group, children: group }),
      items.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { entry: e }, e.key))
    ] }, group || "_")) })
  ] });
}
function Row({ entry }) {
  const { key, value, initial, options } = entry;
  const changed = !Object.is(value, initial);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: s.row, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "label",
      {
        style: { ...s.label, color: changed ? "#8ab4ff" : "#c8c8c8" },
        title: changed ? `${key} (initial: ${String(initial)})` : key,
        children: key
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: s.control, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Control, { entry }),
      options.unit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: s.unit, children: options.unit })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        style: { ...s.reset, visibility: changed ? "visible" : "hidden" },
        onClick: () => store.reset(key),
        title: `Reset ${key} to ${String(initial)}`,
        "aria-label": `Reset ${key}`,
        tabIndex: changed ? 0 : -1,
        children: "\u21BA"
      }
    )
  ] });
}
function Control({ entry }) {
  const { key, value, initial, options } = entry;
  const set = (v) => store.set(key, v);
  if (options.options) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "select",
      {
        style: s.input,
        value: String(value),
        onChange: (e) => {
          const picked = options.options.find((o) => String(o) === e.target.value);
          if (picked !== void 0) set(picked);
        },
        children: options.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: String(o), children: String(o) }, String(o)))
      }
    );
  }
  if (typeof value === "boolean") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: value, onChange: (e) => set(e.target.checked) });
  }
  if (typeof value === "number") {
    const { min, max, step } = numberRange(initial, options);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "input",
        {
          type: "range",
          style: s.range,
          min,
          max,
          step,
          value,
          onChange: (e) => set(Number(e.target.value))
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "input",
        {
          type: "number",
          style: s.number,
          step,
          value,
          onChange: (e) => {
            if (e.target.value !== "" && !Number.isNaN(e.target.valueAsNumber)) set(e.target.valueAsNumber);
          }
        }
      )
    ] });
  }
  if (options.color || HEX.test(String(initial))) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "input",
        {
          type: "color",
          style: s.color,
          value: HEX.test(value) ? expandHex(value) : "#000000",
          onChange: (e) => set(e.target.value)
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { style: s.input, value, onChange: (e) => set(e.target.value) })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { style: s.input, value, onChange: (e) => set(e.target.value) });
}
function numberRange(initial, o) {
  const isInt = Number.isInteger(initial);
  const unit = initial >= 0 && initial <= 1 && !isInt;
  const span = unit ? 1 : initial === 0 ? 100 : Math.abs(initial) * 3;
  return {
    min: o.min ?? (initial < 0 ? -span : 0),
    max: o.max ?? span,
    step: o.step ?? (isInt ? 1 : 0.01)
  };
}
function expandHex(h) {
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
}
var font = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
var s = {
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
    userSelect: "none"
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 8px",
    cursor: "grab",
    touchAction: "none",
    borderBottom: "1px solid rgba(255,255,255,0.08)"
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
    cursor: "pointer"
  },
  body: { padding: "6px 10px 10px", overflowY: "auto" },
  group: {
    margin: "8px 0 2px",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    opacity: 0.55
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
    padding: "2px 4px"
  },
  input: {
    flex: 1,
    minWidth: 0,
    font: "inherit",
    color: "#e4e4e7",
    background: "#27272a",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 4,
    padding: "3px 6px"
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
    cursor: "pointer"
  },
  color: { width: 26, height: 22, padding: 0, border: "none", background: "none", cursor: "pointer" }
};

// src/mount.ts
var users = 0;
var root = null;
var host = null;
var teardown;
function retainPanel() {
  if (typeof document === "undefined") return () => {
  };
  users++;
  clearTimeout(teardown);
  if (!root) {
    host = document.createElement("div");
    host.setAttribute("data-react-tweaker", "");
    document.body.appendChild(host);
    root = (0, import_client.createRoot)(host);
    root.render((0, import_react2.createElement)(Panel));
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    users--;
    if (users > 0) return;
    teardown = setTimeout(() => {
      if (users > 0 || !root) return;
      root.unmount();
      host?.remove();
      root = null;
      host = null;
    }, 0);
  };
}

// src/index.ts
var isProduction = false;
try {
  isProduction = process.env.NODE_ENV === "production";
} catch {
}
function useTweak(key, initial, options = {}) {
  const optionsRef = (0, import_react3.useRef)(options);
  optionsRef.current = options;
  (0, import_react3.useEffect)(() => {
    if (isProduction) return;
    store.register(key, initial, optionsRef.current);
    const release = retainPanel();
    return () => {
      store.unregister(key);
      release();
    };
  }, [key, initial]);
  const value = (0, import_react3.useSyncExternalStore)(
    store.subscribe,
    () => store.read(key, initial),
    () => initial
  );
  const setValue = (0, import_react3.useCallback)(
    (next) => {
      const prev = store.read(key, initial);
      store.set(key, typeof next === "function" ? next(prev) : next);
    },
    [key, initial]
  );
  return [value, setValue];
}
function getTweakValues() {
  return store.values();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getTweakValues,
  useTweak
});
