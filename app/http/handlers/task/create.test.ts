import { describe, expect, test } from "vite-plus/test";
import { getTask, OTHER_USER, post, setupTaskTest, TASK, USER } from "../../../testing/task.ts";

setupTaskTest();

describe("POST /api/v1/task/create", () => {
  test("[200] ok", async () => {
    const before = Date.now();
    const res = await post("/api/v1/task/create", { name: "卵を買う" });

    expect(res.status).toBe(200);
    const { task } = await res.json<{ task: typeof TASK }>();
    expect(task).toMatchObject({ userId: USER.id, name: "卵を買う", status: "todo" });
    expect(task.createdAt).toBeGreaterThanOrEqual(before);
    expect(task.updatedAt).toBe(task.createdAt);
    expect(await (await getTask(task.id)).json()).toEqual({ task });
  });

  test("[200] name is 255 characters", async () => {
    const res = await post("/api/v1/task/create", { name: "a".repeat(255) });

    expect(res.status).toBe(200);
  });

  test("[200] trims name", async () => {
    const res = await post("/api/v1/task/create", { name: " 卵を買う " });

    expect(await res.json()).toMatchObject({ task: { name: "卵を買う" } });
  });

  test.for([
    ["empty", { name: "" }],
    ["only spaces", { name: " 　 " }],
    ["256 characters", { name: "a".repeat(256) }],
    ["missing", {}],
  ] as const)("[400] name is %s", async ([, body]) => {
    const res = await post("/api/v1/task/create", body);

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "INVALID_TASK_NAME" });
  });

  test("[200] created task is only visible to its owner", async () => {
    const res = await post("/api/v1/task/create", { name: "卵を買う" });
    const { task } = await res.json<{ task: typeof TASK }>();

    expect((await getTask(task.id)).status).toBe(200);
    expect((await getTask(task.id, OTHER_USER)).status).toBe(404);
  });
});
