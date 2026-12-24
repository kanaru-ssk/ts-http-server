import { applyD1Migrations, type D1Migration } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeAll, describe, expect, test, vi } from "vite-plus/test";
import app from "../app.ts";
import { createAccessContext } from "../../testing/access-context.ts";
import { insertUser } from "../../testing/user.ts";

/** vitest.config.ts で追加しているバインディング */
const testEnv = env as typeof env & { TEST_MIGRATIONS: D1Migration[] };

const USER = { id: "00000000-0000-4000-8000-0000000000a1" };

beforeAll(async () => {
  await applyD1Migrations(env.DB, testEnv.TEST_MIGRATIONS);
  await insertUser(USER);
});

describe("エラー応答", () => {
  const post = async (body: string, contentType = "application/json") =>
    app.request(
      "/api/v1/task/get",
      {
        method: "POST",
        headers: {
          "Content-Type": contentType,
        },
        body,
      },
      env,
      createAccessContext({ user_uuid: USER.id }),
    );

  test("JSON の構文エラーなら 400 と INVALID_REQUEST を返す", async () => {
    const res = await post("{");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_REQUEST" });
  });

  test("本文がオブジェクトでなければ 400 と INVALID_REQUEST を返す", async () => {
    const res = await post("null");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_REQUEST" });
  });

  test("CSRF と判定されれば 403 と FORBIDDEN を返す", async () => {
    const res = await post("id=1", "application/x-www-form-urlencoded");

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "FORBIDDEN" });
  });

  test("4xx はスタックトレースを含めず、エラーコードとパスだけをログに残す", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    await post("{");

    expect(warn.mock.calls).toEqual([
      [{ status: 400, error: "INVALID_REQUEST", method: "POST", path: "/api/v1/task/get" }],
    ]);
    warn.mockRestore();
  });

  test("API の未定義のルートなら 404 と NOT_FOUND を返す", async () => {
    const res = await app.request(
      "/api/unknown",
      {},
      env,
      createAccessContext({ user_uuid: USER.id }),
    );

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "NOT_FOUND" });
  });

  test("API 以外のエラーは HTML で返す", async () => {
    const res = await app.request("/unknown", {}, env, createAccessContext({ user_uuid: USER.id }));

    expect(res.status).toBe(404);
    expect(res.headers.get("Content-Type")).toContain("text/html");
    expect(await res.text()).toContain("NOT_FOUND");
  });
});
