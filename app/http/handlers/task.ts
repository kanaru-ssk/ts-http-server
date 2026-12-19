import z from "zod";
import { taskIdSchema, taskSchema } from "../../models/task/task.ts";
import { selectTask } from "../../models/task/repository.ts";
import { defineHandler } from "../../factory.ts";

const paramSchema = z.object({ id: taskIdSchema });

const responseSchema = z.object({ task: taskSchema });

export const getTaskHandler = defineHandler({
  json: paramSchema,
  response: responseSchema,
})(async (c, { json }) => {
  const task = await selectTask(c.env.DB, json.id);
  return { task };
});
