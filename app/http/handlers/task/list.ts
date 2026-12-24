import * as z from "zod";
import { taskSchema } from "../../../models/task/task.ts";
import { selectTasks } from "../../../models/task/repository.ts";
import { defineAuthedHandler } from "../../factory.ts";

export const listTasksHandler = defineAuthedHandler({
  response: z.object({ tasks: z.array(taskSchema) }),
})(async (c) => {
  const tasks = await selectTasks(c.env.DB, c.var.userId);
  return { tasks };
});
