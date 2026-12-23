import { describe, expect, test } from "vite-plus/test";
import {
  getTask,
  OTHER_USER,
  setupTaskTest,
  TASK,
  TASK_ID,
  UNKNOWN_TASK_ID,
} from "../../../testing/task.ts";

setupTaskTest();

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

  test("他のユーザーの task なら 404 を返す", async () => {
    expect((await getTask(TASK_ID, OTHER_USER)).status).toBe(404);
  });
});
