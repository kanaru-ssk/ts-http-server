import { env } from "cloudflare:workers";
import { Hono } from "hono";
import { describe, expect, test } from "vite-plus/test";
import type { AuthedEnv } from "../factory.ts";
import { errorHandler } from "../handlers/error-handler.ts";
import { createAccessContext } from "../../testing/access-context.ts";
import { accessMiddleware } from "./access.ts";

const USER_ID = "00000000-0000-4000-8000-0000000000a1";

/** accessMiddleware が context に入れた userId を返すだけのアプリ */
const app = new Hono<AuthedEnv>()
  .use(accessMiddleware)
  .get("/", (c) => c.json({ userId: c.var.userId }))
  .onError(errorHandler);

const request = async (identity?: CloudflareAccessIdentity) =>
  app.request("/", {}, env, createAccessContext(identity));

describe("Cloudflare Access の認証", () => {
  test("user_uuid を userId として context に入れる", async () => {
    const res = await request({ user_uuid: USER_ID, email: "user@example.com" });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ userId: USER_ID });
  });

  test("users を参照しないため、DB がなくても通す", async () => {
    const res = await app.request("/", {}, {}, createAccessContext({ user_uuid: USER_ID }));

    expect(res.status).toBe(200);
  });

  test.for<[string, CloudflareAccessIdentity | undefined]>([
    ["Access で認証されていない", undefined],
    ["user_uuid がない", { email: "user@example.com" }],
    ["user_uuid の形式が不正", { user_uuid: "invalid" }],
  ])("%sなら 401 と UNAUTHORIZED を返す", async ([, identity]) => {
    const res = await request(identity);

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "UNAUTHORIZED" });
  });
});
