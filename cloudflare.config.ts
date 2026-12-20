import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./app/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "ts-http-server",
    compatibilityDate: "2026-12-10",
    entrypoint,
    access: {
      dev: {
        aud: "ts-http-server-dev",
        identity: { user_uuid: "00000000-0000-4000-8000-000000000001", email: "dev@example.com" },
      },
    },
    env: {
      DB: bindings.d1({
        id: "c020574a-5623-407b-be0c-cd192bab9545",
        name: "local-db-ts-http-server",
      }),
    },
  },
});
