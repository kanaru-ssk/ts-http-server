import { applyD1Migrations, type D1Migration } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeAll, beforeEach, describe, expect, test } from "vite-plus/test";
import app from "../../index.ts";
import { createAccessContext } from "../../test/access.ts";
import { insertUser } from "../../test/user.ts";

/** vitest.config.ts で追加しているバインディング */
const testEnv = env as typeof env & { TEST_MIGRATIONS: D1Migration[] };

const EMAIL = "user@example.com";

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
  await insertUser({ id: "00000000-0000-4000-8000-0000000000a1", email: EMAIL });
});

describe("Cloudflare Access の認証", () => {
  test.for([EMAIL, "User@Example.com"])("登録済みの %s なら 200 を返す", async (email) => {
    const res = await listTasks({ email });

    expect(res.status).toBe(200);
  });

  test("未登録のユーザーなら 403 と USER_NOT_REGISTERED を返し、登録しない", async () => {
    const res = await listTasks({ email: "unknown@example.com" });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "USER_NOT_REGISTERED" });
    expect(await countUsers()).toBe(1);
  });

  test.for<[string, CloudflareAccessIdentity | undefined]>([
    ["Access で認証されていない", undefined],
    ["email がない", {}],
    ["email の形式が不正", { email: "invalid" }],
  ])("%sなら 401 と UNAUTHORIZED を返す", async ([, identity]) => {
    const res = await listTasks(identity);

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "UNAUTHORIZED" });
  });
});
