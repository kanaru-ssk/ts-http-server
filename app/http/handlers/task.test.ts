import { applyD1Migrations, type D1Migration } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeAll, describe, expect, test } from "vite-plus/test";
import app from "../../index.ts";

/** vitest.config.ts で追加しているバインディング */
const testEnv = env as typeof env & { TEST_MIGRATIONS: D1Migration[] };

const TASK_ID = "00000000-0000-4000-8000-000000000001";
const UNKNOWN_TASK_ID = "00000000-0000-4000-8000-000000000002";

beforeAll(async () => {
  await applyD1Migrations(env.DB, testEnv.TEST_MIGRATIONS);
  await env.DB.prepare(
    "INSERT INTO tasks (id, name, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(TASK_ID, "牛乳を買う", "todo", 1000, 2000)
    .run();
});

describe("POST /api/v1/task/get", () => {
  const getTask = (body: unknown) =>
    app.request(
      "/api/v1/task/get",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
      env,
    );

  test("task があれば 200 で返す", async () => {
    const res = await getTask({ id: TASK_ID });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      task: {
        id: TASK_ID,
        name: "牛乳を買う",
        status: "todo",
        createdAt: 1000,
        updatedAt: 2000,
      },
    });
  });

  test("id が UUID でなければ 400 と INVALID_TASK_ID を返す", async () => {
    const res = await getTask({ id: "1" });

    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({
      error: "INVALID_TASK_ID",
    });
  });

  test("task がなければ 404 と TASK_NOT_FOUND を返す", async () => {
    const res = await getTask({ id: UNKNOWN_TASK_ID });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "TASK_NOT_FOUND" });
  });
});
