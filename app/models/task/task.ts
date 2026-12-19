import z from "zod";

export const taskIdSchema = z.uuid("INVALID_TASK_ID").brand("TaskId");

export type TaskId = z.infer<typeof taskIdSchema>;

export const TASK_STATUS = {
  TODO: "todo",
  DONE: "done",
} as const;

export const taskStatusSchema = z.enum(Object.values(TASK_STATUS)).brand("TaskStatus");

export type TaskStatus = z.infer<typeof taskStatusSchema>;

export const taskSchema = z
  .object({
    id: taskIdSchema,
    name: z.string(),
    status: taskStatusSchema,
    createdAt: z.int().min(0),
    updatedAt: z.int().min(0),
  })
  .brand("Task");

export type Task = z.infer<typeof taskSchema>;
