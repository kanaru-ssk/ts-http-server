import { applyD1Migrations, type D1Migration } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeAll, beforeEach, describe, expect, test } from "vite-plus/test";
import app from "../../index.ts";
import { createAccessContext } from "../../test/access.ts";
import { insertUser } from "../../test/user.ts";

/** vitest.config.ts で追加しているバインディング */
const testEnv = env as typeof env & { TEST_MIGRATIONS: D1Migration[] };

const TASK_ID = "00000000-0000-4000-8000-000000000001";
const UNKNOWN_TASK_ID = "00000000-0000-4000-8000-000000000002";
const NEWER_TASK_ID = "00000000-0000-4000-8000-000000000003";

const USER = { id: "00000000-0000-4000-8000-0000000000a1", email: "user@example.com" };
const OTHER_USER = { id: "00000000-0000-4000-8000-0000000000a2", email: "other@example.com" };

const TASK = {
  id: TASK_ID,
  userId: USER.id,
  name: "牛乳を買う",
  status: "todo",
  createdAt: 1000,
  updatedAt: 2000,
};

const insert = (task: typeof TASK) =>
  env.DB.prepare(
    "INSERT INTO tasks (id, user_id, name, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
  )
    .bind(task.id, task.userId, task.name, task.status, task.createdAt, task.updatedAt)
    .run();

const post = async (path: string, body: unknown = {}, user = USER) =>
  app.request(
    path,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
    env,
    createAccessContext({ email: user.email }),
  );

const getTask = (id: string, user = USER) => post("/api/v1/task/get", { id }, user);

beforeAll(async () => {
  await applyD1Migrations(env.DB, testEnv.TEST_MIGRATIONS);
});

beforeEach(async () => {
  await env.DB.batch([env.DB.prepare("DELETE FROM tasks"), env.DB.prepare("DELETE FROM users")]);
  await insertUser(USER);
  await insertUser(OTHER_USER);
  await insert(TASK);
});

describe("POST /api/v1/task/get", () => {
  test("task があれば 200 で返す", async () => {
    const res = await getTask(TASK_ID);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ task: TASK });
  });

  test("id が UUID でなければ 400 と INVALID_TASK_ID を返す", async () => {
    const res = await getTask("1");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_TASK_ID" });
  });

  test("task がなければ 404 と TASK_NOT_FOUND を返す", async () => {
    const res = await getTask(UNKNOWN_TASK_ID);

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "TASK_NOT_FOUND" });
  });
});

describe("POST /api/v1/task/list", () => {
  test("すべての task を新しい順に 200 で返す", async () => {
    const newer = { ...TASK, id: NEWER_TASK_ID, createdAt: 3000, updatedAt: 3000 };
    await insert(newer);

    const res = await post("/api/v1/task/list");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ tasks: [newer, TASK] });
  });

  test("task がなければ 200 と空の配列を返す", async () => {
    await env.DB.prepare("DELETE FROM tasks").run();

    const res = await post("/api/v1/task/list");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ tasks: [] });
  });
});

describe("POST /api/v1/task/create", () => {
  test("未完了の task を保存し 200 で返す", async () => {
    const before = Date.now();
    const res = await post("/api/v1/task/create", { name: "卵を買う" });

    expect(res.status).toBe(200);
    const { task } = await res.json<{ task: typeof TASK }>();
    expect(task).toMatchObject({ userId: USER.id, name: "卵を買う", status: "todo" });
    expect(task.createdAt).toBeGreaterThanOrEqual(before);
    expect(task.updatedAt).toBe(task.createdAt);
    expect(await (await getTask(task.id)).json()).toEqual({ task });
  });

  test("name が 255 文字なら 200 を返す", async () => {
    const res = await post("/api/v1/task/create", { name: "a".repeat(255) });

    expect(res.status).toBe(200);
  });

  test.for([
    ["空文字", { name: "" }],
    ["256 文字", { name: "a".repeat(256) }],
    ["未指定", {}],
  ] as const)("name が%sなら 400 と INVALID_TASK_NAME を返す", async ([, body]) => {
    const res = await post("/api/v1/task/create", body);

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_TASK_NAME" });
  });
});

describe("POST /api/v1/task/update", () => {
  test("name と status を更新し 200 で返す", async () => {
    const before = Date.now();
    const res = await post("/api/v1/task/update", {
      id: TASK_ID,
      name: "卵を買う",
      status: "done",
    });

    expect(res.status).toBe(200);
    const { task } = await res.json<{ task: typeof TASK }>();
    expect(task).toEqual({
      ...TASK,
      name: "卵を買う",
      status: "done",
      updatedAt: task.updatedAt,
    });
    expect(task.updatedAt).toBeGreaterThanOrEqual(before);
    expect(await (await getTask(TASK_ID)).json()).toEqual({ task });
  });

  test("指定した task だけを更新する", async () => {
    const other = { ...TASK, id: NEWER_TASK_ID };
    await insert(other);

    await post("/api/v1/task/update", { id: TASK_ID, name: "卵を買う", status: "done" });

    expect(await (await getTask(NEWER_TASK_ID)).json()).toEqual({ task: other });
  });

  test.for([
    ["id", "INVALID_TASK_ID", { id: "1" }],
    ["name", "INVALID_TASK_NAME", { name: "" }],
    ["status", "INVALID_TASK_STATUS", { status: "doing" }],
  ] as const)("%s が不正なら 400 と %s を返す", async ([, error, invalid]) => {
    const res = await post("/api/v1/task/update", {
      id: TASK_ID,
      name: "卵を買う",
      status: "done",
      ...invalid,
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error });
  });

  test("task がなければ 404 と TASK_NOT_FOUND を返す", async () => {
    const res = await post("/api/v1/task/update", {
      id: UNKNOWN_TASK_ID,
      name: "卵を買う",
      status: "done",
    });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "TASK_NOT_FOUND" });
  });
});

describe("POST /api/v1/task/delete", () => {
  test("指定した task だけを削除し 204 を返す", async () => {
    await insert({ ...TASK, id: NEWER_TASK_ID });

    const res = await post("/api/v1/task/delete", { id: TASK_ID });

    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
    expect((await getTask(TASK_ID)).status).toBe(404);
    expect((await getTask(NEWER_TASK_ID)).status).toBe(200);
  });

  test("id が UUID でなければ 400 と INVALID_TASK_ID を返す", async () => {
    const res = await post("/api/v1/task/delete", { id: "1" });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_TASK_ID" });
  });

  test("task がなければ 404 と TASK_NOT_FOUND を返す", async () => {
    const res = await post("/api/v1/task/delete", { id: UNKNOWN_TASK_ID });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "TASK_NOT_FOUND" });
  });
});

describe("他のユーザーの task", () => {
  test("get は 404 を返す", async () => {
    expect((await getTask(TASK_ID, OTHER_USER)).status).toBe(404);
  });

  test("list に含まれない", async () => {
    const othersTask = { ...TASK, id: NEWER_TASK_ID, userId: OTHER_USER.id };
    await insert(othersTask);

    expect(await (await post("/api/v1/task/list")).json()).toEqual({ tasks: [TASK] });
    expect(await (await post("/api/v1/task/list", {}, OTHER_USER)).json()).toEqual({
      tasks: [othersTask],
    });
  });

  test("create した task は自分だけが取得できる", async () => {
    const res = await post("/api/v1/task/create", { name: "卵を買う" });
    const { task } = await res.json<{ task: typeof TASK }>();

    expect((await getTask(task.id)).status).toBe(200);
    expect((await getTask(task.id, OTHER_USER)).status).toBe(404);
  });

  test("update は 404 を返し、変更しない", async () => {
    const body = { id: TASK_ID, name: "卵を買う", status: "done" };

    expect((await post("/api/v1/task/update", body, OTHER_USER)).status).toBe(404);
    expect(await (await getTask(TASK_ID)).json()).toEqual({ task: TASK });
  });

  test("delete は 404 を返し、削除しない", async () => {
    expect((await post("/api/v1/task/delete", { id: TASK_ID }, OTHER_USER)).status).toBe(404);
    expect((await getTask(TASK_ID)).status).toBe(200);
  });
});
