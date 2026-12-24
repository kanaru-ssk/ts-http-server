import * as z from "zod";
import { insertTask } from "../../../models/task/repository.ts";
import { newTask, taskNameSchema } from "../../../models/task/task.ts";
import { defineAuthedHandler } from "../../factory.ts";

export const createTaskFormHandler = defineAuthedHandler({
  form: z.object({ name: taskNameSchema }),
})(async (c, { form }) => {
  await insertTask(c.env.DB, newTask(c.var.userId, form.name));
  // 再読み込みによる二重送信を防ぐ。
  return c.redirect("/", 303);
});
