import * as z from "zod";
import { newTask, taskNameSchema, taskSchema } from "../../../models/task/task.ts";
import { insertTask } from "../../../models/task/repository.ts";
import { defineAuthedHandler } from "../../factory.ts";

export const createTaskHandler = defineAuthedHandler({
  json: z.object({ name: taskNameSchema }),
  response: z.object({ task: taskSchema }),
})(async (c, { json }) => {
  const task = newTask(c.var.userId, json.name);
  await insertTask(c.env.DB, task);
  return { task };
});
