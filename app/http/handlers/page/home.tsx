import { selectTasks } from "../../../models/task/repository.ts";
import { defineAuthedHandler } from "../../factory.ts";
import { HomePage } from "../../views/pages/home.tsx";

export const homePageHandler = defineAuthedHandler(async (c) => {
  const tasks = await selectTasks(c.env.DB, c.var.userId);
  return <HomePage tasks={tasks} />;
});
