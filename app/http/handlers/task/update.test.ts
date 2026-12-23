import { describe, expect, test } from "vite-plus/test";
import {
  getTask,
  insertTask,
  NEWER_TASK_ID,
  OTHER_USER,
  post,
  setupTaskTest,
  TASK,
  TASK_ID,
  UNKNOWN_TASK_ID,
} from "../../../testing/task.ts";

setupTaskTest();

describe("POST /api/v1/task/update", () => {
  test("[200] ok", async () => {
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

  test("[200] does not update other tasks", async () => {
    const other = { ...TASK, id: NEWER_TASK_ID };
    await insertTask(other);

    await post("/api/v1/task/update", { id: TASK_ID, name: "卵を買う", status: "done" });

    expect(await (await getTask(NEWER_TASK_ID)).json()).toEqual({ task: other });
  });

  test.for([
    ["id", "INVALID_TASK_ID", { id: "1" }],
    ["name", "INVALID_TASK_NAME", { name: "" }],
    ["status", "INVALID_TASK_STATUS", { status: "doing" }],
  ] as const)("[400] %s is invalid", async ([, error, invalid]) => {
    const res = await post("/api/v1/task/update", {
      id: TASK_ID,
      name: "卵を買う",
      status: "done",
      ...invalid,
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error });
  });

  test("[404] task not found", async () => {
    const res = await post("/api/v1/task/update", {
      id: UNKNOWN_TASK_ID,
      name: "卵を買う",
      status: "done",
    });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "TASK_NOT_FOUND" });
  });

  test("[404] another user's task", async () => {
    const body = { id: TASK_ID, name: "卵を買う", status: "done" };

    expect((await post("/api/v1/task/update", body, OTHER_USER)).status).toBe(404);
    expect(await (await getTask(TASK_ID)).json()).toEqual({ task: TASK });
  });
});
