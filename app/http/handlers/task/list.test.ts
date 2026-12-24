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
  test("[200] ok (newest first)", async () => {
    const newer = { ...TASK, id: NEWER_TASK_ID, createdAt: 3000, updatedAt: 3000 };
    await insertTask(newer);

    const res = await post("/api/v1/task/list");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ tasks: [newer, TASK], nextCursor: null });
  });

  test("[200] no tasks", async () => {
    await env.DB.prepare("DELETE FROM tasks").run();

    const res = await post("/api/v1/task/list");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ tasks: [], nextCursor: null });
  });

  test("[200] pages through tasks, including ones created at the same time", async () => {
    // TASK と作成時刻が同じ task。id の降順で TASK より前に並ぶ。
    const sameTime = { ...TASK, id: NEWER_TASK_ID };
    await insertTask(sameTime);

    const first = await (await post("/api/v1/task/list", { limit: 1 })).json();
    expect(first).toEqual({
      tasks: [sameTime],
      nextCursor: { createdAt: sameTime.createdAt, id: sameTime.id },
    });

    const { nextCursor } = first as { nextCursor: unknown };
    const second = await post("/api/v1/task/list", { limit: 1, cursor: nextCursor });
    expect(await second.json()).toEqual({ tasks: [TASK], nextCursor: null });
  });

  test("[200] returns 50 tasks by default", async () => {
    for (let i = 0; i < 50; i++) {
      await insertTask({ ...TASK, id: crypto.randomUUID() });
    }

    const res = await post("/api/v1/task/list");
    const { tasks, nextCursor } = await res.json<{ tasks: unknown[]; nextCursor: unknown }>();

    expect(tasks).toHaveLength(50);
    expect(nextCursor).not.toBeNull();
  });

  test.for([
    ["limit is 0", "INVALID_TASK_LIST_LIMIT", { limit: 0 }],
    ["limit is 101", "INVALID_TASK_LIST_LIMIT", { limit: 101 }],
    ["cursor is not an object", "INVALID_TASK_LIST_CURSOR", { cursor: "1" }],
    ["cursor id is not a UUID", "INVALID_TASK_LIST_CURSOR", { cursor: { createdAt: 1, id: "1" } }],
  ] as const)("[400] %s", async ([, error, body]) => {
    const res = await post("/api/v1/task/list", body);

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error });
  });

  test("[200] excludes other users' tasks", async () => {
    const othersTask = { ...TASK, id: NEWER_TASK_ID, userId: OTHER_USER.id };
    await insertTask(othersTask);

    expect(await (await post("/api/v1/task/list")).json()).toEqual({
      tasks: [TASK],
      nextCursor: null,
    });
    expect(await (await post("/api/v1/task/list", {}, OTHER_USER)).json()).toEqual({
      tasks: [othersTask],
      nextCursor: null,
    });
  });
});
