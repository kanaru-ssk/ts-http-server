import { applyD1Migrations, type D1Migration } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeAll, beforeEach, describe, expect, test } from "vite-plus/test";
import app from "../../index.ts";
import { createAccessContext } from "../../test/access.ts";
import { insertUser } from "../../test/user.ts";

/** vitest.config.ts で追加しているバインディング */
const testEnv = env as typeof env & { TEST_MIGRATIONS: D1Migration[] };

const USER_ID = "00000000-0000-4000-8000-0000000000a1";

const listTasks = async (identity?: CloudflareAccessIdentity) =>
  app.request(
    "/api/v1/task/list",
    { method: "POST", headers: { "Content-Type": "application/json" } },
    env,
    createAccessContext(identity),
  );

const countUsers = () => env.DB.prepare("SELECT COUNT(*) AS count FROM users").first("count");

beforeAll(async () => {
  await applyD1Migrations(env.DB, testEnv.TEST_MIGRATIONS);
});

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM users").run();
  await insertUser({ id: USER_ID });
});

describe("Cloudflare Access の認証", () => {
  test("登録済みの user_uuid なら 200 を返す", async () => {
    const res = await listTasks({ user_uuid: USER_ID, email: "user@example.com" });

    expect(res.status).toBe(200);
  });

  test("メールアドレスが変わっても、user_uuid が同じなら 200 を返す", async () => {
    const res = await listTasks({ user_uuid: USER_ID, email: "renamed@example.com" });

    expect(res.status).toBe(200);
  });

  test("未登録の user_uuid なら 403 と USER_NOT_REGISTERED を返し、登録しない", async () => {
    const res = await listTasks({ user_uuid: "00000000-0000-4000-8000-0000000000ff" });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "USER_NOT_REGISTERED" });
    expect(await countUsers()).toBe(1);
  });

  test.for<[string, CloudflareAccessIdentity | undefined]>([
    ["Access で認証されていない", undefined],
    ["user_uuid がない", { email: "user@example.com" }],
    ["user_uuid の形式が不正", { user_uuid: "invalid" }],
  ])("%sなら 401 と UNAUTHORIZED を返す", async ([, identity]) => {
    const res = await listTasks(identity);

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "UNAUTHORIZED" });
  });
});
