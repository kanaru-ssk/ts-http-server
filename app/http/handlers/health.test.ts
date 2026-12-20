import { env } from "cloudflare:workers";
import { expect, test } from "vite-plus/test";
import app from "../../index.ts";
import { createAccessContext } from "../../testing/access-context.ts";

test("GET /health は認証なしで 200 を返す", async () => {
  const res = await app.request("/health", {}, env, createAccessContext());

  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ status: "ok" });
});

test("/health 以外は、未定義のルートでも認証を必要とする", async () => {
  const res = await app.request("/unknown", {}, env, createAccessContext());

  expect(res.status).toBe(401);
  expect(await res.json()).toEqual({ error: "UNAUTHORIZED" });
});
