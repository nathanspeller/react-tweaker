import { createElement } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { Panel } from "./Panel";

let users = 0;
let root: Root | null = null;
let host: HTMLElement | null = null;
let teardown: ReturnType<typeof setTimeout> | undefined;

/**
 * Mount the panel in its own React root on document.body. Returns a release
 * function; the panel is removed once nothing holds it. Teardown is deferred a
 * tick so StrictMode's mount→unmount→mount doesn't flash the panel.
 */
export function retainPanel(): () => void {
  if (typeof document === "undefined") return () => {};
  users++;
  clearTimeout(teardown);
  if (!root) {
    host = document.createElement("div");
    host.setAttribute("data-react-tweaker", "");
    document.body.appendChild(host);
    root = createRoot(host);
    root.render(createElement(Panel));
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
