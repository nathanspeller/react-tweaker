"use client";

// src/prod.ts
import { useState } from "react";
function useTweak(_key, initial, _options) {
  return useState(initial);
}
function getTweakValues() {
  return {};
}
export {
  getTweakValues,
  useTweak
};
