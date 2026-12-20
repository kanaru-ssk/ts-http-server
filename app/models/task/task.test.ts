import { expect, test } from "vite-plus/test";
import { newTask, taskIdSchema, taskNameSchema } from "./task.ts";
import { unixTimestampMsSchema } from "../timestamp/timestamp.ts";
import { userIdSchema } from "../user/user.ts";

const userId = userIdSchema.parse("00000000-0000-4000-8000-0000000000a1");
const name = taskNameSchema.parse("牛乳を買う");
const now = unixTimestampMsSchema.parse(1000);

test("newTask は、渡したユーザーの task を、status が todo、作成日時と更新日時が同じ状態で作る", () => {
  const task = newTask(userId, name, now);

  expect(task).toEqual({
    id: expect.any(String),
    userId,
    name,
    status: "todo",
    createdAt: now,
    updatedAt: now,
  });
  expect(taskIdSchema.safeParse(task.id).success).toBe(true);
});

test("newTask は、呼ぶたびに異なる id を付ける", () => {
  expect(newTask(userId, name, now).id).not.toBe(newTask(userId, name, now).id);
});
