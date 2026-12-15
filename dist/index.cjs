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
  useTweak: () => useTweak,
  useTweakCSS: () => useTweakCSS,
  useTweaks: () => useTweaks
});
module.exports = __toCommonJS(index_exports);
var import_react3 = require("react");

// src/store.ts
function entryId(key, group) {
  return group ? `${group} / ${key}` : key;
}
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
  read(id, initial) {
    const e = entries.get(id);
    if (e) return e.value;
    const m = memory.get(id);
    return m && Object.is(m.initial, initial) ? m.value : initial;
  },
  register(id, key, initial, options) {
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
  unregister(id) {
    const e = entries.get(id);
    if (!e) return;
    if (--e.refs <= 0) {
      memory.set(id, { initial: e.initial, value: e.value, order: e.order });
      entries.delete(id);
      emit();
    }
  },
  set(id, value) {
    const e = entries.get(id);
    if (!e || Object.is(e.value, value)) return;
    entries.set(id, { ...e, value });
    emit();
  },
  reset(id) {
    for (const e of entries.values()) {
      if (id === void 0 || e.id === id) entries.set(e.id, { ...e, value: e.initial });
    }
    emit();
  },
  values() {
    return Object.fromEntries(
      snapshot.map((e) => [
        e.id,
        e.options.formatUnit && e.options.unit && typeof e.value === "number" ? `${e.value}${e.options.unit}` : e.value
      ])
    );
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
      items.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { entry: e }, e.id))
    ] }, group || "_")) })
  ] });
}
function Row({ entry }) {
  const { id, key, value, initial, options } = entry;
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
        onClick: () => store.reset(id),
        title: `Reset ${key} to ${String(initial)}`,
        "aria-label": `Reset ${key}`,
        tabIndex: changed ? 0 : -1,
        children: "\u21BA"
      }
    )
  ] });
}
function Control({ entry }) {
  const { id, value, initial, options } = entry;
  const set = (v) => store.set(id, v);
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
var CSS_UNIT_RE = /^(-?\d*\.?\d+)(px|rem|em|%|vh|vw|vmin|vmax|ch|s|ms|deg)$/;
var UNITLESS_CSS = /* @__PURE__ */ new Set([
  "opacity",
  "z-index",
  "font-weight",
  "line-height",
  "flex",
  "flex-grow",
  "flex-shrink",
  "order",
  "scale"
]);
function toKebab(prop) {
  return prop.startsWith("--") ? prop : prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}
function unpackItem(item) {
  return Array.isArray(item) ? [item[0], item[1] ?? {}] : [item, {}];
}
var cssBindings = /* @__PURE__ */ new Map();
var styleEl = null;
var unsubCss = null;
function renderCSS() {
  if (!styleEl) return;
  const bySelector = /* @__PURE__ */ new Map();
  for (const b of cssBindings.values()) {
    const val = store.read(b.id, b.initial);
    const formatted = typeof val === "number" && b.unit ? `${val}${b.unit}` : String(val);
    const decls = bySelector.get(b.selector);
    const decl = `  ${b.cssProp}: ${formatted};`;
    if (decls) decls.push(decl);
    else bySelector.set(b.selector, [decl]);
  }
  let css = "";
  for (const [sel, decls] of bySelector) {
    css += `${sel} {
${decls.join("\n")}
}
`;
  }
  styleEl.textContent = css;
}
function retainCSSBinding(binding) {
  const k = `${binding.selector}\0${binding.cssProp}`;
  const existing = cssBindings.get(k);
  if (existing) {
    existing.refs++;
  } else {
    cssBindings.set(k, { ...binding, refs: 1 });
  }
  if (!styleEl && typeof document !== "undefined") {
    styleEl = document.createElement("style");
    styleEl.setAttribute("data-react-tweaker-css", "");
    document.head.appendChild(styleEl);
    unsubCss = store.subscribe(renderCSS);
  }
  renderCSS();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const b = cssBindings.get(k);
    if (!b) return;
    if (--b.refs <= 0) cssBindings.delete(k);
    if (cssBindings.size === 0) {
      unsubCss?.();
      unsubCss = null;
      styleEl?.remove();
      styleEl = null;
    } else {
      renderCSS();
    }
  };
}
function useTweak(key, initial, options = {}) {
  const optionsRef = (0, import_react3.useRef)(options);
  optionsRef.current = options;
  const id = entryId(key, options.group);
  (0, import_react3.useEffect)(() => {
    if (isProduction) return;
    store.register(id, key, initial, optionsRef.current);
    const release = retainPanel();
    return () => {
      store.unregister(id);
      release();
    };
  }, [id, key, initial]);
  const value = (0, import_react3.useSyncExternalStore)(
    store.subscribe,
    () => store.read(id, initial),
    () => initial
  );
  const setValue = (0, import_react3.useCallback)(
    (next) => {
      const prev = store.read(id, initial);
      store.set(id, typeof next === "function" ? next(prev) : next);
    },
    [id, initial]
  );
  return [value, setValue];
}
function useTweaks(spec, group) {
  const specRef = (0, import_react3.useRef)(spec);
  specRef.current = spec;
  const cacheRef = (0, import_react3.useRef)(null);
  const sig = Object.keys(spec).join("\0");
  (0, import_react3.useEffect)(() => {
    if (isProduction) return;
    const ids = [];
    for (const [key, item] of Object.entries(specRef.current)) {
      const [initial, rawOpts] = unpackItem(item);
      const opts = group && !rawOpts.group ? { ...rawOpts, group } : rawOpts;
      const id = entryId(key, opts.group);
      store.register(id, key, initial, opts);
      ids.push(id);
    }
    const release = retainPanel();
    return () => {
      for (const id of ids) store.unregister(id);
      release();
    };
  }, [sig, group]);
  const getSnapshot = () => {
    const prev = cacheRef.current;
    let changed = !prev;
    const next = {};
    for (const [key, item] of Object.entries(specRef.current)) {
      const [initial, rawOpts] = unpackItem(item);
      const opts = group && !rawOpts.group ? { ...rawOpts, group } : rawOpts;
      const id = entryId(key, opts.group);
      const val = store.read(id, initial);
      next[key] = val;
      if (prev && !Object.is(prev[key], val)) changed = true;
    }
    if (!changed && prev && Object.keys(prev).length === Object.keys(next).length) {
      return prev;
    }
    cacheRef.current = next;
    return next;
  };
  const getServerSnapshot = () => {
    const next = {};
    for (const [key, item] of Object.entries(specRef.current)) {
      next[key] = unpackItem(item)[0];
    }
    return next;
  };
  return (0, import_react3.useSyncExternalStore)(store.subscribe, getSnapshot, getServerSnapshot);
}
function useTweakCSS(rules) {
  const rulesRef = (0, import_react3.useRef)(rules);
  rulesRef.current = rules;
  const sig = Object.entries(rules).map(([sel, decls]) => `${sel}:${Object.keys(decls).join(",")}`).join(";");
  (0, import_react3.useEffect)(() => {
    if (isProduction) return;
    const cleanups = [];
    for (const [selector, decls] of Object.entries(rulesRef.current)) {
      for (const [prop, item] of Object.entries(decls)) {
        const [rawInitial, rawOpts] = unpackItem(item);
        const cssProp = toKebab(prop);
        const group = rawOpts.group ?? selector;
        let initial = rawInitial;
        let unit = rawOpts.unit ?? "";
        if (typeof rawInitial === "string") {
          const m = CSS_UNIT_RE.exec(rawInitial.trim());
          if (m) {
            initial = Number(m[1]);
            unit = unit || m[2];
          }
        } else if (typeof rawInitial === "number" && !unit && !UNITLESS_CSS.has(cssProp)) {
          unit = "px";
        }
        const opts = {
          ...rawOpts,
          group,
          unit: unit || void 0,
          formatUnit: Boolean(unit)
        };
        const id = entryId(cssProp, group);
        store.register(id, cssProp, initial, opts);
        const releaseCss = retainCSSBinding({ selector, cssProp, id, initial, unit });
        cleanups.push(() => {
          releaseCss();
          store.unregister(id);
        });
      }
    }
    const releasePanel = retainPanel();
    return () => {
      for (const fn of cleanups) fn();
      releasePanel();
    };
  }, [sig]);
}
function getTweakValues() {
  return store.values();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getTweakValues,
  useTweak,
  useTweakCSS,
  useTweaks
});
