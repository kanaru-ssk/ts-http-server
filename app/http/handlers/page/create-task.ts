import z from "zod";
import { insertTask } from "../../../models/task/repository.ts";
import { newTask, taskNameSchema } from "../../../models/task/task.ts";
import { defineAuthedHandler } from "../../factory.ts";

/** フォームから task を作る。再読み込みで二重に送信されないよう、303 で一覧に戻す。 */
export const createTaskFormHandler = defineAuthedHandler({
  form: z.object({ name: taskNameSchema }),
})(async (c, { form }) => {
  await insertTask(c.env.DB, newTask(c.var.userId, form.name));
  return c.redirect("/", 303);
});
