import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/main.ts"],
  format: "esm",
  platform: "node",
  target: "node22",
  // Workspace packages ship TypeScript sources, so they are bundled in.
  noExternal: [/^@kamba\//],
  clean: true,
});
