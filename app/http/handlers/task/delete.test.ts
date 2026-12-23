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

describe("POST /api/v1/task/delete", () => {
  test("指定した task だけを削除し 200 と空のオブジェクトを返す", async () => {
    await insertTask({ ...TASK, id: NEWER_TASK_ID });

    const res = await post("/api/v1/task/delete", { id: TASK_ID });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({});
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

  test("他のユーザーの task なら 404 を返し、削除しない", async () => {
    expect((await post("/api/v1/task/delete", { id: TASK_ID }, OTHER_USER)).status).toBe(404);
    expect((await getTask(TASK_ID)).status).toBe(200);
  });
});
