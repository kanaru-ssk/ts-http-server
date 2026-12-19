import { defineHandler } from "hono/handler";
import z from "zod";
import { taskIdSchema, taskSchema } from "../../models/task/task.ts";
import { selectTask } from "../../models/task/repository.ts";

const paramSchema = z.object({ id: taskIdSchema });

const responseSchema = taskSchema;

export const getTaskHandler = defineHandler({
  json: paramSchema,
  response: responseSchema,
})(async (c, { json }) => {
  const task = await selectTask(json.id);
  return task;
});
