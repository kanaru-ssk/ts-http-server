import { HTTPException } from "hono/http-exception";
import * as z from "zod";
import {
  taskIdSchema,
  taskNameSchema,
  taskSchema,
  taskStatusSchema,
} from "../../../models/task/task.ts";
import { updateTask } from "../../../models/task/repository.ts";
import { TASK_ERROR } from "../../../models/task/error.ts";
import { now } from "../../../models/timestamp/timestamp.ts";
import { defineAuthedHandler } from "../../factory.ts";

export const updateTaskHandler = defineAuthedHandler({
  json: z.object({ id: taskIdSchema, name: taskNameSchema, status: taskStatusSchema }),
  response: z.object({ task: taskSchema }),
})(async (c, { json }) => {
  const task = await updateTask(c.env.DB, c.var.userId, { ...json, updatedAt: now() });
  if (!task) {
    throw new HTTPException(404, { message: TASK_ERROR.NOT_FOUND });
  }
  return { task };
});
