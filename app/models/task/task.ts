import z from "zod";
import { now, unixTimestampMsSchema } from "../timestamp/timestamp";
import { userIdSchema, type UserId } from "../user/user.ts";

export const taskIdSchema = z.uuid("INVALID_TASK_ID").brand("TaskId");

export type TaskId = z.infer<typeof taskIdSchema>;

export const taskNameSchema = z
  .string("INVALID_TASK_NAME")
  .min(1, "INVALID_TASK_NAME")
  .max(255, "INVALID_TASK_NAME")
  .brand("TaskName");

export type TaskName = z.infer<typeof taskNameSchema>;

export const TASK_STATUS = {
  TODO: "todo",
  DONE: "done",
} as const;

export const taskStatusSchema = z
  .enum(Object.values(TASK_STATUS), "INVALID_TASK_STATUS")
  .brand("TaskStatus");

export type TaskStatus = z.infer<typeof taskStatusSchema>;

export const taskSchema = z
  .object({
    id: taskIdSchema,
    userId: userIdSchema,
    name: taskNameSchema,
    status: taskStatusSchema,
    createdAt: unixTimestampMsSchema,
    updatedAt: unixTimestampMsSchema,
  })
  .brand("Task");

export type Task = z.infer<typeof taskSchema>;

/** 新しい task を作る。DB には保存しない。 */
export const newTask = (userId: UserId, name: TaskName): Task => {
  const createdAt = now();
  return taskSchema.parse({
    id: crypto.randomUUID(),
    userId,
    name,
    status: TASK_STATUS.TODO,
    createdAt,
    updatedAt: createdAt,
  });
};
