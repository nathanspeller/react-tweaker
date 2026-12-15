"use client";

// src/prod.ts
import { useState } from "react";
function useTweak(_key, initial, _options) {
  return useState(initial);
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
export {
  getTweakValues,
  useTweak,
  useTweakCSS,
  useTweaks
};
