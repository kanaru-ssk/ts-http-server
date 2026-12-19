import { defineConfig } from "cf/config";
import * as entrypoint from "./app/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "ts-http-server",
    compatibilityDate: "2026-12-10",
    entrypoint,
  },
});
