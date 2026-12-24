import z from "zod";
import {
  taskListCursorSchema,
  taskListLimitSchema,
  taskSchema,
} from "../../../models/task/task.ts";
import { selectTasks } from "../../../models/task/repository.ts";
import { defineAuthedHandler } from "../../factory.ts";

export const listTasksHandler = defineAuthedHandler({
  json: z.object({
    limit: taskListLimitSchema.default(50),
    cursor: taskListCursorSchema.optional(),
  }),
  response: z.object({
    tasks: z.array(taskSchema),
    nextCursor: taskListCursorSchema.nullable(),
  }),
})(async (c, { json }) => selectTasks(c.env.DB, c.var.userId, json));
