import { describe, expect, test } from "vite-plus/test";
import { getTask, OTHER_USER, post, setupTaskTest, TASK, USER } from "../../../testing/task.ts";

setupTaskTest();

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

  test("作成した task は自分だけが取得できる", async () => {
    const res = await post("/api/v1/task/create", { name: "卵を買う" });
    const { task } = await res.json<{ task: typeof TASK }>();

    expect((await getTask(task.id)).status).toBe(200);
    expect((await getTask(task.id, OTHER_USER)).status).toBe(404);
  });
});
