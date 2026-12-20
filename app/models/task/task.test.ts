import { expect, test } from "vite-plus/test";
import { newTask, taskIdSchema, taskNameSchema } from "./task.ts";
import { unixTimestampMsSchema } from "../timestamp/timestamp.ts";

const name = taskNameSchema.parse("牛乳を買う");
const now = unixTimestampMsSchema.parse(1000);

test("newTask は、status が todo で、作成日時と更新日時が同じ task を作る", () => {
  const task = newTask(name, now);

  expect(task).toEqual({
    id: expect.any(String),
    name,
    status: "todo",
    createdAt: now,
    updatedAt: now,
  });
  expect(taskIdSchema.safeParse(task.id).success).toBe(true);
});

test("newTask は、呼ぶたびに異なる id を付ける", () => {
  expect(newTask(name, now).id).not.toBe(newTask(name, now).id);
});
