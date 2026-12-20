import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { newTask, taskIdSchema, taskNameSchema } from "./task.ts";
import { userIdSchema } from "../user/user.ts";

const userId = userIdSchema.parse("00000000-0000-4000-8000-0000000000a1");
const name = taskNameSchema.parse("牛乳を買う");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: 1000 });
});

afterEach(() => {
  vi.useRealTimers();
});

test("newTask は、渡したユーザーの未完了の task を、現在時刻で作る", () => {
  const task = newTask(userId, name);

  expect(task).toEqual({
    id: expect.any(String),
    userId,
    name,
    status: "todo",
    createdAt: 1000,
    updatedAt: 1000,
  });
  expect(taskIdSchema.safeParse(task.id).success).toBe(true);
});

test("newTask は、呼ぶたびに異なる id を付ける", () => {
  expect(newTask(userId, name).id).not.toBe(newTask(userId, name).id);
});
