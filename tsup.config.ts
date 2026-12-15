import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/prod.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  external: ["react", "react-dom"],
  // Next.js App Router: the hook must run in a client component.
  banner: { js: '"use client";' },
});
