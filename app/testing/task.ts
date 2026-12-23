import { applyD1Migrations, type D1Migration } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeAll, beforeEach } from "vite-plus/test";
import app from "../http/app.ts";
import { createAccessContext } from "./access-context.ts";
import { insertUser } from "./user.ts";

/** vitest.config.ts で追加しているバインディング */
const testEnv = env as typeof env & { TEST_MIGRATIONS: D1Migration[] };

export const TASK_ID = "00000000-0000-4000-8000-000000000001";
export const UNKNOWN_TASK_ID = "00000000-0000-4000-8000-000000000002";
export const NEWER_TASK_ID = "00000000-0000-4000-8000-000000000003";

export const USER = { id: "00000000-0000-4000-8000-0000000000a1" };
export const OTHER_USER = { id: "00000000-0000-4000-8000-0000000000a2" };

export const TASK = {
  id: TASK_ID,
  userId: USER.id,
  name: "牛乳を買う",
  status: "todo",
  createdAt: 1000,
  updatedAt: 2000,
};

export const insertTask = (task: typeof TASK) =>
  env.DB.prepare(
    "INSERT INTO tasks (id, user_id, name, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
  )
    .bind(task.id, task.userId, task.name, task.status, task.createdAt, task.updatedAt)
    .run();

export const post = async (path: string, body: unknown = {}, user = USER) =>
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
    createAccessContext({ user_uuid: user.id }),
  );

export const getTask = (id: string, user = USER) => post("/api/v1/task/get", { id }, user);

/** task のハンドラのテストの準備。マイグレーションを適用し、テストごとに DB を TASK だけがある状態に戻す。 */
export const setupTaskTest = () => {
  beforeAll(async () => {
    await applyD1Migrations(env.DB, testEnv.TEST_MIGRATIONS);
  });

  beforeEach(async () => {
    await env.DB.batch([env.DB.prepare("DELETE FROM tasks"), env.DB.prepare("DELETE FROM users")]);
    await insertUser(USER);
    await insertUser(OTHER_USER);
    await insertTask(TASK);
  });
};
