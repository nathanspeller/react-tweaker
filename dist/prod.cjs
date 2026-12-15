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

// src/prod.ts
var prod_exports = {};
__export(prod_exports, {
  getTweakValues: () => getTweakValues,
  useTweak: () => useTweak,
  useTweakCSS: () => useTweakCSS,
  useTweaks: () => useTweaks
});
module.exports = __toCommonJS(prod_exports);
var import_react = require("react");
function useTweak(_key, initial, _options) {
  return (0, import_react.useState)(initial);
}
function useTweaks(spec, _group) {
  const out = {};
  for (const k in spec) {
    const v = spec[k];
    out[k] = Array.isArray(v) ? v[0] : v;
  }
  return out;
}
function useTweakCSS(_rules) {
}
function getTweakValues() {
  return {};
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  getTweakValues,
  useTweak,
  useTweakCSS,
  useTweaks
});
