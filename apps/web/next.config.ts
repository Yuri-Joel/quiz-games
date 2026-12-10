import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");

const config: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@kamba/shared"],
  // Self-contained server for the cPanel Node app (Passenger).
  output: "standalone",
  outputFileTracingRoot: root,
};

export default config;
