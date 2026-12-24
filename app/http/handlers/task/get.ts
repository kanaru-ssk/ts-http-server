import { HTTPException } from "hono/http-exception";
import * as z from "zod";
import { taskIdSchema, taskSchema } from "../../../models/task/task.ts";
import { selectTask } from "../../../models/task/repository.ts";
import { TASK_ERROR } from "../../../models/task/error.ts";
import { defineAuthedHandler } from "../../factory.ts";

export const getTaskHandler = defineAuthedHandler({
  json: z.object({ id: taskIdSchema }),
  response: z.object({ task: taskSchema }),
})(async (c, { json }) => {
  const task = await selectTask(c.env.DB, c.var.userId, json.id);
  if (!task) {
    throw new HTTPException(404, { message: TASK_ERROR.NOT_FOUND });
  }
  return { task };
});
