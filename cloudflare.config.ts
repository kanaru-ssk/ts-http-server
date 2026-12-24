import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./app/index.ts" with { type: "cf-worker" };
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  worker: {
    name: "ts-http-server",
    compatibilityDate: "2026-12-10",
    entrypoint,
    // 先に Cloudflare Access で保護してから指定する。
    // domains: ["example.com"],
    workersDev: false,
    previewUrls: false,
    access: {
      dev: {
        aud: "ts-http-server-dev",
        identity: { user_uuid: "00000000-0000-4000-8000-000000000001", email: "dev@example.com" },
      },
    },
    env: {
      DB: bindings.d1({
        id: pkg.config.d1DatabaseId,
        name: "ts-http-server",
      }),
      // namespace は、同じアカウントのほかの Worker と重複させない。period は 10 か 60 のみ。
      RATE_LIMITER: bindings.rateLimit({
        namespace: "1007",
        simple: { limit: 60, period: 60 },
      }),
    },
    observability: {
      enabled: true,
    },
  },
});
