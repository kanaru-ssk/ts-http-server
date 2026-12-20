import { HTTPException } from "hono/http-exception";
import z from "zod";
import {
  TASK_STATUS,
  taskIdSchema,
  taskNameSchema,
  taskSchema,
  taskStatusSchema,
} from "../../models/task/task.ts";
import {
  deleteTask,
  insertTask,
  selectTask,
  selectTasks,
  updateTask,
} from "../../models/task/repository.ts";
import { defineAuthedHandler } from "../../factory.ts";

const taskResponseSchema = z.object({ task: taskSchema });

const taskNotFound = () => new HTTPException(404, { message: "TASK_NOT_FOUND" });

export const getTaskHandler = defineAuthedHandler({
  json: z.object({ id: taskIdSchema }),
  response: taskResponseSchema,
})(async (c, { json }) => {
  const task = await selectTask(c.env.DB, c.var.user.id, json.id);
  if (!task) {
    throw taskNotFound();
  }
  return { task };
});

export const listTasksHandler = defineAuthedHandler({
  response: z.object({ tasks: z.array(taskSchema) }),
})(async (c) => {
  const tasks = await selectTasks(c.env.DB, c.var.user.id);
  return { tasks };
});

export const createTaskHandler = defineAuthedHandler({
  json: z.object({ name: taskNameSchema }),
  response: taskResponseSchema,
})(async (c, { json }) => {
  const now = Date.now();
  const task = taskSchema.parse({
    id: crypto.randomUUID(),
    name: json.name,
    status: TASK_STATUS.TODO,
    createdAt: now,
    updatedAt: now,
  });
  await insertTask(c.env.DB, c.var.user.id, task);
  return { task };
});

export const updateTaskHandler = defineAuthedHandler({
  json: z.object({ id: taskIdSchema, name: taskNameSchema, status: taskStatusSchema }),
  response: taskResponseSchema,
})(async (c, { json }) => {
  const task = await updateTask(c.env.DB, c.var.user.id, { ...json, updatedAt: Date.now() });
  if (!task) {
    throw taskNotFound();
  }
  return { task };
});

export const deleteTaskHandler = defineAuthedHandler({
  json: z.object({ id: taskIdSchema }),
})(async (c, { json }) => {
  if (!(await deleteTask(c.env.DB, c.var.user.id, json.id))) {
    throw taskNotFound();
  }
  return null;
});
