import { describe, expect, test } from "vite-plus/test";
import {
  getTask,
  insertTask,
  OTHER_USER,
  setupTaskTest,
  TASK,
  TASK_ID,
  UNKNOWN_TASK_ID,
} from "../../../testing/task.ts";

setupTaskTest();

describe("POST /api/v1/task/get", () => {
  test("[200] ok", async () => {
    const res = await getTask(TASK_ID);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ task: TASK });
  });

  test("[200] id is uppercase", async () => {
    const id = "abcdef00-0000-4000-8000-000000000001";
    await insertTask({ ...TASK, id });

    const res = await getTask(id.toUpperCase());

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ task: { ...TASK, id } });
  });

  test("[400] id is not a UUID", async () => {
    const res = await getTask("1");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_TASK_ID" });
  });

  test("[404] task not found", async () => {
    const res = await getTask(UNKNOWN_TASK_ID);

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "TASK_NOT_FOUND" });
  });

  test("[404] another user's task", async () => {
    expect((await getTask(TASK_ID, OTHER_USER)).status).toBe(404);
  });
});
