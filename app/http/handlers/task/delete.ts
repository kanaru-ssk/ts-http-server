import { HTTPException } from "hono/http-exception";
import * as z from "zod";
import { taskIdSchema } from "../../../models/task/task.ts";
import { deleteTask } from "../../../models/task/repository.ts";
import { TASK_ERROR } from "../../../models/task/error.ts";
import { defineAuthedHandler } from "../../factory.ts";

export const deleteTaskHandler = defineAuthedHandler({
  json: z.object({ id: taskIdSchema }),
  response: z.object({}),
})(async (c, { json }) => {
  if (!(await deleteTask(c.env.DB, c.var.userId, json.id))) {
    throw new HTTPException(404, { message: TASK_ERROR.NOT_FOUND });
  }
  return {};
});
