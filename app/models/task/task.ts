import z from "zod";
import { now, unixTimestampMsSchema } from "../timestamp/timestamp";
import { userIdSchema, type UserId } from "../user/user.ts";
import { TASK_ERROR } from "./error.ts";

/** DB では大文字と小文字が区別されるため、小文字にそろえる。 */
export const taskIdSchema = z.uuid(TASK_ERROR.INVALID_ID).toLowerCase().brand("TaskId");

export type TaskId = z.infer<typeof taskIdSchema>;

export const taskNameSchema = z
  .string(TASK_ERROR.INVALID_NAME)
  .trim()
  .min(1, TASK_ERROR.INVALID_NAME)
  .max(255, TASK_ERROR.INVALID_NAME)
  .brand("TaskName");

export type TaskName = z.infer<typeof taskNameSchema>;

export const TASK_STATUS = {
  TODO: "todo",
  DONE: "done",
} as const;

export const taskStatusSchema = z
  .enum(Object.values(TASK_STATUS), TASK_ERROR.INVALID_STATUS)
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

/** 一覧の 1 ページの件数 */
export const taskListLimitSchema = z
  .int(TASK_ERROR.INVALID_LIST_LIMIT)
  .min(1, TASK_ERROR.INVALID_LIST_LIMIT)
  .max(100, TASK_ERROR.INVALID_LIST_LIMIT);

/** 一覧の続きの位置。前のページの最後の task を指す。 */
export const taskListCursorSchema = z.object(
  {
    createdAt: z.int(TASK_ERROR.INVALID_LIST_CURSOR).min(0, TASK_ERROR.INVALID_LIST_CURSOR),
    id: z.uuid(TASK_ERROR.INVALID_LIST_CURSOR).toLowerCase(),
  },
  TASK_ERROR.INVALID_LIST_CURSOR,
);

export type TaskListCursor = z.infer<typeof taskListCursorSchema>;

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
