import { env } from "cloudflare:workers";
import { describe, expect, test } from "vite-plus/test";
import {
  insertTask,
  NEWER_TASK_ID,
  OTHER_USER,
  post,
  setupTaskTest,
  TASK,
} from "../../../testing/task.ts";

setupTaskTest();

describe("POST /api/v1/task/list", () => {
  test("すべての task を新しい順に 200 で返す", async () => {
    const newer = { ...TASK, id: NEWER_TASK_ID, createdAt: 3000, updatedAt: 3000 };
    await insertTask(newer);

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

  test("他のユーザーの task は含まれない", async () => {
    const othersTask = { ...TASK, id: NEWER_TASK_ID, userId: OTHER_USER.id };
    await insertTask(othersTask);

    expect(await (await post("/api/v1/task/list")).json()).toEqual({ tasks: [TASK] });
    expect(await (await post("/api/v1/task/list", {}, OTHER_USER)).json()).toEqual({
      tasks: [othersTask],
    });
  });
});
