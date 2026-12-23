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
    await insertTask(other);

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

  test("他のユーザーの task なら 404 を返し、変更しない", async () => {
    const body = { id: TASK_ID, name: "卵を買う", status: "done" };

    expect((await post("/api/v1/task/update", body, OTHER_USER)).status).toBe(404);
    expect(await (await getTask(TASK_ID)).json()).toEqual({ task: TASK });
  });
});
